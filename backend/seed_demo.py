"""
Creates a demo account (demo / demo1234) plus a couple of sample seller
listings, reviews and notifications so the app feels alive out of the box.
Run with: python seed_demo.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from django.contrib.auth import get_user_model
from rest_framework.authtoken.models import Token
from products.models import Product
from sellers.models import Listing, ListingImage
from reviews.models import Review
from notifications.models import Notification

User = get_user_model()


def run():
    user, created = User.objects.get_or_create(
        username='demo',
        defaults={'email': 'demo@techtrade.example', 'first_name': 'Demo', 'last_name': 'User'}
    )
    if created:
        user.set_password('demo1234')
        user.save()
        print("Created demo account: demo / demo1234")
    else:
        # Make sure the password is always demo1234 even on re-seed
        user.set_password('demo1234')
        user.save()
        print("Demo account already existed - password reset to demo1234")

    Token.objects.get_or_create(user=user)

    # A second user so buyer-interest / notification flows have someone to interact with
    seller2, _ = User.objects.get_or_create(
        username='seller_raj',
        defaults={'email': 'raj@techtrade.example', 'first_name': 'Raj', 'last_name': 'Kumar'}
    )
    seller2.set_password('demo1234')
    seller2.save()

    # Sample seller listing from the demo user
    if not Listing.objects.filter(seller=user).exists():
        listing = Listing.objects.create(
            seller=user,
            name='Dell G15',
            brand='Dell',
            category='laptop',
            condition='like_new',
            price=60000,
            configuration='Ryzen 7, 16GB RAM, 512GB SSD, RTX 3050',
            description='Used for 8 months, excellent condition, original box and charger included.',
        )
        ListingImage.objects.create(listing=listing, image='https://source.unsplash.com/800x600/?dell,gaming,laptop')
        print("Created sample listing: Dell G15")

    # Sample listing from the second seller so demo user can express interest
    if not Listing.objects.filter(seller=seller2).exists():
        listing2 = Listing.objects.create(
            seller=seller2,
            name='iPhone 13',
            brand='Apple',
            category='smartphone',
            condition='good',
            price=42000,
            configuration='128GB, Blue',
            description='Minor scratches on the back, screen is flawless. Battery health 89%.',
        )
        ListingImage.objects.create(listing=listing2, image='https://source.unsplash.com/800x600/?iphone,used')
        print("Created sample listing: iPhone 13 (seller_raj)")

    # A few sample reviews so the AI review summary has something to summarize
    sample_products = Product.objects.filter(category='laptop')[:2]
    review_texts = [
        (5, "Great performance", "Fast performance and the keyboard feels great for long typing sessions. Battery life easily gets me through a workday."),
        (4, "Good value", "Solid build quality and good value for money. Only complaint is the speakers could be better."),
        (5, "Love the display", "The display is bright and battery backup is excellent. Highly recommend for programming."),
    ]
    for product in sample_products:
        for i, (rating, title, comment) in enumerate(review_texts):
            reviewer, _ = User.objects.get_or_create(
                username=f"reviewer_{product.id}_{i}",
                defaults={'email': f'reviewer{product.id}{i}@techtrade.example'}
            )
            reviewer.set_password('demo1234')
            reviewer.save()
            Review.objects.get_or_create(
                product=product, user=reviewer,
                defaults={'rating': rating, 'title': title, 'comment': comment, 'verified_purchase': True}
            )
        agg = product.reviews.all()
        if agg.exists():
            product.review_count = agg.count()
            product.rating = round(sum(r.rating for r in agg) / agg.count(), 1)
            product.save()

    # Welcome notification
    Notification.objects.get_or_create(
        user=user, type='listing_published',
        message='Welcome to TechTrade! Explore AI-powered shopping with "Find My Device".'
    )

    print("Demo data seeding complete.")


if __name__ == '__main__':
    run()
