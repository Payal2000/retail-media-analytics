/*
    Custom singular test: assert_positive_spend

    Verifies that no campaign-day has negative spend,
    which would indicate a data quality issue in click cost calculations.
*/

select
    campaign_id,
    event_date,
    total_spend
from {{ ref('fct_campaign_daily') }}
where total_spend < 0
