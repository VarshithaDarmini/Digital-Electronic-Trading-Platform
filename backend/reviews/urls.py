from django.urls import path
from .views import ReviewListCreateView, ReviewSummaryView

urlpatterns = [
    path('', ReviewListCreateView.as_view(), name='reviews'),
    path('summary/', ReviewSummaryView.as_view(), name='review-summary'),
]
