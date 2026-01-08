from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import Bond, WinningNumber, SearchHistory
from .serializers import (
    BondSerializer, WinningNumberSerializer,
    RegisterSerializer, LoginSerializer, UserSerializer,
    SearchHistorySerializer
)

class AuthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def register(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                "user": UserSerializer(user).data,
                "token": token.key
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def login(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                "user": UserSerializer(user).data,
                "token": token.key
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class BondViewSet(viewsets.ModelViewSet):
    """
    CRUD for User's Saved Bonds
    """
    serializer_class = BondSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Bond.objects.filter(user=self.request.user)

class ResultViewSet(viewsets.ViewSet):
    """
    Check Bonds Logic
    """
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['get'])
    def check(self, request):
        numbers_param = request.query_params.get('numbers', '')
        if not numbers_param:
            return Response({"error": "No numbers provided"}, status=status.HTTP_400_BAD_REQUEST)

        bond_numbers = [n.strip() for n in numbers_param.split(',') if n.strip()]

        matches = WinningNumber.objects.filter(bond_number__in=bond_numbers)
        winning_map = {match.bond_number: match for match in matches}

        results = []
        wins_count = 0
        for num in bond_numbers:
            if num in winning_map:
                match = winning_map[num]
                wins_count += 1
                results.append({
                    "number": num,
                    "status": "win",
                    "amount": match.prize_amount,
                    "rank": match.get_prize_rank_display(),
                    "draw": f"Draw {match.draw.number} ({match.draw.date})",
                    "draw_month": match.draw.month_year,
                    "city": match.draw.city,
                    "denomination": match.draw.denomination,
                })
            else:
                results.append({
                    "number": num,
                    "status": "loss"
                })

        # Save search history for authenticated users
        if request.user.is_authenticated:
            SearchHistory.objects.create(
                user=request.user,
                searched_numbers=numbers_param,
                total_checked=len(bond_numbers),
                wins_found=wins_count,
                results_data=results
            )

        return Response(results)

    @action(detail=False, methods=['post'])
    def seed_mock_data(self, request):
        from .models import Draw
        from datetime import date
        
        if Draw.objects.exists():
            return Response({"message": "Data already seeded"})
            
        draw = Draw.objects.create(number="#95", date=date.today())
        
        WinningNumber.objects.create(draw=draw, bond_number="123456", prize_rank=1, prize_amount="1,000,000")
        WinningNumber.objects.create(draw=draw, bond_number="111111", prize_rank=2, prize_amount="500,000")
        
        return Response({"message": "Mock data seeded successfully!"})


class SearchHistoryViewSet(viewsets.ModelViewSet):
    """
    CRUD for User's Search History
    """
    serializer_class = SearchHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SearchHistory.objects.filter(user=self.request.user)

    @action(detail=False, methods=['delete'])
    def clear(self, request):
        """Clear all search history for the current user"""
        deleted_count, _ = SearchHistory.objects.filter(user=request.user).delete()
        return Response({"message": f"Deleted {deleted_count} history entries"})
