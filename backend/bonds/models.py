from django.db import models
from django.contrib.auth.models import User

class Draw(models.Model):
    draw_number = models.CharField(max_length=20, unique=True)
    draw_date = models.DateField()
    upload_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Draw {self.draw_number} - {self.draw_date}"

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
