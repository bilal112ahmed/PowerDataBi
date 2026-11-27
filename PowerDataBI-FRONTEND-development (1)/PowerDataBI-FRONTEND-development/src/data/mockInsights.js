/**
 * Mock insights data for AI-Driven Insights feature
 * Simulates automatically generated business insights
 */

export const mockInsights = [
  // Trend Insights
  {
    id: "insight-trend-1",
    type: "trend",
    severity: "positive",
    title: "Revenue Growth Accelerating",
    description: "Revenue has grown 23% month-over-month, showing consistent upward momentum. This represents the strongest growth rate in the past 6 months.",
    details: {
      metric: "Revenue",
      change: "+23%",
      period: "Month-over-Month",
      trend: "upward",
      confidence: 0.92,
      dataPoints: [
        { month: "Jan", value: 365000 },
        { month: "Feb", value: 398000 },
        { month: "Mar", value: 450000 },
      ],
    },
    relatedCharts: ["chart-revenue-trend", "chart-monthly-comparison"],
    timestamp: new Date().toISOString(),
    actions: [
      { label: "View Details", action: "expand" },
      { label: "Show on Dashboard", action: "highlight" },
      { label: "Export", action: "export" },
    ],
  },
  {
    id: "insight-trend-2",
    type: "trend",
    severity: "info",
    title: "Seasonal Pattern Detected",
    description: "Sales data shows a recurring seasonal pattern with peaks in Q1 and Q4. Historical data suggests a 15-20% increase during these periods.",
    details: {
      metric: "Sales",
      pattern: "Seasonal",
      peakPeriods: ["Q1", "Q4"],
      expectedIncrease: "15-20%",
      confidence: 0.85,
    },
    relatedCharts: ["chart-sales-trend"],
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    actions: [
      { label: "View Pattern", action: "expand" },
      { label: "Forecast Next Period", action: "forecast" },
    ],
  },

  // Anomaly Insights
  {
    id: "insight-anomaly-1",
    type: "anomaly",
    severity: "warning",
    title: "Unusual Spike on March 15",
    description: "Revenue spiked 45% above the 30-day average on March 15. Investigation recommended to understand the cause.",
    details: {
      metric: "Revenue",
      date: "2025-03-15",
      value: 87500,
      average: 60000,
      deviation: "+45%",
      confidence: 0.88,
      possibleCauses: [
        "Large enterprise deal closed",
        "Promotional campaign success",
        "Data entry error",
      ],
    },
    relatedCharts: ["chart-revenue-trend"],
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    actions: [
      { label: "Investigate", action: "expand" },
      { label: "Mark as Resolved", action: "resolve" },
    ],
  },
  {
    id: "insight-anomaly-2",
    type: "anomaly",
    severity: "critical",
    title: "Sales Declined 12% in Region B",
    description: "Region B experienced an unexpected 12% decline in sales last week, breaking a 3-month growth streak. Immediate attention required.",
    details: {
      metric: "Sales",
      region: "Region B",
      change: "-12%",
      period: "Last Week",
      previousTrend: "Growing (+8% avg)",
      confidence: 0.94,
    },
    relatedCharts: ["chart-regional-sales"],
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    actions: [
      { label: "View Region Details", action: "drilldown" },
      { label: "Alert Team", action: "alert" },
    ],
  },

  // Comparison Insights
  {
    id: "insight-comparison-1",
    type: "comparison",
    severity: "positive",
    title: "North America Outperforming",
    description: "North America region is outperforming other regions by 35%, driven by strong performance in the Technology sector.",
    details: {
      metric: "Revenue",
      topPerformer: "North America",
      performance: "+35%",
      driver: "Technology Sector",
      comparison: {
        "North America": 450000,
        "Europe": 335000,
        "Asia": 280000,
      },
      confidence: 0.91,
    },
    relatedCharts: ["chart-regional-comparison"],
    timestamp: new Date(Date.now() - 5400000).toISOString(),
    actions: [
      { label: "Compare Regions", action: "compare" },
      { label: "Replicate Strategy", action: "strategy" },
    ],
  },
  {
    id: "insight-comparison-2",
    type: "comparison",
    severity: "info",
    title: "Product A Leading Sales",
    description: "Product A accounts for 42% of total revenue, significantly ahead of Product B (28%) and Product C (18%).",
    details: {
      metric: "Revenue Share",
      topProduct: "Product A",
      share: "42%",
      breakdown: {
        "Product A": 42,
        "Product B": 28,
        "Product C": 18,
        "Others": 12,
      },
      confidence: 0.96,
    },
    relatedCharts: ["chart-product-breakdown"],
    timestamp: new Date(Date.now() - 10800000).toISOString(),
    actions: [
      { label: "View Product Details", action: "drilldown" },
      { label: "Optimize Portfolio", action: "optimize" },
    ],
  },

  // Predictive Insights
  {
    id: "insight-prediction-1",
    type: "prediction",
    severity: "positive",
    title: "Q2 Revenue Forecast: $1.5M",
    description: "Based on current trends, Q2 revenue is projected to reach $1.5M, representing a 18% increase over Q1.",
    details: {
      metric: "Revenue",
      forecast: 1500000,
      period: "Q2 2025",
      currentValue: 1270000,
      expectedGrowth: "+18%",
      confidence: 0.87,
      factors: [
        "Consistent month-over-month growth",
        "Seasonal uptick expected",
        "New product launch planned",
      ],
    },
    relatedCharts: ["chart-revenue-forecast"],
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    actions: [
      { label: "View Forecast", action: "expand" },
      { label: "Adjust Targets", action: "adjust" },
    ],
  },
  {
    id: "insight-prediction-2",
    type: "prediction",
    severity: "warning",
    title: "Inventory Turnover Slowing",
    description: "Inventory turnover rate is projected to decrease by 8% next month if current trends continue. Consider promotional activities.",
    details: {
      metric: "Inventory Turnover",
      forecast: -8,
      period: "Next Month",
      currentRate: 4.2,
      projectedRate: 3.9,
      confidence: 0.79,
      recommendations: [
        "Launch promotional campaign",
        "Adjust pricing strategy",
        "Review stock levels",
      ],
    },
    relatedCharts: ["chart-inventory"],
    timestamp: new Date(Date.now() - 18000000).toISOString(),
    actions: [
      { label: "View Recommendations", action: "expand" },
      { label: "Create Action Plan", action: "plan" },
    ],
  },
];

/**
 * Get insights filtered by type
 * @param {string} type - Insight type (trend, anomaly, comparison, prediction)
 * @returns {Array} Filtered insights
 */
export function getInsightsByType(type) {
  return mockInsights.filter((insight) => insight.type === type);
}

/**
 * Get insights filtered by severity
 * @param {string} severity - Severity level (positive, info, warning, critical)
 * @returns {Array} Filtered insights
 */
export function getInsightsBySeverity(severity) {
  return mockInsights.filter((insight) => insight.severity === severity);
}

/**
 * Get insights related to specific charts
 * @param {string} chartId - Chart ID
 * @returns {Array} Related insights
 */
export function getInsightsByChart(chartId) {
  return mockInsights.filter((insight) =>
    insight.relatedCharts.includes(chartId)
  );
}

/**
 * Get top N insights by timestamp (most recent)
 * @param {number} count - Number of insights to return
 * @returns {Array} Most recent insights
 */
export function getRecentInsights(count = 5) {
  return [...mockInsights]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, count);
}
