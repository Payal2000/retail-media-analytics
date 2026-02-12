/*
    Mart: dim_campaigns

    Campaign dimension enriched with lifetime performance summary.
*/

with campaigns as (
    select * from {{ ref('stg_campaigns') }}
),

performance as (
    select
        campaign_id,
        min(event_date) as first_impression_date,
        max(event_date) as last_impression_date,
        count(*) as lifetime_impressions,
        countif(was_clicked) as lifetime_clicks,
        countif(was_converted) as lifetime_conversions,
        sum(spend_usd) as lifetime_spend,
        sum(revenue_usd) as lifetime_revenue
    from {{ ref('fct_ad_performance') }}
    group by 1
)

select
    c.campaign_id,
    c.advertiser_id,
    c.campaign_name,
    c.bid_strategy,
    c.daily_budget_usd,
    c.start_date,
    c.end_date,
    c.campaign_status,

    -- Lifetime metrics
    coalesce(p.lifetime_impressions, 0) as lifetime_impressions,
    coalesce(p.lifetime_clicks, 0) as lifetime_clicks,
    coalesce(p.lifetime_conversions, 0) as lifetime_conversions,
    coalesce(p.lifetime_spend, 0) as lifetime_spend,
    coalesce(p.lifetime_revenue, 0) as lifetime_revenue,

    -- Derived
    {{ safe_divide('p.lifetime_revenue', 'p.lifetime_spend') }} as lifetime_roas,
    p.first_impression_date,
    p.last_impression_date,
    date_diff(coalesce(p.last_impression_date, current_date()), c.start_date, day) as active_days,

    current_timestamp() as _dbt_updated_at

from campaigns c
left join performance p using (campaign_id)
