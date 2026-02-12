-- =========================================================================
-- BigQuery Setup Script
-- Run this to manually create datasets and tables if not using Terraform.
-- Replace YOUR_PROJECT_ID with your actual GCP project ID.
-- =========================================================================

-- Create datasets
CREATE SCHEMA IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_raw`
  OPTIONS (location = 'us-central1');

CREATE SCHEMA IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_staging`
  OPTIONS (location = 'us-central1');

CREATE SCHEMA IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_marts`
  OPTIONS (location = 'us-central1');

-- Raw impressions table (partitioned + clustered)
CREATE TABLE IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_raw.raw_impressions` (
  impression_id     STRING    NOT NULL,
  event_timestamp   TIMESTAMP NOT NULL,
  campaign_id       STRING    NOT NULL,
  advertiser_id     STRING    NOT NULL,
  product_id        STRING    NOT NULL,
  user_id           STRING    NOT NULL,
  session_id        STRING    NOT NULL,
  device_type       STRING,
  placement         STRING,
  bid_amount_usd    FLOAT64,
  won_auction       BOOL,
  page_url          STRING,
  geo_region        STRING,
  _loaded_at        TIMESTAMP NOT NULL
)
PARTITION BY DATE(event_timestamp)
CLUSTER BY campaign_id, advertiser_id;

-- Raw clicks table
CREATE TABLE IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_raw.raw_clicks` (
  click_id          STRING    NOT NULL,
  impression_id     STRING    NOT NULL,
  event_timestamp   TIMESTAMP NOT NULL,
  campaign_id       STRING    NOT NULL,
  user_id           STRING    NOT NULL,
  session_id        STRING    NOT NULL,
  device_type       STRING,
  landing_page_url  STRING,
  cost_usd          FLOAT64,
  _loaded_at        TIMESTAMP NOT NULL
)
PARTITION BY DATE(event_timestamp)
CLUSTER BY campaign_id;

-- Raw conversions table
CREATE TABLE IF NOT EXISTS `YOUR_PROJECT_ID.retail_media_raw.raw_conversions` (
  conversion_id              STRING    NOT NULL,
  click_id                   STRING,
  impression_id              STRING    NOT NULL,
  event_timestamp            TIMESTAMP NOT NULL,
  campaign_id                STRING    NOT NULL,
  user_id                    STRING    NOT NULL,
  product_id                 STRING    NOT NULL,
  order_id                   STRING    NOT NULL,
  quantity                   INT64,
  revenue_usd                FLOAT64,
  attribution_type           STRING,
  attribution_window_hours   INT64,
  _loaded_at                 TIMESTAMP NOT NULL
)
PARTITION BY DATE(event_timestamp)
CLUSTER BY campaign_id, product_id;
