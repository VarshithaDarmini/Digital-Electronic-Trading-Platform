from django.urls import path
from .views import OrderListView, CheckoutView, PaymentCreateView, PaymentVerifyView

urlpatterns = [
    path('orders/', OrderListView.as_view(), name='orders'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('payment/create/', PaymentCreateView.as_view(), name='payment-create'),
    path('payment/verify/', PaymentVerifyView.as_view(), name='payment-verify'),
]
