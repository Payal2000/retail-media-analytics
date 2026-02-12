import { BigQuery } from '@google-cloud/bigquery';

const bigquery = new BigQuery({
  projectId: process.env.GCP_PROJECT_ID,
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

export interface MetricsSummary {
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_spend: number;
  total_revenue: number;
  ctr: number;
  cvr: number;
  roas: number;
  avg_cpc: number;
  cpm: number;
  cpa: number;
}

export interface CampaignDaily {
  event_date: string;
  campaign_id: string;
  campaign_name: string;
  total_impressions: number;
  total_clicks: number;
  total_conversions: number;
  total_spend: number;
  total_revenue: number;
  ctr: number;
  cvr: number;
  roas: number;
}

export interface DeviceBreakdown {
  device_type: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

export interface PlacementBreakdown {
  placement: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

export interface TopPerformer {
  id: string;
  name: string;
  metric_value: number;
  impressions?: number;
  clicks?: number;
  conversions?: number;
  spend?: number;
  revenue?: number;
  roas?: number;
}

export interface LiveEvent {
  timestamp: string;
  event_type: 'impression' | 'click' | 'conversion';
  campaign_name: string;
  product_name: string;
  device_type: string;
  placement: string;
  amount?: number;
}

const dataset = process.env.BQ_DATASET_MARTS || 'retail_media_marts';

export async function getMetricsSummary(days: number = 7): Promise<MetricsSummary> {
  const query = `
    SELECT
      SUM(total_impressions) as total_impressions,
      SUM(total_clicks) as total_clicks,
      SUM(total_conversions) as total_conversions,
      SUM(total_spend) as total_spend,
      SUM(total_revenue) as total_revenue,
      SAFE_DIVIDE(SUM(total_clicks), SUM(total_impressions)) * 100 as ctr,
      SAFE_DIVIDE(SUM(total_conversions), SUM(total_clicks)) * 100 as cvr,
      SAFE_DIVIDE(SUM(total_revenue), SUM(total_spend)) as roas,
      SAFE_DIVIDE(SUM(total_spend), SUM(total_clicks)) as avg_cpc,
      SAFE_DIVIDE(SUM(total_spend), SUM(total_impressions)) * 1000 as cpm,
      SAFE_DIVIDE(SUM(total_spend), SUM(total_conversions)) as cpa
    FROM \`${dataset}.fct_campaign_daily\`
    WHERE event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${days} DAY)
  `;

  const [rows] = await bigquery.query({ query });
  return rows[0] as MetricsSummary;
}

export async function getCampaignPerformance(days: number = 30): Promise<CampaignDaily[]> {
  const query = `
    SELECT
      event_date,
      campaign_id,
      campaign_name,
      total_impressions,
      total_clicks,
      total_conversions,
      total_spend,
      total_revenue,
      ctr,
      cvr,
      roas
    FROM \`${dataset}.fct_campaign_daily\`
    WHERE event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${days} DAY)
    ORDER BY event_date DESC, total_spend DESC
    LIMIT 1000
  `;

  const [rows] = await bigquery.query({ query });
  return rows as CampaignDaily[];
}

export async function getDeviceBreakdown(days: number = 7): Promise<DeviceBreakdown[]> {
  const query = `
    SELECT
      device_type,
      SUM(impressions_by_device.impressions) as impressions,
      SUM(clicks_by_device.clicks) as clicks,
      SUM(conversions_by_device.conversions) as conversions,
      SUM(spend_by_device.spend) as spend,
      SUM(revenue_by_device.revenue) as revenue
    FROM \`${dataset}.fct_campaign_daily\`,
      UNNEST(impressions_by_device) as impressions_by_device,
      UNNEST(clicks_by_device) as clicks_by_device,
      UNNEST(conversions_by_device) as conversions_by_device,
      UNNEST(spend_by_device) as spend_by_device,
      UNNEST(revenue_by_device) as revenue_by_device
    WHERE event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${days} DAY)
      AND impressions_by_device.device_type = clicks_by_device.device_type
      AND impressions_by_device.device_type = conversions_by_device.device_type
      AND impressions_by_device.device_type = spend_by_device.device_type
      AND impressions_by_device.device_type = revenue_by_device.device_type
    GROUP BY device_type
    ORDER BY impressions DESC
  `;

  const [rows] = await bigquery.query({ query });
  return rows as DeviceBreakdown[];
}

export async function getPlacementBreakdown(days: number = 7): Promise<PlacementBreakdown[]> {
  const query = `
    SELECT
      placement_type,
      SUM(impressions_by_placement.impressions) as impressions,
      SUM(clicks_by_placement.clicks) as clicks,
      SUM(conversions_by_placement.conversions) as conversions,
      SUM(spend_by_placement.spend) as spend,
      SUM(revenue_by_placement.revenue) as revenue
    FROM \`${dataset}.fct_campaign_daily\`,
      UNNEST(impressions_by_placement) as impressions_by_placement,
      UNNEST(clicks_by_placement) as clicks_by_placement,
      UNNEST(conversions_by_placement) as conversions_by_placement,
      UNNEST(spend_by_placement) as spend_by_placement,
      UNNEST(revenue_by_placement) as revenue_by_placement
    WHERE event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${days} DAY)
      AND impressions_by_placement.placement_type = clicks_by_placement.placement_type
      AND impressions_by_placement.placement_type = conversions_by_placement.placement_type
      AND impressions_by_placement.placement_type = spend_by_placement.placement_type
      AND impressions_by_placement.placement_type = revenue_by_placement.placement_type
    GROUP BY placement_type
    ORDER BY impressions DESC
  `;

  const [rows] = await bigquery.query({ query });
  return rows.map(row => ({
    placement: row.placement_type,
    impressions: row.impressions,
    clicks: row.clicks,
    conversions: row.conversions,
    spend: row.spend,
    revenue: row.revenue,
  })) as PlacementBreakdown[];
}

export async function getTopCampaigns(limit: number = 10, days: number = 7): Promise<TopPerformer[]> {
  const query = `
    SELECT
      campaign_id as id,
      campaign_name as name,
      SUM(total_revenue) as metric_value,
      SUM(total_impressions) as impressions,
      SUM(total_clicks) as clicks,
      SUM(total_conversions) as conversions,
      SUM(total_spend) as spend,
      SUM(total_revenue) as revenue,
      SAFE_DIVIDE(SUM(total_revenue), SUM(total_spend)) as roas
    FROM \`${dataset}.fct_campaign_daily\`
    WHERE event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL ${days} DAY)
    GROUP BY campaign_id, campaign_name
    ORDER BY metric_value DESC
    LIMIT ${limit}
  `;

  const [rows] = await bigquery.query({ query });
  return rows as TopPerformer[];
}

export async function getTopProducts(limit: number = 10, days: number = 7): Promise<TopPerformer[]> {
  const query = `
    SELECT
      p.product_id as id,
      p.product_name as name,
      p.total_conversion_revenue as metric_value,
      p.total_impressions as impressions,
      p.total_clicks as clicks,
      p.total_conversions as conversions
    FROM \`${dataset}.dim_products\` p
    ORDER BY metric_value DESC
    LIMIT ${limit}
  `;

  const [rows] = await bigquery.query({ query });
  return rows as TopPerformer[];
}

export async function getTopAdvertisers(limit: number = 10): Promise<TopPerformer[]> {
  const query = `
    SELECT
      advertiser_id as id,
      advertiser_name as name,
      total_revenue as metric_value,
      total_impressions as impressions,
      total_clicks as clicks,
      total_conversions as conversions,
      total_spend as spend,
      total_revenue as revenue,
      roas
    FROM \`${dataset}.dim_advertisers\`
    ORDER BY metric_value DESC
    LIMIT ${limit}
  `;

  const [rows] = await bigquery.query({ query });
  return rows as TopPerformer[];
}

export async function getLiveEvents(limit: number = 50): Promise<LiveEvent[]> {
  const query = `
    SELECT
      event_timestamp as timestamp,
      'impression' as event_type,
      c.campaign_name,
      p.product_name,
      device_type,
      placement,
      bid_amount_usd as amount
    FROM \`retail_media_raw.raw_impressions\` i
    LEFT JOIN \`${dataset}.dim_campaigns\` c ON i.campaign_id = c.campaign_id
    LEFT JOIN \`${dataset}.dim_products\` p ON i.product_id = p.product_id
    WHERE event_timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 5 MINUTE)
    ORDER BY event_timestamp DESC
    LIMIT ${limit}
  `;

  const [rows] = await bigquery.query({ query });
  return rows as LiveEvent[];
}
