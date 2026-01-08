from django.contrib import admin
from .models import Bond, Draw, WinningNumber, SearchHistory


@admin.register(Draw)
class DrawAdmin(admin.ModelAdmin):
    list_display = ('number', 'date', 'denomination')
    list_filter = ('denomination',)
    search_fields = ('number',)


@admin.register(WinningNumber)
class WinningNumberAdmin(admin.ModelAdmin):
    list_display = ('bond_number', 'draw', 'prize_rank', 'prize_amount')
    list_filter = ('prize_rank', 'draw__denomination')
    search_fields = ('bond_number',)


@admin.register(Bond)
class BondAdmin(admin.ModelAdmin):
    list_display = ('number', 'denomination', 'user', 'added_on')
    list_filter = ('denomination',)
    search_fields = ('number',)


@admin.register(SearchHistory)
class SearchHistoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'total_checked', 'wins_found', 'searched_at')
    list_filter = ('user', 'searched_at')
    search_fields = ('user__username', 'searched_numbers')
    readonly_fields = ('searched_at',)
