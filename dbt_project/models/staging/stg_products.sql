/*
    Staging model: stg_products

    References the product seed data. In production, this would source
    from a product catalog API.
*/

with source as (
    select * from {{ ref('seed_products') }}
)

select
    product_id,
    product_name,
    lower(trim(category)) as category,
    cast(price_usd as numeric) as price_usd

from source
