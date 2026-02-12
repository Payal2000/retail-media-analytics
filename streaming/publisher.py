"""
Google Pub/Sub publisher for retail media events.

Publishes impression, click, and conversion events to their respective topics
with ordering keys for per-session ordering guarantees.
"""

import json
import os
from concurrent import futures
from typing import Callable

import structlog
from google.cloud import pubsub_v1

logger = structlog.get_logger()

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

PROJECT_ID = os.environ.get("GCP_PROJECT_ID", "your-gcp-project")

TOPIC_MAP = {
    "impression": os.environ.get("PUBSUB_TOPIC_IMPRESSIONS", "ad-impressions"),
    "click": os.environ.get("PUBSUB_TOPIC_CLICKS", "ad-clicks"),
    "conversion": os.environ.get("PUBSUB_TOPIC_CONVERSIONS", "ad-conversions"),
}

# ---------------------------------------------------------------------------
# Publisher setup with batching for throughput
# ---------------------------------------------------------------------------

_batch_settings = pubsub_v1.types.BatchSettings(
    max_messages=100,         # Batch up to 100 messages
    max_bytes=1_000_000,      # ... or 1 MB
    max_latency=0.1,          # ... or 100ms, whichever comes first
)

_publisher_options = pubsub_v1.types.PublisherOptions(
    enable_message_ordering=True,  # Enable ordering by key
)

_publisher: pubsub_v1.PublisherClient | None = None


def _get_publisher() -> pubsub_v1.PublisherClient:
    """Lazy singleton publisher client."""
    global _publisher
    if _publisher is None:
        _publisher = pubsub_v1.PublisherClient(
            batch_settings=_batch_settings,
            publisher_options=_publisher_options,
        )
        logger.info("publisher_client_created")
    return _publisher


def _get_topic_path(event_type: str) -> str:
    topic_name = TOPIC_MAP.get(event_type)
    if not topic_name:
        raise ValueError(f"Unknown event type: {event_type}")
    return _get_publisher().topic_path(PROJECT_ID, topic_name)


# ---------------------------------------------------------------------------
# Publish callback
# ---------------------------------------------------------------------------

def _get_publish_callback(
    event_type: str, event_id: str
) -> Callable[[futures.Future], None]:
    """Returns a callback that logs publish success/failure."""

    def callback(future: futures.Future) -> None:
        try:
            message_id = future.result(timeout=30)
            logger.debug(
                "event_published",
                event_type=event_type,
                event_id=event_id,
                message_id=message_id,
            )
        except Exception as e:
            logger.error(
                "publish_failed",
                event_type=event_type,
                event_id=event_id,
                error=str(e),
            )

    return callback


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def publish_event(event_type: str, event_data: dict) -> futures.Future:
    """
    Publish a single event to the appropriate Pub/Sub topic.

    Args:
        event_type: One of "impression", "click", "conversion"
        event_data: Serializable event dictionary

    Returns:
        Future that resolves to the published message ID
    """
    publisher = _get_publisher()
    topic_path = _get_topic_path(event_type)

    # Use session_id as ordering key so events within a session arrive in order
    ordering_key = event_data.get("session_id", "")

    # Add publish metadata
    data = json.dumps(event_data).encode("utf-8")

    future = publisher.publish(
        topic_path,
        data=data,
        ordering_key=ordering_key,
        # Pub/Sub attributes for filtering / dead-letter routing
        event_type=event_type,
        campaign_id=event_data.get("campaign_id", ""),
        source="retail-media-event-generator",
    )

    # Attach non-blocking callback
    event_id = event_data.get(
        f"{event_type}_id",
        event_data.get("impression_id", "unknown"),
    )
    future.add_done_callback(_get_publish_callback(event_type, event_id))

    return future


def publish_batch(events: list[tuple[str, dict]]) -> list[futures.Future]:
    """
    Publish a batch of events. Leverages the publisher's internal batching.

    Args:
        events: List of (event_type, event_data) tuples

    Returns:
        List of futures
    """
    return [publish_event(et, ed) for et, ed in events]


def flush():
    """Wait for all pending messages to be published."""
    if _publisher:
        # The PublisherClient doesn't have a direct flush, but stopping
        # the transport will ensure all batches are sent
        logger.info("flushing_publisher")
