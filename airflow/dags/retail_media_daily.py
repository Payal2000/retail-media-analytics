"""
Airflow DAG: retail_media_daily

Orchestrates the daily dbt transformation pipeline for the retail media
analytics platform. Runs after source freshness checks pass.

Schedule: Daily at 06:00 UTC (after overnight event processing)
"""

from datetime import datetime, timedelta

from airflow import DAG
from airflow.operators.bash import BashOperator
from airflow.operators.python import PythonOperator
from airflow.providers.google.cloud.sensors.bigquery import (
    BigQueryTableExistenceSensor,
)
from airflow.utils.task_group import TaskGroup


# ---------------------------------------------------------------------------
# DAG Configuration
# ---------------------------------------------------------------------------

DBT_PROJECT_DIR = "/opt/dbt/retail_media"
DBT_PROFILES_DIR = "/opt/dbt"

default_args = {
    "owner": "data-engineering",
    "depends_on_past": False,
    "email_on_failure": True,
    "email_on_retry": False,
    "email": ["data-alerts@company.com"],
    "retries": 2,
    "retry_delay": timedelta(minutes=5),
    "execution_timeout": timedelta(hours=1),
}


def _dbt_command(command: str) -> str:
    """Build a dbt CLI command with project/profile paths."""
    return (
        f"cd {DBT_PROJECT_DIR} && "
        f"dbt {command} "
        f"--profiles-dir {DBT_PROFILES_DIR} "
        f"--project-dir {DBT_PROJECT_DIR}"
    )


# ---------------------------------------------------------------------------
# DAG Definition
# ---------------------------------------------------------------------------

with DAG(
    dag_id="retail_media_daily",
    description="Daily dbt transformations for retail media analytics",
    default_args=default_args,
    schedule_interval="0 6 * * *",  # 06:00 UTC daily
    start_date=datetime(2025, 1, 1),
    catchup=False,
    max_active_runs=1,
    tags=["retail-media", "dbt", "analytics"],
    doc_md="""
    ## Retail Media Daily Pipeline

    Runs the full dbt transformation pipeline:
    1. Source freshness check
    2. Seed data refresh
    3. Staging models
    4. Intermediate models
    5. Mart models
    6. dbt tests

    **Alerts**: Sends email on failure to `data-alerts@company.com`
    """,
) as dag:

    # ----- Pre-checks -----

    check_raw_impressions = BigQueryTableExistenceSensor(
        task_id="check_raw_impressions_exist",
        project_id="{{ var.value.gcp_project_id }}",
        dataset_id="retail_media_raw",
        table_id="raw_impressions",
        timeout=300,
        poke_interval=30,
    )

    # ----- Source Freshness -----

    source_freshness = BashOperator(
        task_id="dbt_source_freshness",
        bash_command=_dbt_command("source freshness"),
    )

    # ----- Seeds -----

    dbt_seed = BashOperator(
        task_id="dbt_seed",
        bash_command=_dbt_command("seed"),
    )

    # ----- Staging Models -----

    with TaskGroup(group_id="staging") as staging_group:
        stg_impressions = BashOperator(
            task_id="stg_impressions",
            bash_command=_dbt_command("run --select stg_impressions"),
        )
        stg_clicks = BashOperator(
            task_id="stg_clicks",
            bash_command=_dbt_command("run --select stg_clicks"),
        )
        stg_conversions = BashOperator(
            task_id="stg_conversions",
            bash_command=_dbt_command("run --select stg_conversions"),
        )
        stg_campaigns = BashOperator(
            task_id="stg_campaigns",
            bash_command=_dbt_command("run --select stg_campaigns"),
        )
        stg_products = BashOperator(
            task_id="stg_products",
            bash_command=_dbt_command("run --select stg_products"),
        )

    # ----- Intermediate Models -----

    with TaskGroup(group_id="intermediate") as intermediate_group:
        int_click_through = BashOperator(
            task_id="int_click_through",
            bash_command=_dbt_command("run --select int_click_through"),
        )
        int_attributed = BashOperator(
            task_id="int_attributed_conversions",
            bash_command=_dbt_command("run --select int_attributed_conversions"),
        )
        int_click_through >> int_attributed

    # ----- Mart Models -----

    with TaskGroup(group_id="marts") as marts_group:
        fct_performance = BashOperator(
            task_id="fct_ad_performance",
            bash_command=_dbt_command("run --select fct_ad_performance"),
        )
        fct_daily = BashOperator(
            task_id="fct_campaign_daily",
            bash_command=_dbt_command("run --select fct_campaign_daily"),
        )
        dim_campaigns = BashOperator(
            task_id="dim_campaigns",
            bash_command=_dbt_command("run --select dim_campaigns"),
        )
        dim_products = BashOperator(
            task_id="dim_products",
            bash_command=_dbt_command("run --select dim_products"),
        )
        dim_advertisers = BashOperator(
            task_id="dim_advertisers",
            bash_command=_dbt_command("run --select dim_advertisers"),
        )

        # fct_ad_performance must run before the aggregated fact & dims
        fct_performance >> [fct_daily, dim_campaigns, dim_products, dim_advertisers]

    # ----- Testing -----

    dbt_test = BashOperator(
        task_id="dbt_test",
        bash_command=_dbt_command("test"),
    )

    # ----- Generate Docs -----

    dbt_docs = BashOperator(
        task_id="dbt_docs_generate",
        bash_command=_dbt_command("docs generate"),
    )

    # ----- DAG Dependencies -----

    (
        check_raw_impressions
        >> source_freshness
        >> dbt_seed
        >> staging_group
        >> intermediate_group
        >> marts_group
        >> dbt_test
        >> dbt_docs
    )
