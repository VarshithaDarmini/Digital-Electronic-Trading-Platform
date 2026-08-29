from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import CartItem
from .serializers import CartItemSerializer
from products.models import Product


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = CartItem.objects.filter(user=request.user).select_related('product')
        serializer = CartItemSerializer(items, many=True)
        subtotal = sum(float(i.product.price) * i.quantity for i in items)
        return Response({'items': serializer.data, 'subtotal': subtotal, 'count': items.count()})

    def post(self, request):
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'This product does not exist.'}, status=status.HTTP_404_NOT_FOUND)

        if not product.in_stock:
            return Response({'error': 'This product is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)

        item, created = CartItem.objects.get_or_create(user=request.user, product=product,
                                                         defaults={'quantity': quantity})
        if not created:
            item.quantity += quantity
            item.save()
        return Response(CartItemSerializer(item).data, status=status.HTTP_201_CREATED)

    def patch(self, request):
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity')
        try:
            item = CartItem.objects.get(id=item_id, user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
        if quantity is not None:
            quantity = int(quantity)
            if quantity <= 0:
                item.delete()
                return Response({'message': 'Item removed from cart.'})
            item.quantity = quantity
            item.save()
        return Response(CartItemSerializer(item).data)

    def delete(self, request):
        item_id = request.query_params.get('item_id') or request.data.get('item_id')
        deleted, _ = CartItem.objects.filter(id=item_id, user=request.user).delete()
        if not deleted:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'message': 'Item removed from cart.'})
