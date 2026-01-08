from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import Bond, Draw, WinningNumber, SearchHistory

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']
    
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()

    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Incorrect Credentials")

class BondSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bond
        fields = ['id', 'number', 'denomination', 'added_on']
    
    def create(self, validated_data):
        # Assign current user
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

class WinningNumberSerializer(serializers.ModelSerializer):
    draw_date = serializers.DateField(source='draw.date', read_only=True)
    draw_number = serializers.CharField(source='draw.number', read_only=True)

    class Meta:
        model = WinningNumber
        fields = ['bond_number', 'prize_rank', 'prize_amount', 'draw_date', 'draw_number']


class SearchHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SearchHistory
        fields = ['id', 'searched_numbers', 'total_checked', 'wins_found', 'results_data', 'searched_at']
        read_only_fields = ['id', 'searched_at']
