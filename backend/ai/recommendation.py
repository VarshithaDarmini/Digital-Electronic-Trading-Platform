"""
Explainable buyer-fit recommendation engine.

This is NOT a trained machine-learning model. It is a transparent, rule-based
scoring system over product specifications, price and the buyer's stated
budget / use-case / priorities. The structure is intentionally modular so a
real ML model or an LLM API could later be swapped in behind the same
`recommend_products()` function signature.
"""
import re

USE_CASE_TAGS = {
    'programming': ['programming', 'coding', 'developer', 'student'],
    'gaming': ['gaming', 'esports'],
    'editing': ['editing', 'creative', 'design', 'video'],
    'everyday': ['everyday', 'productivity', 'student', 'browsing'],
    'business': ['business', 'productivity', 'office'],
    'photography': ['photography', 'creative'],
}

PRIORITY_WEIGHTS_DEFAULT = {
    'performance': 0.25,
    'battery': 0.2,
    'portability': 0.2,
    'value': 0.2,
    'gaming': 0.15,
}


def _extract_ram_gb(text):
    if not text:
        return 0
    m = re.search(r'(\d+)\s*GB', text, re.IGNORECASE)
    return int(m.group(1)) if m else 0


def _extract_weight_kg(text):
    if not text:
        return None
    m = re.search(r'([\d.]+)\s*kg', text, re.IGNORECASE)
    return float(m.group(1)) if m else None


def _battery_score(text):
    if not text:
        return 0.5
    m = re.search(r'(\d+)', text)
    if not m:
        return 0.5
    hours = int(m.group(1))
    return min(hours / 20.0, 1.0)


def calculate_buyer_fit(product, budget_min, budget_max, use_case, priorities):
    """
    Returns dict: {score (0-100), verdict, reasons: [..]}
    score = budget compatibility + use-case compatibility + priority match + spec quality
    """
    reasons = []
    score = 0.0
    price = float(product.price)

    # --- Budget compatibility (30 pts) ---
    if budget_min <= price <= budget_max:
        score += 30
        reasons.append(f"Within your budget (₹{price:,.0f})")
    elif price < budget_min:
        score += 22
        reasons.append(f"Comfortably under budget (₹{price:,.0f})")
    else:
        over_pct = (price - budget_max) / budget_max if budget_max else 1
        score += max(0, 15 - over_pct * 30)
        reasons.append(f"Slightly above budget (₹{price:,.0f})")

    # --- Use-case compatibility (25 pts) ---
    tags = (product.tags or '').lower()
    use_words = USE_CASE_TAGS.get(use_case, [use_case]) if use_case else []
    matched = [w for w in use_words if w in tags]
    if matched:
        score += 25
        reasons.append(f"Well suited for {use_case}")
    else:
        score += 10

    # --- Priority match (30 pts split across chosen priorities) ---
    priorities = priorities or []
    per_priority = 30 / max(len(priorities), 1)
    ram_gb = _extract_ram_gb(product.ram)
    weight_kg = _extract_weight_kg(product.weight)

    for p in priorities:
        p = p.lower()
        if p == 'performance':
            if ram_gb >= 16 or 'i7' in (product.processor or '').lower() or 'm2' in (product.processor or '').lower() or 'm3' in (product.processor or '').lower():
                score += per_priority
                reasons.append("Strong performance specs")
            elif ram_gb >= 8:
                score += per_priority * 0.6
        elif p == 'battery':
            b = _battery_score(product.battery)
            score += per_priority * b
            if b >= 0.6:
                reasons.append("Strong battery life")
        elif p == 'portability':
            if weight_kg is not None and weight_kg <= 1.6:
                score += per_priority
                reasons.append("Lightweight and portable")
            elif weight_kg is not None and weight_kg <= 2.0:
                score += per_priority * 0.6
        elif p in ('value', 'price'):
            if product.discount_percent > 0 or price <= budget_max:
                score += per_priority
                reasons.append("Great value for the price")
        elif p == 'gaming':
            gpu = (product.gpu or '').lower()
            if any(g in gpu for g in ['rtx', 'gtx', 'radeon']):
                score += per_priority
                reasons.append("Dedicated GPU good for gaming")
        elif p == 'productivity':
            if ram_gb >= 8:
                score += per_priority

    # --- Spec quality / rating boost (15 pts) ---
    score += min(float(product.rating) / 5 * 15, 15)

    score = max(0, min(100, round(score)))

    if score >= 85:
        verdict = "Excellent match"
    elif score >= 70:
        verdict = "Good match"
    elif score >= 50:
        verdict = "Fair match"
    else:
        verdict = "Not a strong match"

    if not reasons:
        reasons.append("Meets general requirements")

    return {'score': score, 'verdict': verdict, 'reasons': reasons[:5]}


def recommend_products(products, budget_min, budget_max, use_case, priorities, limit=5):
    scored = []
    for p in products:
        result = calculate_buyer_fit(p, budget_min, budget_max, use_case, priorities)
        scored.append({'product': p, **result})
    scored.sort(key=lambda x: x['score'], reverse=True)
    return scored[:limit]
