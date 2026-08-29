from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Listing, Interest
from .serializers import ListingSerializer, InterestSerializer
from notifications.utils import create_notification
from ai.pricing import suggest_seller_price, estimate_resale_value


class ListingListCreateView(generics.ListCreateAPIView):
    serializer_class = ListingSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Listing.objects.filter(status='active').select_related('seller').prefetch_related('images')
        mine = self.request.query_params.get('mine')
        if mine and self.request.user.is_authenticated:
            qs = Listing.objects.filter(seller=self.request.user).select_related('seller').prefetch_related('images')
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category=category)
        return qs

    def perform_create(self, serializer):
        listing = serializer.save(seller=self.request.user)
        create_notification(self.request.user, 'listing_published',
                             f'Your listing "{listing.name}" has been published.')


class ListingDetailView(generics.RetrieveAPIView):
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer


class ListingInterestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            listing = Listing.objects.get(id=pk, status='active')
        except Listing.DoesNotExist:
            return Response({'error': 'Listing not found or no longer available.'},
                             status=status.HTTP_404_NOT_FOUND)

        if listing.seller_id == request.user.id:
            return Response({'error': "You can't express interest in your own listing."},
                             status=status.HTTP_400_BAD_REQUEST)

        interest, created = Interest.objects.get_or_create(
            listing=listing, buyer=request.user,
            defaults={'message': request.data.get('message', '')}
        )
        if not created:
            return Response({'message': 'You already expressed interest in this listing.'})

        create_notification(listing.seller, 'buyer_interest',
                             f'Someone is interested in your {listing.name}.')
        return Response(InterestSerializer(interest).data, status=status.HTTP_201_CREATED)


class SellerPriceSuggestionView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        result = suggest_seller_price(
            category=data.get('category', 'laptop'),
            condition=data.get('condition', 'good'),
            asking_price=float(data.get('price', 0) or 0),
            brand=data.get('brand', ''),
        )
        return Response(result)


class TradeInEstimateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        result = estimate_resale_value(
            category=data.get('category', 'laptop'),
            brand=data.get('brand', ''),
            condition=data.get('condition', 'good'),
            original_price=float(data.get('original_price', 0) or 0),
            age_years=float(data.get('age_years', 1) or 1),
        )
        return Response(result)
