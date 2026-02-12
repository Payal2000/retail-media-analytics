/*
    Mart: dim_advertisers

    Advertiser dimension enriched with aggregate portfolio metrics.
*/

with advertisers as (
    select * from {{ ref('seed_advertisers') }}
),

campaign_stats as (
    select
        advertiser_id,
        count(distinct campaign_id) as total_campaigns,
        countif(campaign_status = 'active') as active_campaigns,
        sum(daily_budget_usd) as total_daily_budget
    from {{ ref('stg_campaigns') }}
    group by 1
),

performance as (
    select
        advertiser_id,
        sum(total_impressions) as total_impressions,
        sum(total_clicks) as total_clicks,
        sum(total_conversions) as total_conversions,
        sum(total_spend) as total_spend,
        sum(total_revenue) as total_revenue
    from {{ ref('fct_campaign_daily') }}
    group by 1
)

select
    a.advertiser_id,
    a.advertiser_name,
    a.industry,
    a.tier,

    -- Campaign portfolio
    coalesce(cs.total_campaigns, 0) as total_campaigns,
    coalesce(cs.active_campaigns, 0) as active_campaigns,
    coalesce(cs.total_daily_budget, 0) as total_daily_budget,

    -- Performance
    coalesce(p.total_impressions, 0) as total_impressions,
    coalesce(p.total_clicks, 0) as total_clicks,
    coalesce(p.total_conversions, 0) as total_conversions,
    coalesce(p.total_spend, 0) as total_spend,
    coalesce(p.total_revenue, 0) as total_revenue,
    {{ safe_divide('p.total_revenue', 'p.total_spend') }} as overall_roas,

    current_timestamp() as _dbt_updated_at

from advertisers a
left join campaign_stats cs using (advertiser_id)
left join performance p using (advertiser_id)
