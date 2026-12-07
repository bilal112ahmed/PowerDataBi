import logging
from decimal import Decimal, InvalidOperation
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.business.permissions import IsBusinessMember
from .models import Campaign, CampaignSimulationRun
from .campaign_simulation import run_campaign_simulation

logger = logging.getLogger(__name__)

def serialize_campaign(campaign, include_latest=True):
    latest = campaign.simulation_runs.first()
    result = {
        "id": campaign.id, "name": campaign.name, "objective": campaign.objective,
        "channel": campaign.channel, "dataset_id": campaign.dataset_id,
        "budget": float(campaign.budget), "duration_days": campaign.duration_days,
        "audience_size": campaign.audience_size, "configuration": campaign.configuration,
        "created_at": campaign.created_at.isoformat(), "updated_at": campaign.updated_at.isoformat(),
        "latest_run_id": latest.id if latest else None,
    }
    if include_latest and latest:
        result["latest_result"] = latest.results
    return result

class CampaignCollectionView(APIView):
    permission_classes = [IsAuthenticated, IsBusinessMember]

    def get(self, request, business_id):
        items = Campaign.objects.filter(business_id=business_id).prefetch_related("simulation_runs")
        return Response({"success": True, "data": [serialize_campaign(item) for item in items]})

    def post(self, request, business_id):
        data = request.data
        missing = [key for key in ("name", "dataset_id", "channel", "budget") if data.get(key) in (None, "")]
        if missing:
            return Response({"success": False, "message": "Required fields: " + ", ".join(missing)}, status=400)
        try:
            budget = Decimal(str(data["budget"]))
            dataset_id = int(data["dataset_id"])
            duration = int(data.get("duration_days", 30))
            audience = int(data.get("audience_size", 0) or 0)
        except (InvalidOperation, TypeError, ValueError):
            return Response({"success": False, "message": "Budget, dataset and duration must be valid numbers."}, status=400)
        if not budget.is_finite() or budget <= 0 or budget > Decimal("1000000000"):
            return Response({"success": False, "message": "Budget must be positive and no more than 1,000,000,000."}, status=400)
        if dataset_id <= 0 or not 1 <= duration <= 365 or audience < 0:
            return Response({"success": False, "message": "Dataset, duration or audience size is outside the allowed range."}, status=400)
        objective = str(data.get("objective", "sales")).lower()
        if objective not in {"sales", "leads", "traffic", "awareness"}:
            return Response({"success": False, "message": "Choose a valid campaign objective."}, status=400)
        config = data.get("configuration") or {}
        if not isinstance(config, dict):
            return Response({"success": False, "message": "configuration must be an object."}, status=400)
        campaign = Campaign.objects.create(
            business_id=business_id, created_by=request.user,
            name=str(data["name"]).strip()[:180], objective=objective,
            channel=str(data["channel"]).strip()[:80], dataset_id=dataset_id,
            budget=budget, duration_days=duration, audience_size=audience,
            configuration=config,
        )
        return Response({"success": True, "data": serialize_campaign(campaign, False)}, status=status.HTTP_201_CREATED)

class CampaignSimulationView(APIView):
    permission_classes = [IsAuthenticated, IsBusinessMember]

    def post(self, request, business_id, campaign_id):
        campaign = get_object_or_404(Campaign, id=campaign_id, business_id=business_id)
        try:
            result = run_campaign_simulation(business_id, campaign)
            run = CampaignSimulationRun.objects.create(
                campaign=campaign,
                inputs={"dataset_id": campaign.dataset_id, "budget": float(campaign.budget),
                        "duration_days": campaign.duration_days, "audience_size": campaign.audience_size,
                        "configuration": campaign.configuration},
                results=result,
            )
            return Response({"success": True, "data": {"run_id": run.id, "result": result}})
        except (ValueError, LookupError, FileNotFoundError, TypeError) as exc:
            return Response({"success": False, "message": str(exc)}, status=400)
        except Exception:
            logger.exception("[CROWDMIND CAMPAIGN] Simulation failed")
            return Response({"success": False, "message": "Campaign simulation failed. Check backend logs."}, status=500)

class CampaignDetailView(APIView):
    permission_classes = [IsAuthenticated, IsBusinessMember]

    def get(self, request, business_id, campaign_id):
        campaign = get_object_or_404(Campaign.objects.prefetch_related("simulation_runs"), id=campaign_id, business_id=business_id)
        data = serialize_campaign(campaign, False)
        data["runs"] = [{"id": run.id, "created_at": run.created_at.isoformat(), "results": run.results} for run in campaign.simulation_runs.all()]
        return Response({"success": True, "data": data})

    def delete(self, request, business_id, campaign_id):
        campaign = get_object_or_404(Campaign, id=campaign_id, business_id=business_id)
        campaign.delete()
        return Response({"success": True, "message": "Campaign and simulation history deleted."})

class CampaignCompareView(APIView):
    permission_classes = [IsAuthenticated, IsBusinessMember]

    def post(self, request, business_id):
        ids = request.data.get("campaign_ids") or []
        if not isinstance(ids, list) or not 2 <= len(ids) <= 3:
            return Response({"success": False, "message": "Select two or three campaigns to compare."}, status=400)
        if len(set(ids)) != len(ids):
            return Response({"success": False, "message": "Duplicate campaign IDs are not allowed."}, status=400)
        campaigns = Campaign.objects.filter(business_id=business_id, id__in=ids)
        if campaigns.count() != len(ids):
            return Response({"success": False, "message": "One or more campaigns were not found for this business."}, status=404)
        rows = []
        for campaign in campaigns:
            latest = campaign.simulation_runs.first()
            if not latest:
                return Response({"success": False, "message": "Run a simulation for every selected campaign before comparing."}, status=400)
            expected = latest.results.get("scenarios", {}).get("expected", {})
            rows.append({
                "id": campaign.id, "name": campaign.name, "channel": campaign.channel,
                "budget": float(campaign.budget), "reach": expected.get("reach", 0),
                "engagements": expected.get("engagements", 0), "link_clicks": expected.get("link_clicks", 0),
                "purchases": expected.get("purchases", 0), "revenue": expected.get("revenue", 0),
                "cpa": expected.get("cpa", 0), "roas": expected.get("roas", 0),
                "roi_pct": expected.get("roi_pct", 0), "run_id": latest.id,
            })
        return Response({"success": True, "data": rows})
