from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import Bond, WinningNumber
from .serializers import (
    BondSerializer, WinningNumberSerializer, 
    RegisterSerializer, LoginSerializer, UserSerializer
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
    
    @action(detail=False, methods=['get'])
    def check(self, request):
        numbers_param = request.query_params.get('numbers', '')
        if not numbers_param:
            return Response({"error": "No numbers provided"}, status=status.HTTP_400_BAD_REQUEST)
        
        bond_numbers = [n.strip() for n in numbers_param.split(',')]
        
        matches = WinningNumber.objects.filter(bond_number__in=bond_numbers)
        winning_map = {match.bond_number: match for match in matches}
        
        results = []
        for num in bond_numbers:
            if num in winning_map:
                match = winning_map[num]
                results.append({
                    "number": num,
                    "status": "win",
                    "amount": match.prize_amount,
                    "rank": match.get_prize_rank_display(),
                    "draw": f"Draw {match.draw.draw_number} ({match.draw.draw_date})"
                })
            else:
                results.append({
                    "number": num,
                    "status": "loss"
                })
                
        return Response(results)

    @action(detail=False, methods=['post'])
    def seed_mock_data(self, request):
        from .models import Draw
        from datetime import date
        
        if Draw.objects.exists():
            return Response({"message": "Data already seeded"})
            
        draw = Draw.objects.create(draw_number="#95", draw_date=date.today())
        
        WinningNumber.objects.create(draw=draw, bond_number="123456", prize_rank=1, prize_amount="1,000,000")
        WinningNumber.objects.create(draw=draw, bond_number="111111", prize_rank=2, prize_amount="500,000")
        
        return Response({"message": "Mock data seeded successfully!"})
