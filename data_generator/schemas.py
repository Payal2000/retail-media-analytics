"""
Pydantic-style schema definitions for retail media events.
Defines the shape of impressions, clicks, and conversions flowing through the pipeline.
"""

from dataclasses import dataclass, field, asdict
from datetime import datetime
from enum import Enum
from typing import Optional
import uuid
import json


class DeviceType(str, Enum):
    DESKTOP = "desktop"
    MOBILE = "mobile"
    TABLET = "tablet"
    CTV = "ctv"  # Connected TV — common in retail media


class AdPlacement(str, Enum):
    SEARCH_TOP = "search_top"
    SEARCH_SIDEBAR = "search_sidebar"
    PRODUCT_PAGE = "product_page"
    HOMEPAGE_BANNER = "homepage_banner"
    CATEGORY_PAGE = "category_page"
    CART_PAGE = "cart_page"


class BidStrategy(str, Enum):
    CPC = "cpc"       # Cost per click
    CPM = "cpm"       # Cost per mille (1000 impressions)
    CPA = "cpa"       # Cost per acquisition


@dataclass
class ImpressionEvent:
    """An ad impression served to a user on the retail platform."""
    impression_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    event_timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    campaign_id: str = ""
    advertiser_id: str = ""
    product_id: str = ""
    user_id: str = ""
    session_id: str = ""
    device_type: str = ""
    placement: str = ""
    bid_amount_usd: float = 0.0
    won_auction: bool = True
    page_url: str = ""
    geo_region: str = ""

    def to_json(self) -> str:
        return json.dumps(asdict(self))

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class ClickEvent:
    """A user click on a served ad impression."""
    click_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    impression_id: str = ""  # FK to the impression that was clicked
    event_timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    campaign_id: str = ""
    user_id: str = ""
    session_id: str = ""
    device_type: str = ""
    landing_page_url: str = ""
    cost_usd: float = 0.0  # Actual CPC charged

    def to_json(self) -> str:
        return json.dumps(asdict(self))

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class ConversionEvent:
    """A purchase conversion attributed to an ad interaction."""
    conversion_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    click_id: Optional[str] = None  # Nullable — could be view-through
    impression_id: str = ""
    event_timestamp: str = field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    campaign_id: str = ""
    user_id: str = ""
    product_id: str = ""
    order_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    quantity: int = 1
    revenue_usd: float = 0.0
    attribution_type: str = "click_through"  # click_through | view_through
    attribution_window_hours: int = 24

    def to_json(self) -> str:
        return json.dumps(asdict(self))

    def to_dict(self) -> dict:
        return asdict(self)


# BigQuery table schemas for raw landing tables
BQ_SCHEMA_IMPRESSIONS = [
    {"name": "impression_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "event_timestamp", "type": "TIMESTAMP", "mode": "REQUIRED"},
    {"name": "campaign_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "advertiser_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "product_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "user_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "session_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "device_type", "type": "STRING", "mode": "NULLABLE"},
    {"name": "placement", "type": "STRING", "mode": "NULLABLE"},
    {"name": "bid_amount_usd", "type": "FLOAT64", "mode": "NULLABLE"},
    {"name": "won_auction", "type": "BOOL", "mode": "NULLABLE"},
    {"name": "page_url", "type": "STRING", "mode": "NULLABLE"},
    {"name": "geo_region", "type": "STRING", "mode": "NULLABLE"},
    {"name": "_loaded_at", "type": "TIMESTAMP", "mode": "REQUIRED"},
]

BQ_SCHEMA_CLICKS = [
    {"name": "click_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "impression_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "event_timestamp", "type": "TIMESTAMP", "mode": "REQUIRED"},
    {"name": "campaign_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "user_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "session_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "device_type", "type": "STRING", "mode": "NULLABLE"},
    {"name": "landing_page_url", "type": "STRING", "mode": "NULLABLE"},
    {"name": "cost_usd", "type": "FLOAT64", "mode": "NULLABLE"},
    {"name": "_loaded_at", "type": "TIMESTAMP", "mode": "REQUIRED"},
]

BQ_SCHEMA_CONVERSIONS = [
    {"name": "conversion_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "click_id", "type": "STRING", "mode": "NULLABLE"},
    {"name": "impression_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "event_timestamp", "type": "TIMESTAMP", "mode": "REQUIRED"},
    {"name": "campaign_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "user_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "product_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "order_id", "type": "STRING", "mode": "REQUIRED"},
    {"name": "quantity", "type": "INT64", "mode": "NULLABLE"},
    {"name": "revenue_usd", "type": "FLOAT64", "mode": "NULLABLE"},
    {"name": "attribution_type", "type": "STRING", "mode": "NULLABLE"},
    {"name": "attribution_window_hours", "type": "INT64", "mode": "NULLABLE"},
    {"name": "_loaded_at", "type": "TIMESTAMP", "mode": "REQUIRED"},
]
