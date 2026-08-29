from rest_framework import serializers
from .models import Product, ProductImage


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image']


class ProductListSerializer(serializers.ModelSerializer):
    discount_percent = serializers.ReadOnlyField()
    in_stock = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = ['id', 'brand', 'name', 'category', 'condition', 'price', 'original_price',
                  'image', 'rating', 'review_count', 'stock', 'in_stock', 'discount_percent',
                  'is_featured']


class ProductDetailSerializer(serializers.ModelSerializer):
    gallery = ProductImageSerializer(many=True, read_only=True)
    discount_percent = serializers.ReadOnlyField()
    in_stock = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = '__all__'
        extra_fields = ['discount_percent', 'in_stock', 'gallery']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['discount_percent'] = instance.discount_percent
        data['in_stock'] = instance.in_stock
        data['gallery'] = ProductImageSerializer(instance.gallery.all(), many=True).data
        return data
