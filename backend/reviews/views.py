from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Review
from .serializers import ReviewSerializer
from orders.models import OrderItem
from ai.review_summary import summarize_reviews


class ReviewSummaryView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        product_id = request.query_params.get('product')
        reviews = Review.objects.filter(product_id=product_id) if product_id else Review.objects.none()
        return Response(summarize_reviews(list(reviews)))


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Review.objects.all().select_related('user')
        product_id = self.request.query_params.get('product')
        if product_id:
            qs = qs.filter(product_id=product_id)
        return qs

    def create(self, request, *args, **kwargs):
        product_id = request.data.get('product')
        if Review.objects.filter(product_id=product_id, user=request.user).exists():
            return Response({'error': 'You have already reviewed this product.'},
                             status=status.HTTP_400_BAD_REQUEST)
        verified = OrderItem.objects.filter(order__user=request.user, product_id=product_id,
                                             order__status__in=['confirmed', 'preparing', 'shipped', 'delivered']
                                             ).exists()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save(user=request.user, verified_purchase=verified)

        product = review.product
        agg = product.reviews.all()
        product.review_count = agg.count()
        product.rating = round(sum(r.rating for r in agg) / agg.count(), 1)
        product.save()

        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
