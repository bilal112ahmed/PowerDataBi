import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        ("business", "0007_rename_logo_url_business_logo"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.CreateModel(
            name="Campaign",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=180)),
                ("objective", models.CharField(choices=[("sales", "Sales"), ("leads", "Lead generation"), ("traffic", "Website traffic"), ("awareness", "Brand awareness")], default="sales", max_length=20)),
                ("channel", models.CharField(max_length=80)),
                ("dataset_id", models.PositiveIntegerField()),
                ("budget", models.DecimalField(decimal_places=2, max_digits=14)),
                ("duration_days", models.PositiveIntegerField(default=30)),
                ("audience_size", models.PositiveIntegerField(default=0)),
                ("configuration", models.JSONField(blank=True, default=dict)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("business", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="marketing_campaigns", to="business.business")),
                ("created_by", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="created_marketing_campaigns", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-updated_at"], "indexes": [models.Index(fields=["business", "-created_at"], name="cm_campaign_biz_created_idx")]},
        ),
        migrations.CreateModel(
            name="CampaignSimulationRun",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("inputs", models.JSONField(default=dict)),
                ("results", models.JSONField(default=dict)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("campaign", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="simulation_runs", to="crowdmind.campaign")),
            ],
            options={"ordering": ["-created_at"], "indexes": [models.Index(fields=["campaign", "-created_at"], name="cm_run_campaign_created_idx")]},
        ),
    ]
