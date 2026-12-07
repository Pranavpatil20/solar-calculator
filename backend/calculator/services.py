"""
Kalpa Power Rooftop Solar Calculator formulas (extracted from
https://kalpapower.com/solar-calculator/ inline JS).

Numbers are formatted with Indian locale rounding (Math.round + en-IN).
Monthly consumption is accepted for API/UI parity but is not used in
Kalpa's calculation — only rooftop area and consumer type matter.
"""

from __future__ import annotations

from typing import Any


TARIFFS = {
    "Commercial": 18,
    "Industrial": 10,
}


def _round_indian(value: float) -> int:
    return int(round(value))


def format_indian_number(value: float) -> str:
    """Format like Intl.NumberFormat('en-IN').format(Math.round(n))."""
    return _to_en_in(_round_indian(value))


def _to_en_in(n: int) -> str:
    """Indian numbering: 12,34,560 style."""
    negative = n < 0
    n = abs(n)
    s = str(n)
    if len(s) <= 3:
        result = s
    else:
        last3 = s[-3:]
        rest = s[:-3]
        parts = []
        while rest:
            parts.append(rest[-2:])
            rest = rest[:-2]
        result = ",".join(reversed(parts)) + "," + last3
    return f"-{result}" if negative else result


def format_inr(value: float) -> str:
    return f"₹{format_indian_number(value)}"


def calculate_solar(
    rooftop_area_sqft: float,
    monthly_consumption_kwh: float | None = None,
    consumer_type: str = "Commercial",
) -> dict[str, Any]:
    """
    Exact Kalpa Power rooftop calculator logic.

    capacity    = area / 100
    annualGen   = capacity * 3.8 * 365
    monthlyGen  = annualGen / 12
    savings     = annualGen * tariff   (Commercial=18, Industrial=10)
    lifetime    = annualGen * 25
    co2         = (annualGen * 0.8 * 25) / 1000
    water       = annualGen * 1.85
    trees       = co2 / 0.525
    """
    if rooftop_area_sqft is None or rooftop_area_sqft <= 0:
        raise ValueError("Please enter a valid rooftop area")
    if rooftop_area_sqft > 100000:
        raise ValueError("Must be less than 1,00,000 sq. ft.")

    if monthly_consumption_kwh is not None and monthly_consumption_kwh <= 0:
        raise ValueError("Please enter a valid consumption value")

    if consumer_type not in TARIFFS:
        raise ValueError("consumer_type must be 'Commercial' or 'Industrial'")

    tariff = TARIFFS[consumer_type]

    capacity = rooftop_area_sqft / 100
    annual_gen = capacity * 3.8 * 365
    monthly_gen = annual_gen / 12
    savings = annual_gen * tariff
    lifetime = annual_gen * 25
    co2 = (annual_gen * 0.8 * 25) / 1000
    water = annual_gen * 1.85
    trees = co2 / 0.525

    return {
        "inputs": {
            "rooftop_area_sqft": rooftop_area_sqft,
            "monthly_consumption_kwh": monthly_consumption_kwh,
            "consumer_type": consumer_type,
            "tariff_inr_per_kwh": tariff,
        },
        "solar_system_analysis": {
            "solar_capacity_kw": _round_indian(capacity),
            "solar_capacity_display": f"{format_indian_number(capacity)} kW",
            "annual_generation_kwh": _round_indian(annual_gen),
            "annual_generation_display": f"{format_indian_number(annual_gen)} kWh",
            "monthly_generation_kwh": _round_indian(monthly_gen),
            "monthly_generation_display": f"{format_indian_number(monthly_gen)} kWh",
            "annual_savings_inr": _round_indian(savings),
            "annual_savings_display": format_inr(savings),
        },
        "environmental_impact_25_years": {
            "kwh_lifetime_production": _round_indian(lifetime),
            "kwh_lifetime_production_display": format_indian_number(lifetime),
            "tonnes_co2_avoided": _round_indian(co2),
            "tonnes_co2_avoided_display": format_indian_number(co2),
            "litres_water_saved": _round_indian(water),
            "litres_water_saved_display": format_indian_number(water),
            "trees_planted_equivalent": _round_indian(trees),
            "trees_planted_equivalent_display": format_indian_number(trees),
        },
        # Raw floats for debugging / exact match verification
        "raw": {
            "capacity": capacity,
            "annual_generation": annual_gen,
            "monthly_generation": monthly_gen,
            "savings": savings,
            "lifetime": lifetime,
            "co2": co2,
            "water": water,
            "trees": trees,
        },
    }
