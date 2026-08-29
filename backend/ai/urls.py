from django.urls import path
from .views import AIRecommendView, AICompareView, AIScoreView

urlpatterns = [
    path('recommend/', AIRecommendView.as_view(), name='ai-recommend'),
    path('compare/', AICompareView.as_view(), name='ai-compare'),
    path('score/', AIScoreView.as_view(), name='ai-score'),
]
