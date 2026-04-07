from __future__ import annotations

import csv
import io
import random
from datetime import datetime, timedelta

from app.models.schemas import DatasetRequest


CATEGORIES = ["Beverages", "Snacks", "Dairy", "Frozen", "Produce"]
PROMOTIONS = ["none", "weekend-promo", "bundle", "loyalty"]
CHANNELS = ["store", "online"]
REGIONS = ["north", "south", "east", "west"]
EVENTS = ["Normal Day", "Holiday Weekend", "Regional Festival", "Sports Event"]


def generate_dataset(payload: DatasetRequest) -> dict:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "date",
            "sku",
            "productName",
            "category",
            "unitsSold",
            "unitPrice",
            "stock",
            "competitorPrice",
            "promotion",
            "channel",
            "eventName",
            "region",
            "revenue",
        ]
    )

    for index in range(payload.row_count):
        current_date = datetime.utcnow() - timedelta(days=random.randint(1, 180))
        category = random.choice(CATEGORIES)
        unit_price = round(random.uniform(4.5, 35.0), 2)
        units_sold = random.randint(3, 40)
        stock = random.randint(5, 150)
        competitor_price = round(unit_price * random.uniform(0.9, 1.08), 2)
        revenue = round(unit_price * units_sold, 2)
        writer.writerow(
            [
                current_date.date().isoformat(),
                f"SKU-{1000 + index}",
                f"{payload.dataset_name} Item {index + 1}",
                category,
                units_sold,
                unit_price,
                stock,
                competitor_price,
                random.choice(PROMOTIONS),
                random.choice(CHANNELS),
                random.choice(EVENTS),
                random.choice(REGIONS),
                revenue,
            ]
        )

    return {
        "csv": output.getvalue(),
        "rowCount": payload.row_count,
        "summary": {
            "organizationId": payload.organization_id,
            "datasetName": payload.dataset_name,
        },
    }
