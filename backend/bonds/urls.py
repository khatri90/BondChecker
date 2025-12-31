from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BondViewSet, ResultViewSet, AuthViewSet

router = DefaultRouter()
router.register(r'bonds', BondViewSet, basename='bond')
router.register(r'results', ResultViewSet, basename='result')
router.register(r'auth', AuthViewSet, basename='auth')

urlpatterns = [
    path('', include(router.urls)),
]
