from django.test import SimpleTestCase

from apps.crowdmind.campaign_simulation import _funnel


class CampaignFunnelSimulationTests(SimpleTestCase):
    def setUp(self):
        self.rates = {
            "cpm": 1000,
            "engagement_rate": 4,
            "ctr": 2,
            "landing_page_rate": 90,
            "add_to_cart_rate": 10,
            "checkout_rate": 50,
            "purchase_rate": 50,
        }

    def test_funnel_calculates_stages_from_budget_and_rates(self):
        result = _funnel(10000, 10000, 2000, self.rates)
        self.assertEqual(result["impressions"], 10000)
        self.assertEqual(result["engagements"], 400)
        self.assertEqual(result["link_clicks"], 200)
        self.assertEqual(result["landing_visits"], 180)
        self.assertEqual(result["add_to_carts"], 18)
        self.assertEqual(result["checkouts"], 9)
        self.assertEqual(result["purchases"], 5)
        self.assertEqual(result["revenue"], 10000)
        self.assertEqual(result["roas"], 1.0)

    def test_sensitivity_factor_changes_downstream_results(self):
        low = _funnel(10000, 10000, 2000, self.rates, 0.8)
        expected = _funnel(10000, 10000, 2000, self.rates, 1.0)
        high = _funnel(10000, 10000, 2000, self.rates, 1.2)
        self.assertLessEqual(low["purchases"], expected["purchases"])
        self.assertLessEqual(expected["purchases"], high["purchases"])

    def test_zero_purchase_rate_does_not_divide_by_zero(self):
        rates = dict(self.rates, purchase_rate=0)
        result = _funnel(5000, 5000, 1000, rates)
        self.assertEqual(result["purchases"], 0)
        self.assertEqual(result["cpa"], 0)
        self.assertEqual(result["roas"], 0)
