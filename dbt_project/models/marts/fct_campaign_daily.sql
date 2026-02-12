/*
    Mart: fct_campaign_daily

    Grain: One row per campaign per day.
    Pre-aggregated KPIs for dashboard consumption and trend analysis.
*/

with performance as (
    select * from {{ ref('fct_ad_performance') }}
)

select
    -- Grain keys
    campaign_id,
    advertiser_id,
    event_date,

    -- Volume metrics
    count(*) as total_impressions,
    countif(was_clicked) as total_clicks,
    countif(was_converted) as total_conversions,

    -- Financial metrics
    sum(spend_usd) as total_spend,
    sum(revenue_usd) as total_revenue,
    sum(profit_usd) as total_profit,

    -- Rate metrics
    {{ safe_divide('countif(was_clicked)', 'count(*)') }} as click_through_rate,
    {{ safe_divide('countif(was_converted)', 'countif(was_clicked)') }} as conversion_rate,
    {{ safe_divide('sum(revenue_usd)', 'sum(spend_usd)') }} as roas,

    -- Cost metrics
    {{ safe_divide('sum(spend_usd)', 'countif(was_clicked)') }} as avg_cpc,
    {{ safe_divide('sum(spend_usd) * 1000', 'count(*)') }} as cpm,
    {{ safe_divide('sum(spend_usd)', 'countif(was_converted)') }} as cost_per_acquisition,

    -- Bid metrics
    avg(bid_amount_usd) as avg_bid_amount,

    -- Device breakdown
    countif(device_type = 'mobile') as mobile_impressions,
    countif(device_type = 'desktop') as desktop_impressions,

    -- Placement breakdown
    countif(placement = 'search_top') as search_top_impressions,
    countif(placement = 'product_page') as product_page_impressions,

    -- Timing
    avg(case when was_clicked then time_to_click_seconds end) as avg_time_to_click_seconds,

    -- Metadata
    current_timestamp() as _dbt_updated_at

from performance
group by 1, 2, 3
