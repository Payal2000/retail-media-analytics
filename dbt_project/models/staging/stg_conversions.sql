/*
    Staging model: stg_conversions

    Cleans raw conversion events. Deduplicates on conversion_id.
*/

with source as (
    select * from {{ source('raw', 'raw_conversions') }}
),

deduplicated as (
    select
        *,
        row_number() over (
            partition by conversion_id
            order by _loaded_at desc
        ) as _row_num
    from source
),

cleaned as (
    select
        -- Keys
        conversion_id,
        click_id,           -- Nullable for view-through conversions
        impression_id,
        campaign_id,
        user_id,
        product_id,
        order_id,

        -- Event metadata
        cast(event_timestamp as timestamp) as event_timestamp,
        date(cast(event_timestamp as timestamp)) as event_date,

        -- Dimensions
        lower(trim(attribution_type)) as attribution_type,
        attribution_window_hours,

        -- Metrics
        quantity,
        cast(revenue_usd as numeric) as revenue_usd,

        -- Metadata
        _loaded_at

    from deduplicated
    where _row_num = 1
)

select * from cleaned
