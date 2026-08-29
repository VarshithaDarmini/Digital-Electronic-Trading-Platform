"""
Explainable side-by-side product comparison scoring.
Given 2-4 products and a set of priorities, scores each product per-priority
and produces a natural-language verdict - no black-box model involved.
"""
import re


def _extract_ram_gb(text):
    if not text:
        return 0
    m = re.search(r'(\d+)\s*GB', text, re.IGNORECASE)
    return int(m.group(1)) if m else 0


def _extract_weight_kg(text):
    if not text:
        return 999
    m = re.search(r'([\d.]+)\s*kg', text, re.IGNORECASE)
    return float(m.group(1)) if m else 999


def _battery_hours(text):
    if not text:
        return 0
    m = re.search(r'(\d+)', text)
    return int(m.group(1)) if m else 0


def compare_products(products, priorities=None):
    priorities = priorities or ['performance', 'price', 'battery', 'portability']
    scores = {p.id: 0 for p in products}
    highlights = {p.id: [] for p in products}

    for priority in priorities:
        priority = priority.lower()
        if priority == 'performance':
            ranked = sorted(products, key=lambda p: _extract_ram_gb(p.ram), reverse=True)
        elif priority in ('price', 'value'):
            ranked = sorted(products, key=lambda p: float(p.price))
        elif priority == 'battery':
            ranked = sorted(products, key=lambda p: _battery_hours(p.battery), reverse=True)
        elif priority == 'portability':
            ranked = sorted(products, key=lambda p: _extract_weight_kg(p.weight))
        elif priority == 'gaming':
            ranked = sorted(products, key=lambda p: 1 if any(
                g in (p.gpu or '').lower() for g in ['rtx', 'gtx', 'radeon']) else 0, reverse=True)
        elif priority == 'productivity':
            ranked = sorted(products, key=lambda p: _extract_ram_gb(p.ram), reverse=True)
        else:
            ranked = list(products)

        n = len(ranked)
        for idx, p in enumerate(ranked):
            points = (n - idx)
            scores[p.id] += points
            if idx == 0 and n > 1:
                highlights[p.id].append(priority)

    winner = max(products, key=lambda p: scores[p.id])
    reasons = highlights[winner.id]

    if reasons:
        reason_text = ", ".join(reasons)
        verdict = (f"{winner.brand} {winner.name} wins because it provides the strongest "
                   f"combination of {reason_text} for your selected priorities.")
    else:
        verdict = (f"{winner.brand} {winner.name} offers the most balanced combination "
                   f"across your selected priorities.")

    return {
        'best_overall': f"{winner.brand} {winner.name}",
        'winner_id': winner.id,
        'verdict': verdict,
        'scores': {str(pid): s for pid, s in scores.items()},
    }
