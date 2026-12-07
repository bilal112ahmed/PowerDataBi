from django.conf import settings
from django.db import models


class Campaign(models.Model):
    OBJECTIVE_CHOICES = [
        ("sales", "Sales"),
        ("leads", "Lead generation"),
        ("traffic", "Website traffic"),
        ("awareness", "Brand awareness"),
    ]
    business = models.ForeignKey("business.Business", on_delete=models.CASCADE, related_name="marketing_campaigns")
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="created_marketing_campaigns")
    name = models.CharField(max_length=180)
    objective = models.CharField(max_length=20, choices=OBJECTIVE_CHOICES, default="sales")
    channel = models.CharField(max_length=80)
    dataset_id = models.PositiveIntegerField()
    budget = models.DecimalField(max_digits=14, decimal_places=2)
    duration_days = models.PositiveIntegerField(default=30)
    audience_size = models.PositiveIntegerField(default=0)
    configuration = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        indexes = [models.Index(fields=["business", "-created_at"], name="cm_campaign_biz_created_idx")]

    def __str__(self):
        return self.name


class CampaignSimulationRun(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name="simulation_runs")
    inputs = models.JSONField(default=dict)
    results = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["campaign", "-created_at"], name="cm_run_campaign_created_idx")]
