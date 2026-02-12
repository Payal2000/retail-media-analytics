/*
    Mart: dim_products

    Product dimension enriched with ad performance summary.
*/

with products as (
    select * from {{ ref('stg_products') }}
),

performance as (
    select
        product_id,
        count(*) as total_impressions,
        countif(was_converted) as total_conversions,
        sum(revenue_usd) as total_ad_revenue
    from {{ ref('fct_ad_performance') }}
    group by 1
)

select
    pr.product_id,
    pr.product_name,
    pr.category,
    pr.price_usd,

    coalesce(p.total_impressions, 0) as total_impressions,
    coalesce(p.total_conversions, 0) as total_conversions,
    coalesce(p.total_ad_revenue, 0) as total_ad_revenue,

    current_timestamp() as _dbt_updated_at

from products pr
left join performance p using (product_id)
