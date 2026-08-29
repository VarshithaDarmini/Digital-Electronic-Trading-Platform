"""
Explainable review summarization.
Extracts common positive/negative themes from review text using simple
keyword frequency analysis - not a trained summarization model. Structured
so an LLM-based summarizer could be swapped in later.
"""
from collections import Counter
import re

POSITIVE_THEMES = {
    'performance': ['fast', 'performance', 'speed', 'smooth', 'powerful'],
    'battery life': ['battery', 'backup'],
    'keyboard': ['keyboard', 'typing'],
    'display': ['display', 'screen', 'bright', 'resolution'],
    'build quality': ['build', 'sturdy', 'premium', 'quality'],
    'value for money': ['value', 'worth', 'price', 'affordable'],
    'camera': ['camera', 'photo', 'photos'],
    'design': ['design', 'sleek', 'look'],
}

NEGATIVE_THEMES = {
    'speakers': ['speaker', 'speakers', 'audio quality'],
    'heating': ['heat', 'hot', 'overheat', 'warm'],
    'battery life': ['battery drains', 'poor battery', 'battery issue'],
    'price': ['expensive', 'overpriced', 'costly'],
    'software': ['bloatware', 'software issue', 'lag', 'buggy'],
}


def summarize_reviews(reviews):
    if not reviews:
        return {'summary': 'No reviews yet for this product.', 'positive': [], 'negative': []}

    all_text = " ".join([f"{r.title} {r.comment}" for r in reviews]).lower()

    pos_hits = []
    for theme, keywords in POSITIVE_THEMES.items():
        if any(k in all_text for k in keywords):
            pos_hits.append(theme)

    neg_hits = []
    for theme, keywords in NEGATIVE_THEMES.items():
        if any(k in all_text for k in keywords):
            neg_hits.append(theme)

    avg_rating = sum(r.rating for r in reviews) / len(reviews)

    if pos_hits:
        pos_text = "Most buyers liked the " + ", ".join(pos_hits[:3]) + "."
    else:
        pos_text = "Buyers had a generally positive experience." if avg_rating >= 4 else "Feedback is mixed."

    neg_text = ""
    if neg_hits:
        neg_text = "Common criticism: " + ", ".join(neg_hits[:2]) + " could be better."

    summary = pos_text + (" " + neg_text if neg_text else "")

    return {'summary': summary, 'positive': pos_hits, 'negative': neg_hits, 'review_count': len(reviews),
            'average_rating': round(avg_rating, 1)}
