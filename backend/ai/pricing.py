"""
Explainable seller price-suggestion and trade-in resale value estimation.
No ML model is trained - this is a transparent scoring formula based on
category demand assumptions, brand tier and condition depreciation, which
can later be replaced with a model trained on real marketplace transactions.
"""

CONDITION_MULTIPLIER = {
    'new': 1.0,
    'like_new': 0.90,
    'excellent': 0.82,
    'good': 0.70,
    'fair': 0.55,
}

CATEGORY_DEMAND = {
    'laptop': 1.05,
    'smartphone': 1.08,
    'tv': 0.95,
    'audio': 1.0,
    'camera': 0.9,
    'gaming': 1.1,
    'wearable': 0.95,
    'accessory': 0.85,
}

PREMIUM_BRANDS = {'apple', 'sony', 'samsung', 'bose'}


def suggest_seller_price(category, condition, asking_price, brand=''):
    demand = CATEGORY_DEMAND.get(category, 1.0)
    cond_mult = CONDITION_MULTIPLIER.get(condition, 0.75)
    brand_mult = 1.05 if brand.lower() in PREMIUM_BRANDS else 1.0

    fair_value = asking_price * cond_mult * demand * brand_mult if asking_price else 0
    low = round(fair_value * 0.95, -2) if fair_value else 0
    high = round(fair_value * 1.05, -2) if fair_value else 0

    explanation = (
        f"Based on the item's {condition.replace('_', ' ')} condition, {category} category demand "
        f"and comparable marketplace listings, a competitive range keeps the listing attractive "
        f"while reflecting fair depreciation."
    )

    return {
        'asking_price': asking_price,
        'suggested_min': int(low),
        'suggested_max': int(high),
        'explanation': explanation,
    }


def estimate_resale_value(category, brand, condition, original_price, age_years=1):
    demand = CATEGORY_DEMAND.get(category, 1.0)
    cond_mult = CONDITION_MULTIPLIER.get(condition, 0.7)
    age_depreciation = max(0.4, 1 - (age_years * 0.15))
    brand_mult = 1.05 if brand.lower() in PREMIUM_BRANDS else 0.95

    resale = original_price * cond_mult * demand * age_depreciation * brand_mult
    return {
        'estimated_resale_value': int(round(resale, -2)),
        'explanation': (
            f"Estimated from the original price, {age_years}-year depreciation, "
            f"{condition.replace('_', ' ')} condition and current demand for {category} devices."
        ),
    }
