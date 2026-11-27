import { BarChart3, TrendingUp, PieChart, Users, DollarSign, Activity, ShoppingCart, Package } from "lucide-react";

// Dashboards for "My Business" (Technology)
export const business1Dashboards = [
  {
    id: "sales-2025",
    businessId: "business-1",
    name: "2025 Sales Dashboard",
    description: "Track sales performance across all locations",
    chartCount: 4,
    lastUpdated: "2 hours ago",
    icon: BarChart3,
  },
  {
    id: "marketing-2025",
    businessId: "business-1",
    name: "Marketing Analytics",
    description: "Monitor campaign performance and ROI",
    chartCount: 6,
    lastUpdated: "1 day ago",
    icon: TrendingUp,
  },
  {
    id: "operations-2025",
    businessId: "business-1",
    name: "Operations Overview",
    description: "Track operational metrics and efficiency",
    chartCount: 5,
    lastUpdated: "3 hours ago",
    icon: PieChart,
  },
];

// Dashboards for "Acme Healthcare" (Healthcare)
export const business2Dashboards = [
  {
    id: "patient-care-2025",
    businessId: "business-2",
    name: "Patient Care Metrics",
    description: "Monitor patient satisfaction and care quality",
    chartCount: 7,
    lastUpdated: "1 hour ago",
    icon: Users,
  },
  {
    id: "revenue-cycle-2025",
    businessId: "business-2",
    name: "Revenue Cycle Management",
    description: "Track billing, collections, and revenue streams",
    chartCount: 5,
    lastUpdated: "4 hours ago",
    icon: DollarSign,
  },
  {
    id: "clinical-operations",
    businessId: "business-2",
    name: "Clinical Operations",
    description: "Monitor clinical workflows and resource utilization",
    chartCount: 8,
    lastUpdated: "2 hours ago",
    icon: Activity,
  },
  {
    id: "pharmacy-inventory",
    businessId: "business-2",
    name: "Pharmacy & Inventory",
    description: "Track medication stock levels and supply chain",
    chartCount: 4,
    lastUpdated: "6 hours ago",
    icon: Package,
  },
];

// Dashboards for "TechVision Analytics" (Finance)
export const business3Dashboards = [
  {
    id: "financial-performance",
    businessId: "business-3",
    name: "Financial Performance Dashboard",
    description: "Track revenue, expenses, and profitability metrics",
    chartCount: 6,
    lastUpdated: "30 minutes ago",
    icon: BarChart3,
  },
  {
    id: "investment-portfolio",
    businessId: "business-3",
    name: "Investment Portfolio Analysis",
    description: "Monitor investment performance and asset allocation",
    chartCount: 5,
    lastUpdated: "1 hour ago",
    icon: TrendingUp,
  },
];

// Helper function to get dashboards by business ID
export const getDashboardsByBusinessId = (businessId) => {
  if (businessId === "business-1") {
    return business1Dashboards;
  } else if (businessId === "business-2") {
    return business2Dashboards;
  } else if (businessId === "business-3") {
    return business3Dashboards;
  }
  return [];
};
