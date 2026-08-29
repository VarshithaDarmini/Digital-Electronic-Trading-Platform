from rest_framework import serializers
from .models import WishlistItem
from products.serializers import ProductListSerializer


class WishlistItemSerializer(serializers.ModelSerializer):
    product_detail = ProductListSerializer(source='product', read_only=True)
    price_drop = serializers.SerializerMethodField()

    class Meta:
        model = WishlistItem
        fields = ['id', 'product', 'product_detail', 'price_when_added', 'price_drop', 'added_at']

    def get_price_drop(self, obj):
        drop = float(obj.price_when_added) - float(obj.product.price)
        return round(drop, 2) if drop > 0 else 0
