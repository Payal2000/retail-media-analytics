"""
Unit tests for the retail media event generator and schemas.
Run with: pytest tests/ -v
"""

import json
import pytest
from datetime import datetime

from data_generator.schemas import (
    ImpressionEvent,
    ClickEvent,
    ConversionEvent,
    DeviceType,
    AdPlacement,
)
from data_generator.generate_events import RetailMediaEventGenerator


# ---------------------------------------------------------------------------
# Schema Tests
# ---------------------------------------------------------------------------

class TestImpressionEvent:
    def test_creates_with_defaults(self):
        event = ImpressionEvent()
        assert event.impression_id  # UUID should be auto-generated
        assert event.event_timestamp.endswith("Z")
        assert event.won_auction is True

    def test_serializes_to_json(self):
        event = ImpressionEvent(
            campaign_id="cmp_0001",
            advertiser_id="adv_0001",
            product_id="prd_0001",
            device_type="mobile",
        )
        data = json.loads(event.to_json())
        assert data["campaign_id"] == "cmp_0001"
        assert data["device_type"] == "mobile"

    def test_to_dict_returns_dict(self):
        event = ImpressionEvent(campaign_id="cmp_0001")
        d = event.to_dict()
        assert isinstance(d, dict)
        assert d["campaign_id"] == "cmp_0001"


class TestClickEvent:
    def test_references_impression(self):
        click = ClickEvent(
            impression_id="imp_abc123",
            campaign_id="cmp_0001",
            cost_usd=0.25,
        )
        assert click.impression_id == "imp_abc123"
        assert click.cost_usd == 0.25

    def test_click_id_is_unique(self):
        clicks = [ClickEvent() for _ in range(100)]
        ids = [c.click_id for c in clicks]
        assert len(set(ids)) == 100


class TestConversionEvent:
    def test_view_through_has_no_click(self):
        conv = ConversionEvent(
            click_id=None,
            impression_id="imp_abc",
            attribution_type="view_through",
        )
        assert conv.click_id is None
        assert conv.attribution_type == "view_through"

    def test_click_through_has_click(self):
        conv = ConversionEvent(
            click_id="clk_abc",
            impression_id="imp_abc",
            attribution_type="click_through",
        )
        assert conv.click_id == "clk_abc"


# ---------------------------------------------------------------------------
# Generator Tests
# ---------------------------------------------------------------------------

class TestRetailMediaEventGenerator:
    @pytest.fixture
    def generator(self):
        return RetailMediaEventGenerator(
            num_advertisers=5,
            num_campaigns=10,
            num_products=20,
            num_users=100,
        )

    def test_init_creates_reference_data(self, generator):
        assert len(generator.advertisers) == 5
        assert len(generator.campaigns) == 10
        assert len(generator.products) == 20
        assert len(generator.user_ids) == 100

    def test_generate_impression_returns_valid_event(self, generator):
        imp = generator.generate_impression()
        assert imp.impression_id
        assert imp.campaign_id.startswith("cmp_")
        assert imp.advertiser_id.startswith("adv_")
        assert imp.product_id.startswith("prd_")
        assert imp.user_id.startswith("usr_")
        assert imp.device_type in [d.value for d in DeviceType]
        assert imp.placement in [p.value for p in AdPlacement]
        assert imp.bid_amount_usd > 0

    def test_click_references_impression(self, generator):
        # Generate many impressions until we get a click
        click = None
        for _ in range(1000):
            imp = generator.generate_impression()
            click = generator.maybe_generate_click(imp)
            if click:
                break

        assert click is not None, "Expected at least one click in 1000 impressions"
        assert click.impression_id == imp.impression_id
        assert click.campaign_id == imp.campaign_id
        assert click.cost_usd > 0

    def test_conversion_references_impression(self, generator):
        # Generate events until we get a conversion
        conversion = None
        for _ in range(5000):
            imp = generator.generate_impression()
            click = generator.maybe_generate_click(imp)
            conversion = generator.maybe_generate_conversion(imp, click)
            if conversion:
                break

        assert conversion is not None, "Expected at least one conversion"
        assert conversion.impression_id
        assert conversion.revenue_usd > 0

    def test_stream_events_yields_correct_types(self, generator):
        events = list(generator.stream_events())
        # Should always have at least one impression
        assert len(events) >= 1
        assert events[0][0] == "impression"

        for event_type, event_data in events:
            assert event_type in ("impression", "click", "conversion")
            assert isinstance(event_data, dict)

    def test_funnel_rates_are_realistic(self, generator):
        """Verify that CTR and CVR are in expected ranges over many events."""
        impressions = 0
        clicks = 0
        conversions = 0

        for _ in range(10000):
            for event_type, _ in generator.stream_events():
                if event_type == "impression":
                    impressions += 1
                elif event_type == "click":
                    clicks += 1
                elif event_type == "conversion":
                    conversions += 1

        ctr = clicks / impressions
        cvr = conversions / max(clicks, 1)

        # CTR should be roughly 2-10% (with placement multipliers)
        assert 0.01 < ctr < 0.15, f"CTR {ctr:.3f} is outside expected range"

        # CVR should be roughly 5-20%
        if clicks > 0:
            assert 0.01 < cvr < 0.40, f"CVR {cvr:.3f} is outside expected range"
