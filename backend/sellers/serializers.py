from rest_framework import serializers
from .models import Listing, ListingImage, Interest


class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ['id', 'image']


class ListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    seller_name = serializers.CharField(source='seller.username', read_only=True)
    interest_count = serializers.SerializerMethodField()
    image_urls = serializers.ListField(child=serializers.URLField(), write_only=True, required=False)

    class Meta:
        model = Listing
        fields = ['id', 'seller', 'seller_name', 'name', 'brand', 'category', 'condition', 'price',
                  'configuration', 'description', 'status', 'created_at', 'images', 'interest_count',
                  'image_urls']
        read_only_fields = ['seller', 'status']

    def get_interest_count(self, obj):
        return obj.interests.count()

    def create(self, validated_data):
        image_urls = validated_data.pop('image_urls', [])
        listing = Listing.objects.create(**validated_data)
        for url in image_urls:
            ListingImage.objects.create(listing=listing, image=url)
        if not image_urls:
            # fall back to a generic category image so the card never looks broken
            ListingImage.objects.create(
                listing=listing,
                image=f"https://source.unsplash.com/600x450/?{listing.category},electronics"
            )
        return listing


class InterestSerializer(serializers.ModelSerializer):
    buyer_name = serializers.CharField(source='buyer.username', read_only=True)

    class Meta:
        model = Interest
        fields = ['id', 'listing', 'buyer', 'buyer_name', 'message', 'created_at']
        read_only_fields = ['buyer']
