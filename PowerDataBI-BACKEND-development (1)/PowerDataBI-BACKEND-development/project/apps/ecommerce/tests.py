from datetime import datetime, timedelta

import pandas as pd
from django.test import SimpleTestCase

from .services import rfm_segments


class RFMClusteringComparisonTests(SimpleTestCase):
    @staticmethod
    def make_orders(customer_count=80, amount_multiplier=1):
        rows = []
        snapshot = datetime(2026, 6, 30)
        recency_by_group = [2, 30, 90, 180]
        frequency_by_group = [5, 4, 2, 1]
        spend_by_group = [120, 85, 45, 20]

        for customer_index in range(customer_count):
            group = min(customer_index // 20, 3)
            frequency = frequency_by_group[group] + (customer_index % 3)
            last_recency = recency_by_group[group] + (customer_index % 11)
            for order_index in range(frequency):
                days_ago = last_recency + (frequency - order_index - 1) * 25
                rows.append({
                    "customer_id": f"C{customer_index:04d}",
                    "order_id": f"O{customer_index:04d}-{order_index}",
                    "order_date": snapshot - timedelta(days=days_ago),
                    "total_amount": spend_by_group[group]
                    * (1 + (customer_index % 5) * 0.04)
                    * amount_multiplier,
                })
        return pd.DataFrame(rows)

    def test_compares_all_algorithms_across_k_values(self):
        result = rfm_segments(
            self.make_orders(),
            {"customer": "customer_id", "date": "order_date",
             "order": "order_id", "amount": "total_amount"},
        )
        candidates = result["meta"]["candidate_scores"]
        valid = [item for item in candidates if item["valid"]]

        self.assertEqual(
            {item["algorithm"] for item in candidates},
            {"KMeans", "Agglomerative", "Gaussian Mixture"},
        )
        self.assertEqual({item["k"] for item in candidates}, {2, 3, 4, 5})
        self.assertTrue(valid)
        self.assertIn(result["meta"]["selected_algorithm"],
                      {"KMeans", "Agglomerative", "Gaussian Mixture"})
        self.assertGreaterEqual(result["meta"]["min_cluster_size"], 2)
        self.assertAlmostEqual(
            result["meta"]["silhouette_score"],
            max(item["silhouette_score"] for item in valid),
            places=3,
        )

    def test_segment_metrics_are_based_on_customer_records(self):
        result = rfm_segments(
            self.make_orders(amount_multiplier=2),
            {"customer": "customer_id", "date": "order_date",
             "order": "order_id", "amount": "total_amount"},
        )
        self.assertEqual(result["meta"]["customers"], 80)
        self.assertGreater(result["meta"]["total_revenue"], 0)
        self.assertTrue(result["segments"])
        self.assertTrue(result["top_customers"])
        self.assertTrue(all(row["customers"] > 0 for row in result["segments"]))

    def test_rejects_too_few_customers_with_clear_message(self):
        small = self.make_orders(customer_count=8)
        with self.assertRaisesMessage(ValueError, "need at least 10"):
            rfm_segments(
                small,
                {"customer": "customer_id", "date": "order_date",
                 "order": "order_id", "amount": "total_amount"},
            )
