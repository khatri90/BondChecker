from django.db import models
from django.contrib.auth.models import User

class Draw(models.Model):
    number = models.CharField(max_length=20, unique=True) # e.g. "100-49"
    date = models.DateField()
    denomination = models.CharField(max_length=20, default='100')
    city = models.CharField(max_length=100, blank=True, default='')
    draw_month = models.CharField(max_length=20, blank=True, default='')  # e.g. "November 2025"
    upload_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Draw {self.number} ({self.denomination}) - {self.date}"

    @property
    def month_year(self):
        """Returns formatted month and year from draw date"""
        if self.draw_month:
            return self.draw_month
        return self.date.strftime('%B %Y') if self.date else ''

class WinningNumber(models.Model):
    PRIZE_CHOICES = [
        (1, 'First Prize'),
        (2, 'Second Prize'),
        (3, 'Third Prize'),
    ]
    draw = models.ForeignKey(Draw, on_delete=models.CASCADE, related_name='winning_numbers')
    bond_number = models.CharField(max_length=20, db_index=True)
    prize_rank = models.IntegerField(choices=PRIZE_CHOICES)
    prize_amount = models.CharField(max_length=50)

    class Meta:
        unique_together = ('draw', 'bond_number')

    def __str__(self):
        return f"{self.bond_number} ({self.get_prize_rank_display()})"

class Bond(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bonds', null=True, blank=True)
    number = models.CharField(max_length=20)
    denomination = models.CharField(max_length=20, default='100')
    added_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Bond {self.number}"


class SearchHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='search_history')
    searched_numbers = models.TextField()  # Comma-separated bond numbers
    total_checked = models.IntegerField(default=0)
    wins_found = models.IntegerField(default=0)
    results_data = models.JSONField(default=list)  # Store full results
    searched_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-searched_at']
        verbose_name_plural = 'Search histories'

    def __str__(self):
        return f"Search by {self.user.username} on {self.searched_at.strftime('%Y-%m-%d')}"
