/*
    Staging model: stg_campaigns

    References the campaign seed data. In production, this would source
    from a campaigns API or operational database.
*/

with source as (
    select * from {{ ref('seed_campaigns') }}
)

select
    campaign_id,
    advertiser_id,
    campaign_name,
    lower(trim(bid_strategy)) as bid_strategy,
    cast(daily_budget_usd as numeric) as daily_budget_usd,
    cast(start_date as date) as start_date,
    cast(end_date as date) as end_date,
    case
        when current_date() between cast(start_date as date) and cast(end_date as date)
            then 'active'
        when current_date() < cast(start_date as date) then 'scheduled'
        else 'ended'
    end as campaign_status

from source
