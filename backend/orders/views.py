from decimal import Decimal
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings as django_settings
from django.db import transaction
from .models import Order, OrderItem, Payment
from .serializers import OrderSerializer
from cart.models import CartItem
from products.models import Product
from notifications.utils import create_notification


class OrderListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).prefetch_related('items', 'payment')
        return Response(OrderSerializer(orders, many=True).data)


class CheckoutView(APIView):
    """
    Creates an order from the user's cart and a pending payment record.
    This does NOT charge money yet - it prepares the order so the frontend
    can proceed to the payment step (PaymentCreateView / PaymentVerifyView).
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        data = request.data
        required = ['full_name', 'phone', 'address', 'city', 'state', 'pincode']
        for field in required:
            if not data.get(field):
                return Response({'error': f'{field.replace("_", " ").title()} is required.'},
                                 status=status.HTTP_400_BAD_REQUEST)

        cart_items = CartItem.objects.filter(user=request.user).select_related('product')
        if not cart_items.exists():
            return Response({'error': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        for ci in cart_items:
            if not ci.product.in_stock:
                return Response({'error': f'{ci.product.name} is now out of stock.'},
                                 status=status.HTTP_400_BAD_REQUEST)

        subtotal = sum(ci.product.price * ci.quantity for ci in cart_items)
        delivery_fee = Decimal('0') if subtotal >= 2000 else Decimal('99')
        discount = Decimal('0')
        total = subtotal + delivery_fee - discount

        with transaction.atomic():
            order = Order.objects.create(
                user=request.user,
                full_name=data['full_name'], phone=data['phone'], address=data['address'],
                city=data['city'], state=data['state'], pincode=data['pincode'],
                country=data.get('country', 'India'),
                subtotal=subtotal, delivery_fee=delivery_fee, discount=discount, total=total,
                status='placed',
            )
            for ci in cart_items:
                OrderItem.objects.create(
                    order=order, product=ci.product, product_name=str(ci.product),
                    product_image=ci.product.image, price=ci.product.price, quantity=ci.quantity,
                )
            Payment.objects.create(
                order=order, method=data.get('payment_method', 'card'), amount=total,
                status='pending', is_test_payment=not django_settings.PAYMENTS_LIVE,
            )

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class PaymentCreateView(APIView):
    """Initiates the payment step. In live mode this would create a Razorpay order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('order_id')
        try:
            order = Order.objects.get(order_id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if django_settings.PAYMENTS_LIVE:
            try:
                import razorpay
                client = razorpay.Client(auth=(django_settings.RAZORPAY_KEY_ID, django_settings.RAZORPAY_KEY_SECRET))
                rp_order = client.order.create({
                    'amount': int(order.total * 100), 'currency': 'INR', 'receipt': order.order_id,
                })
                order.payment.razorpay_order_id = rp_order['id']
                order.payment.save()
                return Response({
                    'mode': 'live', 'key_id': django_settings.RAZORPAY_KEY_ID,
                    'razorpay_order_id': rp_order['id'], 'amount': order.total, 'order_id': order.order_id,
                })
            except Exception:
                return Response({'error': 'Payment gateway is currently unavailable. Please try again shortly.'},
                                 status=status.HTTP_503_SERVICE_UNAVAILABLE)

        # Development / sandbox fallback - clearly labeled as a TEST payment.
        return Response({
            'mode': 'test',
            'message': 'Razorpay live credentials are not configured. Using TEST PAYMENT mode - no real money is charged.',
            'order_id': order.order_id, 'amount': order.total,
        })


class PaymentVerifyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('order_id')
        try:
            order = Order.objects.get(order_id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        payment = order.payment

        if django_settings.PAYMENTS_LIVE and request.data.get('razorpay_payment_id'):
            try:
                import razorpay
                client = razorpay.Client(auth=(django_settings.RAZORPAY_KEY_ID, django_settings.RAZORPAY_KEY_SECRET))
                params = {
                    'razorpay_order_id': request.data.get('razorpay_order_id'),
                    'razorpay_payment_id': request.data.get('razorpay_payment_id'),
                    'razorpay_signature': request.data.get('razorpay_signature'),
                }
                client.utility.verify_payment_signature(params)
                payment.razorpay_payment_id = params['razorpay_payment_id']
                payment.razorpay_signature = params['razorpay_signature']
                payment.status = 'success'
                payment.save()
            except Exception:
                payment.status = 'failed'
                payment.save()
                return Response({'error': 'Payment verification failed.'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            # TEST PAYMENT MODE - simulated success, clearly recorded as such.
            payment.status = 'success'
            payment.is_test_payment = True
            payment.razorpay_payment_id = f"TEST_PAY_{order.order_id}"
            payment.save()

        order.status = 'confirmed'
        order.save()

        # Reduce stock and clear the cart of purchased items
        for item in order.items.all():
            if item.product:
                item.product.stock = max(0, item.product.stock - item.quantity)
                item.product.save()
            CartItem.objects.filter(user=request.user, product=item.product).delete()

        create_notification(request.user, 'order_status',
                             f"Payment confirmed for order {order.order_id}.")

        return Response(OrderSerializer(order).data)
