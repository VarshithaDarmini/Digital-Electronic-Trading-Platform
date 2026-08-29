from django.db import models
from django.conf import settings


class Notification(models.Model):
    TYPE_CHOICES = [
        ('listing_published', 'Listing Published'),
        ('buyer_interest', 'Buyer Interest'),
        ('buyer_enquiry', 'Buyer Enquiry'),
        ('offer_received', 'Offer Received'),
        ('product_sold', 'Product Sold'),
        ('payment_confirmed', 'Payment Confirmed'),
        ('order_status', 'Order Status Changed'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='notifications', on_delete=models.CASCADE)
    type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    message = models.CharField(max_length=300)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username}: {self.message}"
