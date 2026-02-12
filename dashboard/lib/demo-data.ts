// Demo data generator for the dashboard
// This provides realistic mock data when BigQuery is not available

import { MetricsSummary, CampaignDaily, DeviceBreakdown, PlacementBreakdown, TopPerformer, LiveEvent } from './bigquery';

// Helper to generate random numbers in a range
const randomInRange = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomFloat = (min: number, max: number, decimals: number = 2): number => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
};

// Campaign names
const campaignNames = [
  'Holiday Sale 2024',
  'Spring Fashion Week',
  'Electronics Deal Days',
  'Back to School Special',
  'Summer Clearance',
  'Black Friday Mega Sale',
  'New Year New You',
  'Valentine\'s Day Gifts',
  'Home & Garden Spring',
  'Tech Tuesday Deals',
  'Weekend Flash Sale',
  'Premium Brand Showcase',
  'Seasonal Favorites',
  'Top Sellers Collection',
  'Limited Time Offers',
];

// Product names
const productNames = [
  'Wireless Headphones Pro',
  'Smart TV 55" 4K',
  'Running Shoes Elite',
  'Organic Coffee Beans',
  'Yoga Mat Premium',
  'Laptop Stand Aluminum',
  'Water Bottle Insulated',
  'Desk Chair Ergonomic',
  'Phone Case Protective',
  'Backpack Travel',
  'Sunglasses Polarized',
  'Kitchen Mixer Pro',
  'Bluetooth Speaker',
  'Fitness Tracker Band',
  'Notebook Set Luxury',
];

// Advertiser names
const advertiserNames = [
  'TechVenture Inc',
  'FashionForward LLC',
  'HomeEssentials Co',
  'SportsPro Brands',
  'GourmetGoods Ltd',
  'DigitalDeals Corp',
  'LifeStyle Brands',
  'WellnessWorks Inc',
  'GlobalRetail Group',
  'PremiumProducts Co',
];

// Device types
const deviceTypes = ['mobile', 'desktop', 'tablet', 'ctv'];

// Placements
const placements = ['search_top', 'search_side', 'product_page', 'category_page', 'homepage', 'sidebar'];

export function generateDemoMetrics(): MetricsSummary {
  const totalImpressions = randomInRange(5000000, 10000000);
  const totalClicks = Math.floor(totalImpressions * randomFloat(0.03, 0.08));
  const totalConversions = Math.floor(totalClicks * randomFloat(0.05, 0.15));
  const totalSpend = randomFloat(50000, 150000, 2);
  const totalRevenue = randomFloat(150000, 500000, 2);

  return {
    total_impressions: totalImpressions,
    total_clicks: totalClicks,
    total_conversions: totalConversions,
    total_spend: totalSpend,
    total_revenue: totalRevenue,
    ctr: (totalClicks / totalImpressions) * 100,
    cvr: (totalConversions / totalClicks) * 100,
    roas: totalRevenue / totalSpend,
    avg_cpc: totalSpend / totalClicks,
    cpm: (totalSpend / totalImpressions) * 1000,
    cpa: totalSpend / totalConversions,
  };
}

export function generateDemoCampaignPerformance(days: number = 30): CampaignDaily[] {
  const data: CampaignDaily[] = [];
  const numCampaigns = 5;

  for (let day = days - 1; day >= 0; day--) {
    const date = new Date();
    date.setDate(date.getDate() - day);
    const dateStr = date.toISOString().split('T')[0];

    for (let i = 0; i < numCampaigns; i++) {
      const impressions = randomInRange(50000, 200000);
      const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
      const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
      const spend = randomFloat(1000, 5000, 2);
      const revenue = randomFloat(3000, 15000, 2);

      data.push({
        event_date: dateStr,
        campaign_id: `camp_${i + 1}`,
        campaign_name: campaignNames[i % campaignNames.length],
        total_impressions: impressions,
        total_clicks: clicks,
        total_conversions: conversions,
        total_spend: spend,
        total_revenue: revenue,
        ctr: (clicks / impressions) * 100,
        cvr: (conversions / clicks) * 100,
        roas: revenue / spend,
      });
    }
  }

  return data;
}

export function generateDemoDeviceBreakdown(): DeviceBreakdown[] {
  const totalImpressions = randomInRange(5000000, 10000000);

  return deviceTypes.map((device, index) => {
    const percentage = index === 0 ? 0.45 : index === 1 ? 0.35 : index === 2 ? 0.15 : 0.05;
    const impressions = Math.floor(totalImpressions * percentage);
    const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
    const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
    const spend = randomFloat(10000, 50000, 2);
    const revenue = randomFloat(30000, 150000, 2);

    return {
      device_type: device,
      impressions,
      clicks,
      conversions,
      spend,
      revenue,
    };
  });
}

export function generateDemoPlacementBreakdown(): PlacementBreakdown[] {
  const totalImpressions = randomInRange(5000000, 10000000);

  return placements.map((placement, index) => {
    const percentage = index === 0 ? 0.30 : index === 1 ? 0.25 : index === 2 ? 0.20 : index === 3 ? 0.15 : index === 4 ? 0.07 : 0.03;
    const impressions = Math.floor(totalImpressions * percentage);
    const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
    const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
    const spend = randomFloat(10000, 50000, 2);
    const revenue = randomFloat(30000, 150000, 2);

    return {
      placement,
      impressions,
      clicks,
      conversions,
      spend,
      revenue,
    };
  });
}

export function generateDemoTopCampaigns(limit: number = 10): TopPerformer[] {
  return campaignNames.slice(0, limit).map((name, index) => {
    const impressions = randomInRange(500000, 2000000);
    const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
    const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
    const spend = randomFloat(10000, 50000, 2);
    const revenue = randomFloat(30000, 150000, 2);

    return {
      id: `camp_${index + 1}`,
      name,
      metric_value: revenue,
      impressions,
      clicks,
      conversions,
      spend,
      revenue,
      roas: revenue / spend,
    };
  }).sort((a, b) => b.metric_value - a.metric_value);
}

export function generateDemoTopProducts(limit: number = 10): TopPerformer[] {
  return productNames.slice(0, limit).map((name, index) => {
    const impressions = randomInRange(100000, 500000);
    const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
    const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
    const revenue = randomFloat(5000, 50000, 2);

    return {
      id: `prod_${index + 1}`,
      name,
      metric_value: revenue,
      impressions,
      clicks,
      conversions,
    };
  }).sort((a, b) => b.metric_value - a.metric_value);
}

export function generateDemoTopAdvertisers(limit: number = 10): TopPerformer[] {
  return advertiserNames.slice(0, limit).map((name, index) => {
    const impressions = randomInRange(1000000, 5000000);
    const clicks = Math.floor(impressions * randomFloat(0.03, 0.08));
    const conversions = Math.floor(clicks * randomFloat(0.05, 0.15));
    const spend = randomFloat(50000, 200000, 2);
    const revenue = randomFloat(150000, 600000, 2);

    return {
      id: `adv_${index + 1}`,
      name,
      metric_value: revenue,
      impressions,
      clicks,
      conversions,
      spend,
      revenue,
      roas: revenue / spend,
    };
  }).sort((a, b) => b.metric_value - a.metric_value);
}

export function generateDemoLiveEvents(limit: number = 50): LiveEvent[] {
  const events: LiveEvent[] = [];
  const eventTypes: Array<'impression' | 'click' | 'conversion'> = ['impression', 'click', 'conversion'];

  for (let i = 0; i < limit; i++) {
    const timestamp = new Date();
    timestamp.setSeconds(timestamp.getSeconds() - i * 2); // Events every 2 seconds

    const eventType = eventTypes[randomInRange(0, 2)];

    events.push({
      timestamp: timestamp.toISOString(),
      event_type: eventType,
      campaign_name: campaignNames[randomInRange(0, campaignNames.length - 1)],
      product_name: productNames[randomInRange(0, productNames.length - 1)],
      device_type: deviceTypes[randomInRange(0, deviceTypes.length - 1)],
      placement: placements[randomInRange(0, placements.length - 1)],
      amount: eventType === 'conversion'
        ? randomFloat(20, 200, 2)
        : eventType === 'click'
        ? randomFloat(0.5, 5, 2)
        : randomFloat(0.1, 1, 2),
    });
  }

  return events;
}
