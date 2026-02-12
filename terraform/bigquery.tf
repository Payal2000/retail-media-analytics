# ---------------------------------------------------------------------------
# BigQuery Datasets
# ---------------------------------------------------------------------------

resource "google_bigquery_dataset" "raw" {
  dataset_id    = "retail_media_raw"
  friendly_name = "Retail Media - Raw"
  description   = "Raw event data from Pub/Sub subscriber"
  location      = var.region

  labels = {
    environment = var.environment
    team        = "data-engineering"
    layer       = "raw"
  }

  # Expire partitions after 90 days in dev to control costs
  default_partition_expiration_ms = var.environment == "dev" ? 7776000000 : null
}

resource "google_bigquery_dataset" "staging" {
  dataset_id    = "retail_media_staging"
  friendly_name = "Retail Media - Staging"
  description   = "dbt staging layer (cleaned source mirrors)"
  location      = var.region

  labels = {
    environment = var.environment
    team        = "data-engineering"
    layer       = "staging"
  }
}

resource "google_bigquery_dataset" "marts" {
  dataset_id    = "retail_media_marts"
  friendly_name = "Retail Media - Marts"
  description   = "dbt marts layer (dimensional model)"
  location      = var.region

  labels = {
    environment = var.environment
    team        = "data-engineering"
    layer       = "marts"
  }
}

# ---------------------------------------------------------------------------
# Raw Landing Tables
# ---------------------------------------------------------------------------

resource "google_bigquery_table" "raw_impressions" {
  dataset_id          = google_bigquery_dataset.raw.dataset_id
  table_id            = "raw_impressions"
  deletion_protection = var.environment == "prod"

  time_partitioning {
    type  = "DAY"
    field = "event_timestamp"
  }

  clustering = ["campaign_id", "advertiser_id"]

  schema = jsonencode([
    { name = "impression_id",   type = "STRING",    mode = "REQUIRED" },
    { name = "event_timestamp", type = "TIMESTAMP", mode = "REQUIRED" },
    { name = "campaign_id",     type = "STRING",    mode = "REQUIRED" },
    { name = "advertiser_id",   type = "STRING",    mode = "REQUIRED" },
    { name = "product_id",      type = "STRING",    mode = "REQUIRED" },
    { name = "user_id",         type = "STRING",    mode = "REQUIRED" },
    { name = "session_id",      type = "STRING",    mode = "REQUIRED" },
    { name = "device_type",     type = "STRING",    mode = "NULLABLE" },
    { name = "placement",       type = "STRING",    mode = "NULLABLE" },
    { name = "bid_amount_usd",  type = "FLOAT64",   mode = "NULLABLE" },
    { name = "won_auction",     type = "BOOL",      mode = "NULLABLE" },
    { name = "page_url",        type = "STRING",    mode = "NULLABLE" },
    { name = "geo_region",      type = "STRING",    mode = "NULLABLE" },
    { name = "_loaded_at",      type = "TIMESTAMP", mode = "REQUIRED" },
  ])
}

resource "google_bigquery_table" "raw_clicks" {
  dataset_id          = google_bigquery_dataset.raw.dataset_id
  table_id            = "raw_clicks"
  deletion_protection = var.environment == "prod"

  time_partitioning {
    type  = "DAY"
    field = "event_timestamp"
  }

  clustering = ["campaign_id"]

  schema = jsonencode([
    { name = "click_id",          type = "STRING",    mode = "REQUIRED" },
    { name = "impression_id",     type = "STRING",    mode = "REQUIRED" },
    { name = "event_timestamp",   type = "TIMESTAMP", mode = "REQUIRED" },
    { name = "campaign_id",       type = "STRING",    mode = "REQUIRED" },
    { name = "user_id",           type = "STRING",    mode = "REQUIRED" },
    { name = "session_id",        type = "STRING",    mode = "REQUIRED" },
    { name = "device_type",       type = "STRING",    mode = "NULLABLE" },
    { name = "landing_page_url",  type = "STRING",    mode = "NULLABLE" },
    { name = "cost_usd",          type = "FLOAT64",   mode = "NULLABLE" },
    { name = "_loaded_at",        type = "TIMESTAMP", mode = "REQUIRED" },
  ])
}

resource "google_bigquery_table" "raw_conversions" {
  dataset_id          = google_bigquery_dataset.raw.dataset_id
  table_id            = "raw_conversions"
  deletion_protection = var.environment == "prod"

  time_partitioning {
    type  = "DAY"
    field = "event_timestamp"
  }

  clustering = ["campaign_id", "product_id"]

  schema = jsonencode([
    { name = "conversion_id",            type = "STRING",    mode = "REQUIRED" },
    { name = "click_id",                 type = "STRING",    mode = "NULLABLE" },
    { name = "impression_id",            type = "STRING",    mode = "REQUIRED" },
    { name = "event_timestamp",          type = "TIMESTAMP", mode = "REQUIRED" },
    { name = "campaign_id",              type = "STRING",    mode = "REQUIRED" },
    { name = "user_id",                  type = "STRING",    mode = "REQUIRED" },
    { name = "product_id",               type = "STRING",    mode = "REQUIRED" },
    { name = "order_id",                 type = "STRING",    mode = "REQUIRED" },
    { name = "quantity",                 type = "INT64",     mode = "NULLABLE" },
    { name = "revenue_usd",             type = "FLOAT64",   mode = "NULLABLE" },
    { name = "attribution_type",         type = "STRING",    mode = "NULLABLE" },
    { name = "attribution_window_hours", type = "INT64",     mode = "NULLABLE" },
    { name = "_loaded_at",               type = "TIMESTAMP", mode = "REQUIRED" },
  ])
}
