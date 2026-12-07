from django.urls import path
from .views import CrowdMindAnalyzeView
from .campaign_views import CampaignCollectionView, CampaignSimulationView, CampaignDetailView, CampaignCompareView

urlpatterns = [
    path("analyze/", CrowdMindAnalyzeView.as_view(), name="crowdmind-analyze"),
    path("campaigns/", CampaignCollectionView.as_view(), name="campaign-list-create"),
    path("campaigns/compare/", CampaignCompareView.as_view(), name="campaign-compare"),
    path("campaigns/<int:campaign_id>/", CampaignDetailView.as_view(), name="campaign-detail"),
    path("campaigns/<int:campaign_id>/simulate/", CampaignSimulationView.as_view(), name="campaign-simulate"),
]
