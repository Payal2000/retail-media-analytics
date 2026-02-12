# ---------------------------------------------------------------------------
# Pub/Sub Topics
# ---------------------------------------------------------------------------

resource "google_pubsub_topic" "impressions" {
  name = "ad-impressions"

  message_retention_duration = "86400s"  # 24 hours

  labels = {
    environment = var.environment
    event_type  = "impression"
  }
}

resource "google_pubsub_topic" "clicks" {
  name = "ad-clicks"

  message_retention_duration = "86400s"

  labels = {
    environment = var.environment
    event_type  = "click"
  }
}

resource "google_pubsub_topic" "conversions" {
  name = "ad-conversions"

  message_retention_duration = "86400s"

  labels = {
    environment = var.environment
    event_type  = "conversion"
  }
}

# ---------------------------------------------------------------------------
# Dead Letter Topics (for failed messages)
# ---------------------------------------------------------------------------

resource "google_pubsub_topic" "dead_letter" {
  name = "ad-events-dead-letter"

  labels = {
    environment = var.environment
    purpose     = "dead-letter"
  }
}

# ---------------------------------------------------------------------------
# Subscriptions (pull-based for the Python subscriber)
# ---------------------------------------------------------------------------

resource "google_pubsub_subscription" "impressions_bq" {
  name  = "ad-impressions-bq-sub"
  topic = google_pubsub_topic.impressions.id

  ack_deadline_seconds       = 60
  message_retention_duration = "604800s"  # 7 days
  enable_message_ordering    = true

  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "600s"
  }

  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.dead_letter.id
    max_delivery_attempts = 5
  }

  expiration_policy {
    ttl = ""  # Never expires
  }

  labels = {
    environment = var.environment
    target      = "bigquery"
  }
}

resource "google_pubsub_subscription" "clicks_bq" {
  name  = "ad-clicks-bq-sub"
  topic = google_pubsub_topic.clicks.id

  ack_deadline_seconds       = 60
  message_retention_duration = "604800s"
  enable_message_ordering    = true

  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "600s"
  }

  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.dead_letter.id
    max_delivery_attempts = 5
  }

  expiration_policy {
    ttl = ""
  }

  labels = {
    environment = var.environment
    target      = "bigquery"
  }
}

resource "google_pubsub_subscription" "conversions_bq" {
  name  = "ad-conversions-bq-sub"
  topic = google_pubsub_topic.conversions.id

  ack_deadline_seconds       = 60
  message_retention_duration = "604800s"
  enable_message_ordering    = true

  retry_policy {
    minimum_backoff = "10s"
    maximum_backoff = "600s"
  }

  dead_letter_policy {
    dead_letter_topic     = google_pubsub_topic.dead_letter.id
    max_delivery_attempts = 5
  }

  expiration_policy {
    ttl = ""
  }

  labels = {
    environment = var.environment
    target      = "bigquery"
  }
}
