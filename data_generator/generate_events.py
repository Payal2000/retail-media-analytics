"""
Synthetic event generator for retail media platform.

Generates realistic ad impressions, clicks, and conversions with proper
referential integrity (clicks reference impressions, conversions reference clicks).

Usage:
    python -m data_generator.generate_events --events-per-second 50 --duration 300
"""

import random
import time
import uuid
from datetime import datetime, timedelta
from typing import Generator

import click
import numpy as np
import structlog
from faker import Faker

from data_generator.schemas import (
    ImpressionEvent,
    ClickEvent,
    ConversionEvent,
    DeviceType,
    AdPlacement,
)

logger = structlog.get_logger()
fake = Faker()


# ---------------------------------------------------------------------------
# Reference data generators (would be dimension tables in production)
# ---------------------------------------------------------------------------

def _generate_advertisers(n: int = 10) -> list[dict]:
    industries = ["electronics", "grocery", "fashion", "home_garden", "beauty", "sports", "toys", "automotive", "health", "pet_supplies"]
    tiers = ["platinum", "gold", "silver", "bronze"]
    return [
        {
            "advertiser_id": f"adv_{i:04d}",
            "name": fake.company(),
            "industry": industries[i % len(industries)],
            "tier": random.choice(tiers),
        }
        for i in range(n)
    ]


def _generate_campaigns(advertisers: list[dict], n: int = 25) -> list[dict]:
    strategies = ["cpc", "cpm", "cpa"]
    campaigns = []
    for i in range(n):
        adv = random.choice(advertisers)
        start = fake.date_between(start_date="-30d", end_date="today")
        campaigns.append({
            "campaign_id": f"cmp_{i:04d}",
            "advertiser_id": adv["advertiser_id"],
            "campaign_name": f"{adv['name']} - {fake.catch_phrase()}",
            "bid_strategy": random.choice(strategies),
            "daily_budget_usd": round(random.uniform(100, 5000), 2),
            "start_date": start.isoformat(),
            "end_date": (start + timedelta(days=random.randint(7, 90))).isoformat(),
        })
    return campaigns


def _generate_products(n: int = 100) -> list[dict]:
    categories = [
        "laptops", "smartphones", "headphones", "snacks", "beverages",
        "shirts", "shoes", "furniture", "skincare", "supplements",
        "running_gear", "board_games", "car_accessories", "vitamins", "dog_food",
    ]
    return [
        {
            "product_id": f"prd_{i:04d}",
            "product_name": fake.ecommerce_name() if hasattr(fake, "ecommerce_name") else f"Product {i}",
            "category": random.choice(categories),
            "price_usd": round(random.uniform(5, 500), 2),
        }
        for i in range(n)
    ]


# ---------------------------------------------------------------------------
# Event stream generator
# ---------------------------------------------------------------------------

class RetailMediaEventGenerator:
    """
    Generates a correlated stream of impressions → clicks → conversions
    with realistic conversion funnels.

    Typical funnel:
        Impression → 3-8% CTR → Click → 5-15% CVR → Conversion
    """

    def __init__(
        self,
        num_advertisers: int = 10,
        num_campaigns: int = 25,
        num_products: int = 100,
        num_users: int = 10000,
        click_through_rate: float = 0.05,
        conversion_rate: float = 0.10,
    ):
        self.advertisers = _generate_advertisers(num_advertisers)
        self.campaigns = _generate_campaigns(self.advertisers, num_campaigns)
        self.products = _generate_products(num_products)
        self.user_ids = [f"usr_{i:06d}" for i in range(num_users)]

        self.ctr = click_through_rate
        self.cvr = conversion_rate

        # Map campaign_id → advertiser_id for quick lookup
        self._campaign_to_advertiser = {
            c["campaign_id"]: c["advertiser_id"] for c in self.campaigns
        }

        self.geo_regions = [
            "US-CA", "US-NY", "US-TX", "US-FL", "US-IL",
            "US-WA", "US-PA", "US-OH", "US-GA", "US-MA",
        ]

        logger.info(
            "generator_initialized",
            advertisers=len(self.advertisers),
            campaigns=len(self.campaigns),
            products=len(self.products),
            users=len(self.user_ids),
        )

    def generate_impression(self) -> ImpressionEvent:
        campaign = random.choice(self.campaigns)
        product = random.choice(self.products)
        user_id = random.choice(self.user_ids)
        placement = random.choice(list(AdPlacement))
        device = random.choices(
            list(DeviceType),
            weights=[0.35, 0.45, 0.10, 0.10],  # Mobile-heavy traffic
            k=1,
        )[0]

        bid = round(
            np.random.lognormal(mean=-1.5, sigma=0.8),  # Realistic bid distribution
            4,
        )

        return ImpressionEvent(
            campaign_id=campaign["campaign_id"],
            advertiser_id=campaign["advertiser_id"],
            product_id=product["product_id"],
            user_id=user_id,
            session_id=str(uuid.uuid4())[:8],
            device_type=device.value,
            placement=placement.value,
            bid_amount_usd=bid,
            won_auction=True,
            page_url=f"https://retailer.com/{placement.value}/{product['product_id']}",
            geo_region=random.choice(self.geo_regions),
        )

    def maybe_generate_click(self, impression: ImpressionEvent) -> ClickEvent | None:
        """Generate a click event with probability = CTR, skewed by placement."""
        placement_multipliers = {
            "search_top": 1.8,
            "search_sidebar": 0.6,
            "product_page": 1.2,
            "homepage_banner": 0.9,
            "category_page": 1.0,
            "cart_page": 1.5,
        }
        effective_ctr = self.ctr * placement_multipliers.get(impression.placement, 1.0)

        if random.random() > effective_ctr:
            return None

        # CPC cost is typically a fraction of the bid
        cost = round(impression.bid_amount_usd * random.uniform(0.5, 1.0), 4)

        return ClickEvent(
            impression_id=impression.impression_id,
            campaign_id=impression.campaign_id,
            user_id=impression.user_id,
            session_id=impression.session_id,
            device_type=impression.device_type,
            landing_page_url=f"https://retailer.com/product/{impression.product_id}",
            cost_usd=cost,
        )

    def maybe_generate_conversion(
        self, impression: ImpressionEvent, click: ClickEvent | None
    ) -> ConversionEvent | None:
        """Generate a conversion. Click-through converts at higher rate than view-through."""
        if click:
            effective_cvr = self.cvr
            attribution = "click_through"
            window = 24
        else:
            effective_cvr = self.cvr * 0.02  # View-through is much rarer
            attribution = "view_through"
            window = 168  # 7-day view-through window

        if random.random() > effective_cvr:
            return None

        product = next(
            (p for p in self.products if p["product_id"] == impression.product_id),
            self.products[0],
        )
        quantity = random.choices([1, 2, 3, 4, 5], weights=[0.6, 0.2, 0.1, 0.05, 0.05], k=1)[0]
        revenue = round(product["price_usd"] * quantity, 2)

        return ConversionEvent(
            click_id=click.click_id if click else None,
            impression_id=impression.impression_id,
            campaign_id=impression.campaign_id,
            user_id=impression.user_id,
            product_id=impression.product_id,
            quantity=quantity,
            revenue_usd=revenue,
            attribution_type=attribution,
            attribution_window_hours=window,
        )

    def stream_events(self) -> Generator[tuple[str, dict], None, None]:
        """
        Yield a continuous stream of (event_type, event_dict) tuples.
        Each call produces one impression and possibly a click and/or conversion.
        """
        impression = self.generate_impression()
        yield ("impression", impression.to_dict())

        click = self.maybe_generate_click(impression)
        if click:
            yield ("click", click.to_dict())

        conversion = self.maybe_generate_conversion(impression, click)
        if conversion:
            yield ("conversion", conversion.to_dict())


# ---------------------------------------------------------------------------
# CLI entrypoint
# ---------------------------------------------------------------------------

@click.command()
@click.option("--events-per-second", default=50, help="Target impressions per second")
@click.option("--duration", default=0, help="Duration in seconds (0 = infinite)")
@click.option("--dry-run", is_flag=True, help="Print events to stdout instead of publishing")
def main(events_per_second: int, duration: int, dry_run: bool):
    """Generate synthetic retail media events and publish to Pub/Sub."""
    generator = RetailMediaEventGenerator()

    interval = 1.0 / events_per_second
    start_time = time.time()
    counts = {"impression": 0, "click": 0, "conversion": 0}

    logger.info("starting_generation", eps=events_per_second, duration=duration or "infinite")

    try:
        while True:
            if duration and (time.time() - start_time) > duration:
                break

            for event_type, event_data in generator.stream_events():
                counts[event_type] += 1

                if dry_run:
                    print(f"[{event_type.upper()}] {event_data}")
                else:
                    # In production, this would call streaming.publisher.publish()
                    from streaming.publisher import publish_event
                    publish_event(event_type, event_data)

            time.sleep(interval)

            # Log progress every 1000 impressions
            if counts["impression"] % 1000 == 0 and counts["impression"] > 0:
                elapsed = time.time() - start_time
                logger.info(
                    "generation_progress",
                    elapsed_seconds=round(elapsed, 1),
                    **counts,
                    actual_eps=round(counts["impression"] / elapsed, 1),
                )

    except KeyboardInterrupt:
        logger.info("generation_stopped", **counts)


if __name__ == "__main__":
    main()
