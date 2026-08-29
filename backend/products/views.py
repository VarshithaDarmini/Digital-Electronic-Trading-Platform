from rest_framework import generics
from django.db.models import Q
from .models import Product
from .serializers import ProductListSerializer, ProductDetailSerializer


class ProductListView(generics.ListAPIView):
    serializer_class = ProductListSerializer

    def get_queryset(self):
        qs = Product.objects.all()
        params = self.request.query_params

        search = params.get('search')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(brand__icontains=search) |
                            Q(category__icontains=search) | Q(tags__icontains=search))

        category = params.get('category')
        if category:
            qs = qs.filter(category=category)

        brand = params.get('brand')
        if brand:
            qs = qs.filter(brand__iexact=brand)

        condition = params.get('condition')
        if condition:
            qs = qs.filter(condition=condition)

        min_price = params.get('min_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)
        max_price = params.get('max_price')
        if max_price:
            qs = qs.filter(price__lte=max_price)

        min_rating = params.get('min_rating')
        if min_rating:
            qs = qs.filter(rating__gte=min_rating)

        featured = params.get('featured')
        if featured:
            qs = qs.filter(is_featured=True)

        sort = params.get('sort')
        if sort == 'price_asc':
            qs = qs.order_by('price')
        elif sort == 'price_desc':
            qs = qs.order_by('-price')
        elif sort == 'rating':
            qs = qs.order_by('-rating')
        elif sort == 'popularity':
            qs = qs.order_by('-review_count')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')

        return qs


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductDetailSerializer
