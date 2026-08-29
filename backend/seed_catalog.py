"""
Seeds the product catalog from ../catalog.yaml.
Run with: python manage.py shell < seed_catalog.py
or simply: python seed_catalog.py  (it bootstraps Django itself, see bottom).
"""
import os
import sys
import yaml

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from products.models import Product

CATALOG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catalog.yaml')


def run():
    with open(CATALOG_PATH, 'r') as f:
        data = yaml.safe_load(f)

    products = data.get('products', [])
    created, updated = 0, 0

    for p in products:
        obj, was_created = Product.objects.update_or_create(
            brand=p['brand'], name=p['name'],
            defaults={
                'category': p['category'],
                'condition': p.get('condition', 'new'),
                'price': p['price'],
                'original_price': p.get('original_price'),
                'image': p['image'],
                'description': p.get('description', ''),
                'rating': p.get('rating', 4.0),
                'review_count': p.get('review_count', 0),
                'stock': p.get('stock', 10),
                'warranty': p.get('warranty', '1 Year Manufacturer Warranty'),
                'processor': p.get('processor', ''),
                'ram': p.get('ram', ''),
                'storage': p.get('storage', ''),
                'display': p.get('display', ''),
                'gpu': p.get('gpu', ''),
                'battery': p.get('battery', ''),
                'weight': p.get('weight', ''),
                'operating_system': p.get('operating_system', ''),
                'tags': p.get('tags', ''),
                'is_featured': p.get('is_featured', False),
            }
        )
        if was_created:
            created += 1
        else:
            updated += 1

    print(f"Catalog seeded: {created} products created, {updated} updated. Total in DB: {Product.objects.count()}")


if __name__ == '__main__':
    run()
