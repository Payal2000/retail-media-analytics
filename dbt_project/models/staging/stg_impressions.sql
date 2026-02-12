/*
    Staging model: stg_impressions

    Cleans and types raw impression data from the Pub/Sub landing table.
    Deduplicates on impression_id (at-least-once delivery from Pub/Sub).
*/

with source as (
    select * from {{ source('raw', 'raw_impressions') }}
),

deduplicated as (
    select
        *,
        row_number() over (
            partition by impression_id
            order by _loaded_at desc
        ) as _row_num
    from source
),

cleaned as (
    select
        -- Keys
        impression_id,
        campaign_id,
        advertiser_id,
        product_id,
        user_id,
        session_id,

        -- Event metadata
        cast(event_timestamp as timestamp) as event_timestamp,
        date(cast(event_timestamp as timestamp)) as event_date,

        -- Dimensions
        lower(trim(device_type)) as device_type,
        lower(trim(placement)) as placement,
        geo_region,
        page_url,

        -- Metrics
        cast(bid_amount_usd as numeric) as bid_amount_usd,
        won_auction,

        -- Metadata
        _loaded_at

    from deduplicated
    where _row_num = 1
)

select * from cleaned
