/*
    Staging model: stg_clicks

    Cleans raw click events. Deduplicates on click_id.
*/

with source as (
    select * from {{ source('raw', 'raw_clicks') }}
),

deduplicated as (
    select
        *,
        row_number() over (
            partition by click_id
            order by _loaded_at desc
        ) as _row_num
    from source
),

cleaned as (
    select
        -- Keys
        click_id,
        impression_id,
        campaign_id,
        user_id,
        session_id,

        -- Event metadata
        cast(event_timestamp as timestamp) as event_timestamp,
        date(cast(event_timestamp as timestamp)) as event_date,

        -- Dimensions
        lower(trim(device_type)) as device_type,
        landing_page_url,

        -- Metrics
        cast(cost_usd as numeric) as cost_usd,

        -- Metadata
        _loaded_at

    from deduplicated
    where _row_num = 1
)

select * from cleaned
