/*
    Intermediate model: int_click_through

    Joins impressions to clicks to compute click-through metrics.
    This is the foundation for CTR calculations and cost analysis.
*/

with impressions as (
    select * from {{ ref('stg_impressions') }}
),

clicks as (
    select * from {{ ref('stg_clicks') }}
),

joined as (
    select
        i.impression_id,
        i.campaign_id,
        i.advertiser_id,
        i.product_id,
        i.user_id,
        i.session_id,
        i.event_timestamp as impression_timestamp,
        i.event_date,
        i.device_type,
        i.placement,
        i.geo_region,
        i.bid_amount_usd,

        -- Click fields (null if no click)
        c.click_id,
        c.event_timestamp as click_timestamp,
        c.cost_usd as click_cost_usd,

        -- Derived
        c.click_id is not null as was_clicked,
        timestamp_diff(
            c.event_timestamp,
            i.event_timestamp,
            second
        ) as time_to_click_seconds

    from impressions i
    left join clicks c
        on i.impression_id = c.impression_id
)

select * from joined
