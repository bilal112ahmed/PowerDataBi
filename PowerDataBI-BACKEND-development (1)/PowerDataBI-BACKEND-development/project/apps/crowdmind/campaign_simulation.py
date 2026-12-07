"""Dataset-grounded campaign funnel simulation. Funnel rates remain explicit assumptions."""
import numpy as np
from apps.ecommerce.loader import load_dataframe
from .services import prepare_dataframe, detect_columns, build_transactions

CHANNEL_BENCHMARKS = {
    "Meta Ads": {"cpm": 850, "engagement_rate": 3.2, "ctr": 1.6},
    "TikTok Ads": {"cpm": 650, "engagement_rate": 5.0, "ctr": 1.4},
    "Google Ads": {"cpm": 1200, "engagement_rate": 2.0, "ctr": 3.5},
    "YouTube Ads": {"cpm": 700, "engagement_rate": 4.0, "ctr": 0.8},
    "LinkedIn Ads": {"cpm": 2200, "engagement_rate": 2.5, "ctr": 0.9},
    "Pinterest Ads": {"cpm": 600, "engagement_rate": 3.0, "ctr": 1.2},
    "Snapchat Ads": {"cpm": 500, "engagement_rate": 4.2, "ctr": 1.1},
    "Other": {"cpm": 900, "engagement_rate": 3.0, "ctr": 1.5},
}

def _num(value, default, minimum=0, maximum=1000000000):
    try:
        n = float(value)
    except (TypeError, ValueError):
        n = float(default)
    if not np.isfinite(n):
        n = float(default)
    return min(maximum, max(minimum, n))

def get_dataset_baseline(business_id, dataset_id, column_overrides=None):
    frame = prepare_dataframe(load_dataframe(int(business_id), int(dataset_id)))
    columns = detect_columns(frame, column_overrides or {})
    tx = build_transactions(frame, columns)
    customers = int(tx["_customer"].nunique())
    orders = int(tx["_order"].nunique())
    revenue = float(tx["_amount"].sum())
    first, last = tx["_date"].min(), tx["_date"].max()
    days = max(1, (last - first).days + 1)
    counts = tx.groupby("_customer")["_order"].nunique()
    return {
        "dataset_id": int(dataset_id), "transactions": int(len(tx)), "orders": orders,
        "customers": customers, "historical_revenue": round(revenue, 2),
        "average_order_value": round(revenue / max(orders, 1), 2),
        "average_orders_per_day": round(orders / days, 3),
        "repeat_customer_pct": round(float((counts > 1).mean() * 100), 2) if customers else 0,
        "date_start": first.strftime("%Y-%m-%d"), "date_end": last.strftime("%Y-%m-%d"),
        "observed_days": days,
        "currency_note": "Amounts use the currency and scale recorded in the selected dataset.",
    }

def _funnel(budget, audience, aov, rates, factor=1.0):
    impressions = int(round(budget / max(rates["cpm"], 1) * 1000))
    reach = min(audience, int(round(impressions / 2))) if audience else int(round(impressions / 2))
    engagements = int(round(impressions * min(100, rates["engagement_rate"] * factor) / 100))
    clicks = int(round(impressions * min(100, rates["ctr"] * factor) / 100))
    visits = int(round(clicks * min(100, rates["landing_page_rate"] * factor) / 100))
    carts = int(round(visits * min(100, rates["add_to_cart_rate"] * factor) / 100))
    checkouts = int(round(carts * min(100, rates["checkout_rate"] * factor) / 100))
    purchases = int(round(checkouts * min(100, rates["purchase_rate"] * factor) / 100))
    revenue = purchases * aov
    return {
        "audience": audience, "reach": reach, "impressions": impressions,
        "engagements": engagements, "engagement_rate_pct": round(engagements / impressions * 100, 2) if impressions else 0,
        "link_clicks": clicks, "ctr_pct": round(clicks / impressions * 100, 2) if impressions else 0,
        "landing_visits": visits, "add_to_carts": carts, "checkouts": checkouts,
        "purchases": purchases, "conversion_rate_pct": round(purchases / visits * 100, 2) if visits else 0,
        "average_order_value": round(aov, 2), "revenue": round(revenue, 2),
        "ad_spend": round(budget, 2), "cpa": round(budget / purchases, 2) if purchases else 0,
        "roas": round(revenue / budget, 3) if budget else 0,
        "roi_pct": round((revenue - budget) / budget * 100, 2) if budget else 0,
    }

def run_campaign_simulation(business_id, campaign):
    cfg = campaign.configuration or {}
    baseline = get_dataset_baseline(business_id, campaign.dataset_id, cfg.get("columns") or {})
    budget = _num(campaign.budget, 0, 1, 1000000000)
    audience = int(campaign.audience_size or baseline["customers"])
    audience = max(1, min(audience, 1000000000))
    defaults = CHANNEL_BENCHMARKS.get(campaign.channel, CHANNEL_BENCHMARKS["Other"])
    profile = str(cfg.get("assumption_profile", "expected")).lower()
    if profile not in {"conservative", "expected", "optimistic"}:
        profile = "expected"
    # Planning presets are transparent scenario assumptions, not claimed historical
    # conversion measurements. Explicit advanced values override these defaults.
    profile_cost_factor = {"conservative": 1.15, "expected": 1.0, "optimistic": 0.90}[profile]
    profile_rate_factor = {"conservative": 0.85, "expected": 1.0, "optimistic": 1.15}[profile]
    rates = {
        "cpm": _num(cfg.get("cpm"), defaults["cpm"] * profile_cost_factor, 1, 1000000),
        "engagement_rate": _num(cfg.get("engagement_rate"), defaults["engagement_rate"] * profile_rate_factor, 0, 100),
        "ctr": _num(cfg.get("ctr"), defaults["ctr"] * profile_rate_factor, 0, 100),
        "landing_page_rate": _num(cfg.get("landing_page_rate"), 90 * profile_rate_factor, 0, 100),
        "add_to_cart_rate": _num(cfg.get("add_to_cart_rate"), 8 * profile_rate_factor, 0, 100),
        "checkout_rate": _num(cfg.get("checkout_rate"), 45 * profile_rate_factor, 0, 100),
        "purchase_rate": _num(cfg.get("purchase_rate"), 55 * profile_rate_factor, 0, 100),
    }
    scenarios = {
        "low": _funnel(budget, audience, baseline["average_order_value"], rates, .8),
        "expected": _funnel(budget, audience, baseline["average_order_value"], rates, 1),
        "high": _funnel(budget, audience, baseline["average_order_value"], rates, 1.2),
    }
    evidence = "High" if baseline["customers"] >= 500 and baseline["observed_days"] >= 90 else ("Medium" if baseline["customers"] >= 100 and baseline["observed_days"] >= 30 else "Limited")
    exp = scenarios["expected"]
    return {
        "campaign": {"id": campaign.id, "name": campaign.name, "objective": campaign.objective,
                     "channel": campaign.channel, "budget": round(budget, 2),
                     "duration_days": campaign.duration_days, "audience_size": audience},
        "historical_baseline": baseline, "scenarios": scenarios, "assumptions": rates,
        "assumption_profile": profile,
        "evidence_level": evidence,
        "funnel": [{"stage": label, "value": value} for label, value in [
            ("Potential audience", audience), ("Reach", exp["reach"]), ("Impressions", exp["impressions"]),
            ("Engagements", exp["engagements"]), ("Link clicks", exp["link_clicks"]),
            ("Landing visits", exp["landing_visits"]), ("Add to carts", exp["add_to_carts"]),
            ("Checkouts", exp["checkouts"]), ("Purchases", exp["purchases"])]],
        "methodology": "AOV, customer count, repeat-customer share and observed dates come from the selected dataset. CPM and funnel rates use channel benchmarks and the selected planning profile unless advanced custom values are supplied. These are planning assumptions, not measured historical conversion rates. Low/high scenarios vary funnel rates by 20%; these are sensitivity ranges, not calibrated confidence intervals.",
    }
