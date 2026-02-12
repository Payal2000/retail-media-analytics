/*
    Intermediate model: int_attributed_conversions

    Joins impressions + clicks + conversions to build a full-funnel view
    with proper attribution. Handles both click-through and view-through
    conversions.
*/

with click_through as (
    select * from {{ ref('int_click_through') }}
),

conversions as (
    select * from {{ ref('stg_conversions') }}
),

attributed as (
    select
        -- Impression grain
        ct.impression_id,
        ct.campaign_id,
        ct.advertiser_id,
        ct.product_id,
        ct.user_id,
        ct.session_id,
        ct.impression_timestamp,
        ct.event_date,
        ct.device_type,
        ct.placement,
        ct.geo_region,
        ct.bid_amount_usd,

        -- Click data
        ct.click_id,
        ct.click_timestamp,
        ct.click_cost_usd,
        ct.was_clicked,
        ct.time_to_click_seconds,

        -- Conversion data (null if no conversion)
        conv.conversion_id,
        conv.event_timestamp as conversion_timestamp,
        conv.order_id,
        conv.quantity as conversion_quantity,
        conv.revenue_usd as conversion_revenue_usd,
        conv.attribution_type,
        conv.attribution_window_hours,

        -- Derived funnel flags
        conv.conversion_id is not null as was_converted,
        {{ time_to_conversion('ct.impression_timestamp', 'conv.event_timestamp') }} as time_to_conversion_hours

    from click_through ct
    left join conversions conv
        on ct.impression_id = conv.impression_id
)

select * from attributed
