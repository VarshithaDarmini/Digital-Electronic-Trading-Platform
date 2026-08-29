from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from products.models import Product
from products.serializers import ProductListSerializer
from .recommendation import recommend_products
from .comparison import compare_products
from .recommendation import calculate_buyer_fit


class AIRecommendView(APIView):
    """✨ Find My Device - AI Shopping Assistant"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        budget_min = float(data.get('budget_min', 0) or 0)
        budget_max = float(data.get('budget_max', 10000000) or 10000000)
        use_case = data.get('use_case', '')
        priorities = data.get('priorities', [])
        category = data.get('category', '')

        qs = Product.objects.all()
        if category:
            qs = qs.filter(category=category)

        results = recommend_products(list(qs), budget_min, budget_max, use_case, priorities, limit=6)

        payload = []
        for r in results:
            payload.append({
                'product': ProductListSerializer(r['product']).data,
                'match_percent': r['score'],
                'verdict': r['verdict'],
                'reasons': r['reasons'],
            })
        return Response({'matches': payload})


class AICompareView(APIView):
    """✨ AI Comparison Result for the Smart Comparison page"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        product_ids = request.data.get('product_ids', [])
        priorities = request.data.get('priorities', [])

        if len(product_ids) < 2:
            return Response({'error': 'Select at least 2 products to compare.'}, status=400)

        products = list(Product.objects.filter(id__in=product_ids))
        if len(products) < 2:
            return Response({'error': 'One or more products could not be found.'}, status=404)

        result = compare_products(products, priorities)
        return Response(result)


class AIScoreView(APIView):
    """Generic buyer-fit score for a single product (used on product detail page)."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        try:
            product = Product.objects.get(id=data.get('product_id'))
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=404)

        budget_min = float(data.get('budget_min', 0) or 0)
        budget_max = float(data.get('budget_max', float(product.price) * 1.2) or float(product.price) * 1.2)
        use_case = data.get('use_case', '')
        priorities = data.get('priorities', ['performance', 'value', 'battery', 'portability'])

        result = calculate_buyer_fit(product, budget_min, budget_max, use_case, priorities)

        # small understandable indicators for the product page (0-100 each)
        indicators = {
            'performance': min(100, int(('i7' in (product.processor or '').lower()
                                          or 'm2' in (product.processor or '').lower()
                                          or 'm3' in (product.processor or '').lower()) * 40 + 50)),
            'value': min(100, 50 + product.discount_percent * 2),
            'battery': min(100, int((int(''.join(filter(str.isdigit, product.battery)) or 0) if product.battery else 0) * 5)),
            'portability': 80 if 'kg' in (product.weight or '') and float(
                (product.weight or '0kg').lower().replace('kg', '').strip() or 0) <= 1.6 else 55,
        }

        return Response({**result, 'indicators': indicators})
