# Retail Media Analytics Platform

A production-grade data engineering project that simulates a **retail media network** — ingesting ad impressions, clicks, and purchase conversions in real time via Google Pub/Sub, landing them in BigQuery, and transforming them through a layered dbt pipeline orchestrated by Airflow.

## Architecture

```
┌──────────────┐    ┌──────────────┐    ┌──────────────────┐
│  Event        │    │  Google       │    │  BigQuery         │
│  Generator    │───▶│  Pub/Sub      │───▶│  (raw layer)      │
│  (Python)     │    │              │    │                   │
└──────────────┘    └──────────────┘    └────────┬──────────┘
                                                 │
                                        ┌────────▼──────────┐
                                        │  dbt               │
                                        │  staging ▶ int ▶   │
                                        │  marts             │
                                        └────────┬──────────┘
                                                 │
                                        ┌────────▼──────────┐
                                        │  Airflow           │
                                        │  (orchestration)   │
                                        └───────────────────┘
```

## Data Model

**Star schema** optimized for analytical queries on ad performance:

```
              ┌─────────────────┐
              │ dim_advertisers  │
              └────────┬────────┘
                       │
┌──────────────┐  ┌────▼───────────────┐  ┌──────────────┐
│ dim_campaigns │──│  fct_ad_performance │──│ dim_products  │
└──────────────┘  └────┬───────────────┘  └──────────────┘
                       │
              ┌────────▼────────┐
              │ fct_campaign_    │
              │ daily            │
              └─────────────────┘
```

### Fact Tables
- **fct_ad_performance**: Grain = one row per impression, enriched with click/conversion attribution
- **fct_campaign_daily**: Grain = one row per campaign per day, aggregated KPIs (impressions, clicks, conversions, spend, revenue)

### Dimension Tables
- **dim_campaigns**: Campaign metadata (name, budget, flight dates, bid strategy)
- **dim_products**: Product catalog (name, category, price)
- **dim_advertisers**: Advertiser profiles (name, industry, tier)

## Tech Stack

| Layer              | Technology                  |
|--------------------|-----------------------------|
| Language           | Python 3.11+                |
| Streaming          | Google Pub/Sub              |
| Data Warehouse     | Google BigQuery             |
| Transformation     | dbt Core 1.7+               |
| Orchestration      | Apache Airflow 2.8+         |
| Infrastructure     | Terraform                   |
| Testing            | pytest, dbt tests           |
| Containerization   | Docker & Docker Compose     |

## Project Structure

```
retail-media-analytics/
├── README.md
├── docker-compose.yml
├── .env.example
├── requirements.txt
├── data_generator/            # Synthetic event generation
│   ├── generate_events.py
│   └── schemas.py
├── streaming/                 # Pub/Sub publisher & subscriber
│   ├── publisher.py
│   └── subscriber.py
├── dbt_project/               # dbt transformation layer
│   ├── dbt_project.yml
│   ├── profiles.yml
│   ├── models/
│   │   ├── staging/           # 1:1 source cleaning
│   │   ├── intermediate/      # Business logic (attribution)
│   │   └── marts/             # Final dimensional model
│   ├── macros/
│   ├── seeds/
│   └── tests/
├── airflow/                   # DAG definitions
│   └── dags/
├── terraform/                 # GCP infrastructure as code
├── tests/                     # Python unit tests
└── scripts/                   # Setup & utility scripts
```

## Quick Start

### Prerequisites
- Google Cloud SDK (`gcloud`) configured with a project
- Python 3.11+
- Docker & Docker Compose
- A GCP project with BigQuery and Pub/Sub APIs enabled

### 1. Clone & Install

```bash
git clone https://github.com/<you>/retail-media-analytics.git
cd retail-media-analytics
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Set Environment Variables

```bash
cp .env.example .env
# Edit .env with your GCP project ID, dataset names, etc.
source .env
```

### 3. Provision Infrastructure (Optional — Terraform)

```bash
cd terraform
terraform init && terraform apply
```

### 4. Seed Dimension Data

```bash
cd dbt_project
dbt seed
```

### 5. Start the Streaming Pipeline

```bash
# Terminal 1: Start the subscriber (writes to BigQuery)
python -m streaming.subscriber

# Terminal 2: Start the event generator
python -m data_generator.generate_events --events-per-second 50
```

### 6. Run dbt Transformations

```bash
cd dbt_project
dbt run
dbt test
```

### 7. Start Airflow (Docker)

```bash
docker-compose up -d
# Airflow UI: http://localhost:8080 (admin / admin)
```

## Key Analytical Queries

Once the pipeline is running, you can query the marts layer:

```sql
-- Campaign ROI: Return on Ad Spend
SELECT
    c.campaign_name,
    a.advertiser_name,
    d.total_impressions,
    d.total_clicks,
    d.total_conversions,
    d.total_spend,
    d.total_revenue,
    SAFE_DIVIDE(d.total_revenue, d.total_spend) AS roas
FROM `project.retail_media_marts.fct_campaign_daily` d
JOIN `project.retail_media_marts.dim_campaigns` c USING (campaign_id)
JOIN `project.retail_media_marts.dim_advertisers` a USING (advertiser_id)
WHERE d.event_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
ORDER BY roas DESC;
```

## Testing Strategy

- **dbt tests**: Schema tests (not_null, unique, accepted_values), custom singular tests
- **Python unit tests**: Event schema validation, Pub/Sub message formatting
- **Data quality**: Freshness checks, row count anomalies via Airflow sensors

```bash
# Run all tests
dbt test
pytest tests/ -v
```

## Future Enhancements

- [ ] Add a Looker / Metabase dashboard layer
- [ ] Implement incremental dbt models with `merge` strategy
- [ ] Add data contracts with dbt model contracts
- [ ] CI/CD with GitHub Actions (dbt build on PR, deploy on merge)
- [ ] Add cost-per-click (CPC) bidding simulation
- [ ] Implement slowly changing dimensions (SCD Type 2) for campaigns

## License

MIT
