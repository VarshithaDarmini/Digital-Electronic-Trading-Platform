from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import WishlistItem
from .serializers import WishlistItemSerializer
from products.models import Product


class WishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = WishlistItem.objects.filter(user=request.user).select_related('product')
        return Response(WishlistItemSerializer(items, many=True).data)

    def post(self, request):
        product_id = request.data.get('product_id')
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'This product does not exist.'}, status=status.HTTP_404_NOT_FOUND)

        item, created = WishlistItem.objects.get_or_create(
            user=request.user, product=product, defaults={'price_when_added': product.price}
        )
        if not created:
            return Response({'message': 'Already in your wishlist.', 'item': WishlistItemSerializer(item).data})
        return Response(WishlistItemSerializer(item).data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        product_id = request.query_params.get('product_id') or request.data.get('product_id')
        deleted, _ = WishlistItem.objects.filter(product_id=product_id, user=request.user).delete()
        if not deleted:
            return Response({'error': 'Item not found in wishlist.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'message': 'Removed from wishlist.'})
