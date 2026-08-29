from django.urls import path
from .views import (ListingListCreateView, ListingDetailView, ListingInterestView,
                     SellerPriceSuggestionView, TradeInEstimateView)

urlpatterns = [
    path('listings/', ListingListCreateView.as_view(), name='listings'),
    path('listings/<int:pk>/', ListingDetailView.as_view(), name='listing-detail'),
    path('listings/<int:pk>/interest/', ListingInterestView.as_view(), name='listing-interest'),
    path('price-suggestion/', SellerPriceSuggestionView.as_view(), name='price-suggestion'),
    path('trade-in/estimate/', TradeInEstimateView.as_view(), name='trade-in-estimate'),
]
