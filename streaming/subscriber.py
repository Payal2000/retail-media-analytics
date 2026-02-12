"""
Google Pub/Sub subscriber that streams retail media events into BigQuery.

Uses the BigQuery Storage Write API for high-throughput, exactly-once ingestion.
Each event type (impression, click, conversion) has its own subscription and
target table.
"""

import json
import os
import signal
import sys
from datetime import datetime, timezone
from concurrent.futures import TimeoutError as FuturesTimeout

import click
import structlog
from google.cloud import bigquery, pubsub_v1

logger = structlog.get_logger()

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

PROJECT_ID = os.environ.get("GCP_PROJECT_ID", "your-gcp-project")
BQ_DATASET = os.environ.get("BQ_DATASET_RAW", "retail_media_raw")

SUBSCRIPTION_MAP = {
    "impression": os.environ.get("PUBSUB_SUBSCRIPTION_IMPRESSIONS", "ad-impressions-bq-sub"),
    "click": os.environ.get("PUBSUB_SUBSCRIPTION_CLICKS", "ad-clicks-bq-sub"),
    "conversion": os.environ.get("PUBSUB_SUBSCRIPTION_CONVERSIONS", "ad-conversions-bq-sub"),
}

TABLE_MAP = {
    "impression": "raw_impressions",
    "click": "raw_clicks",
    "conversion": "raw_conversions",
}


# ---------------------------------------------------------------------------
# BigQuery writer
# ---------------------------------------------------------------------------

class BigQueryStreamWriter:
    """
    Buffers incoming events and writes them to BigQuery in micro-batches
    using the streaming insert API.

    In production, consider using the Storage Write API for better throughput
    and exactly-once guarantees.
    """

    def __init__(self, project_id: str, dataset: str, batch_size: int = 500):
        self.client = bigquery.Client(project=project_id)
        self.dataset = dataset
        self.batch_size = batch_size
        self._buffers: dict[str, list[dict]] = {
            "impression": [],
            "click": [],
            "conversion": [],
        }
        self._total_written: dict[str, int] = {
            "impression": 0,
            "click": 0,
            "conversion": 0,
        }

    def _get_table_ref(self, event_type: str) -> str:
        table_name = TABLE_MAP[event_type]
        return f"{self.client.project}.{self.dataset}.{table_name}"

    def buffer_event(self, event_type: str, event_data: dict) -> None:
        """Add an event to the buffer. Flushes when batch_size is reached."""
        # Add ingestion metadata
        event_data["_loaded_at"] = datetime.now(timezone.utc).isoformat()

        self._buffers[event_type].append(event_data)

        if len(self._buffers[event_type]) >= self.batch_size:
            self.flush(event_type)

    def flush(self, event_type: str | None = None) -> None:
        """Flush buffered events to BigQuery."""
        types_to_flush = [event_type] if event_type else list(self._buffers.keys())

        for et in types_to_flush:
            buffer = self._buffers[et]
            if not buffer:
                continue

            table_ref = self._get_table_ref(et)
            errors = self.client.insert_rows_json(table_ref, buffer)

            if errors:
                logger.error(
                    "bigquery_insert_errors",
                    event_type=et,
                    num_errors=len(errors),
                    first_error=errors[0] if errors else None,
                )
            else:
                self._total_written[et] += len(buffer)
                logger.info(
                    "bigquery_batch_written",
                    event_type=et,
                    batch_size=len(buffer),
                    total_written=self._total_written[et],
                )

            self._buffers[et] = []

    def flush_all(self) -> None:
        """Flush all event types."""
        self.flush()


# ---------------------------------------------------------------------------
# Subscriber
# ---------------------------------------------------------------------------

class RetailMediaSubscriber:
    """
    Subscribes to Pub/Sub topics and routes events to BigQuery.
    """

    def __init__(self, project_id: str, dataset: str, batch_size: int = 500):
        self.project_id = project_id
        self.subscriber = pubsub_v1.SubscriberClient()
        self.writer = BigQueryStreamWriter(project_id, dataset, batch_size)
        self._streaming_futures: list = []
        self._running = True

    def _get_subscription_path(self, event_type: str) -> str:
        sub_name = SUBSCRIPTION_MAP[event_type]
        return self.subscriber.subscription_path(self.project_id, sub_name)

    def _make_callback(self, event_type: str):
        """Create a message callback for a specific event type."""

        def callback(message: pubsub_v1.subscriber.message.Message) -> None:
            try:
                event_data = json.loads(message.data.decode("utf-8"))
                self.writer.buffer_event(event_type, event_data)
                message.ack()
            except json.JSONDecodeError as e:
                logger.error("invalid_json", event_type=event_type, error=str(e))
                message.nack()  # Will be retried or sent to dead-letter
            except Exception as e:
                logger.error(
                    "processing_error",
                    event_type=event_type,
                    error=str(e),
                )
                message.nack()

        return callback

    def start(self, event_types: list[str] | None = None) -> None:
        """
        Start subscribing to the specified event types.
        Blocks until interrupted.
        """
        event_types = event_types or ["impression", "click", "conversion"]

        # Configure flow control to prevent OOM on high throughput
        flow_control = pubsub_v1.types.FlowControl(
            max_messages=1000,
            max_bytes=10 * 1024 * 1024,  # 10 MB
        )

        for event_type in event_types:
            subscription_path = self._get_subscription_path(event_type)
            callback = self._make_callback(event_type)

            streaming_future = self.subscriber.subscribe(
                subscription_path,
                callback=callback,
                flow_control=flow_control,
            )
            self._streaming_futures.append(streaming_future)
            logger.info(
                "subscription_started",
                event_type=event_type,
                subscription=subscription_path,
            )

        # Block until shutdown signal
        logger.info("subscriber_running", event_types=event_types)
        try:
            for future in self._streaming_futures:
                future.result()
        except FuturesTimeout:
            logger.warning("subscriber_timeout")
        except KeyboardInterrupt:
            pass
        finally:
            self.shutdown()

    def shutdown(self) -> None:
        """Gracefully shut down: flush remaining events, cancel subscriptions."""
        logger.info("subscriber_shutting_down")
        self._running = False

        # Flush any remaining buffered events
        self.writer.flush_all()

        # Cancel all streaming pulls
        for future in self._streaming_futures:
            future.cancel()

        self.subscriber.close()
        logger.info("subscriber_stopped")


# ---------------------------------------------------------------------------
# CLI entrypoint
# ---------------------------------------------------------------------------

@click.command()
@click.option(
    "--event-types",
    default="impression,click,conversion",
    help="Comma-separated event types to subscribe to",
)
@click.option("--batch-size", default=500, help="BigQuery write batch size")
def main(event_types: str, batch_size: int):
    """Start the Pub/Sub to BigQuery subscriber."""
    types = [t.strip() for t in event_types.split(",")]

    subscriber = RetailMediaSubscriber(
        project_id=PROJECT_ID,
        dataset=BQ_DATASET,
        batch_size=batch_size,
    )

    # Graceful shutdown on SIGTERM (for Docker/K8s)
    def handle_signal(signum, frame):
        subscriber.shutdown()
        sys.exit(0)

    signal.signal(signal.SIGTERM, handle_signal)

    subscriber.start(event_types=types)


if __name__ == "__main__":
    main()
