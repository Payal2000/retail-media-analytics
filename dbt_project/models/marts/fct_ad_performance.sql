/*
    Mart: fct_ad_performance

    Grain: One row per impression, enriched with click and conversion data.
    This is the most granular fact table, suitable for detailed ad hoc analysis.
*/

with attributed as (
    select * from {{ ref('int_attributed_conversions') }}
)

select
    -- Surrogate key
    {{ dbt_utils.generate_surrogate_key(['impression_id']) }} as ad_performance_key,

    -- Dimension keys (for joining to dims)
    impression_id,
    campaign_id,
    advertiser_id,
    product_id,

    -- Degenerate dimensions
    user_id,
    session_id,
    device_type,
    placement,
    geo_region,
    attribution_type,

    -- Timestamps
    impression_timestamp,
    click_timestamp,
    conversion_timestamp,
    event_date,

    -- Funnel flags
    was_clicked,
    was_converted,

    -- Timing metrics
    time_to_click_seconds,
    time_to_conversion_hours,

    -- Financial metrics
    bid_amount_usd,
    click_cost_usd,
    conversion_revenue_usd,
    conversion_quantity,

    -- Derived financial metrics
    coalesce(click_cost_usd, 0) as spend_usd,
    coalesce(conversion_revenue_usd, 0) as revenue_usd,
    coalesce(conversion_revenue_usd, 0) - coalesce(click_cost_usd, 0) as profit_usd

from attributed
