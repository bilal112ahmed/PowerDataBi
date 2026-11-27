// Mock datasets for each business
export const business1Datasets = [
  {
    id: "ds-1",
    businessId: "business-1",
    name: "Q4 2024 Sales Data",
    description: "Raw sales transactions from all retail locations for Q4",
    fileName: "sales_q4_2024.csv",
    uploadedBy: "Samroze Ali",
    uploadedAt: "Nov 20, 2025 10:30 AM",
    status: "processed",
    is_processed: true,
    rowCount: 15420,
    size: "2.4 MB",
    columns: ["id", "date", "product", "category", "amount", "region"],
    data: [
      { id: 1, date: "2024-10-01", product: "Laptop Pro", category: "Electronics", amount: 1299.99, region: "North" },
      { id: 2, date: "2024-10-01", product: "Wireless Mouse", category: "Accessories", amount: 29.99, region: "North" },
      { id: 3, date: "2024-10-02", product: "Monitor 4K", category: "Electronics", amount: 499.99, region: "West" },
      { id: 4, date: "2024-10-02", product: "Keyboard Mechanical", category: "Accessories", amount: 89.99, region: "West" },
      { id: 5, date: "2024-10-03", product: "Laptop Air", category: "Electronics", amount: 999.99, region: "South" },
    ]
  },
  {
    id: "ds-2",
    businessId: "business-1",
    name: "Customer Demographics",
    description: "Customer profiles and segmentation data",
    fileName: "customers_v2.xlsx",
    uploadedBy: "Sarah Smith",
    uploadedAt: "Nov 18, 2025 02:15 PM",
    status: "processed",
    is_processed: true,
    rowCount: 5200,
    size: "1.1 MB",
    columns: ["id", "name", "age", "segment", "ltv", "last_purchase"],
    data: [
      { id: 1, name: "John Doe", age: 34, segment: "Premium", ltv: 5400, last_purchase: "2024-11-15" },
      { id: 2, name: "Jane Smith", age: 28, segment: "Standard", ltv: 1200, last_purchase: "2024-11-10" },
      { id: 3, name: "Bob Johnson", age: 45, segment: "Premium", ltv: 8900, last_purchase: "2024-11-18" },
      { id: 4, name: "Alice Brown", age: 31, segment: "New", ltv: 150, last_purchase: "2024-11-19" },
    ]
  },
  {
    id: "ds-3",
    businessId: "business-1",
    name: "Marketing Campaign Results",
    description: "Performance metrics from recent social media campaigns",
    fileName: "campaign_metrics.json",
    uploadedBy: "Mike Jones",
    uploadedAt: "Nov 22, 2025 09:45 AM",
    status: "processing",
    is_processed: false,
    rowCount: 0,
    size: "450 KB",
    columns: [],
    data: []
  }
];

export const business2Datasets = [
  {
    id: "ds-4",
    businessId: "business-2",
    name: "Patient Admissions 2024",
    description: "Daily patient admission records",
    fileName: "admissions_2024.csv",
    uploadedBy: "Dr. Emily White",
    uploadedAt: "Nov 15, 2025 08:00 AM",
    status: "processed",
    is_processed: true,
    rowCount: 8500,
    size: "3.2 MB",
    columns: ["id", "date", "department", "type", "patients"],
    data: [
      { id: 1, date: "2024-01-01", department: "Emergency", type: "Urgent", patients: 45 },
      { id: 2, date: "2024-01-01", department: "Pediatrics", type: "Routine", patients: 22 },
      { id: 3, date: "2024-01-02", department: "Emergency", type: "Urgent", patients: 38 },
    ]
  }
];

export const business3Datasets = [
  {
    id: "ds-5",
    businessId: "business-3",
    name: "Q3 Financial Report",
    description: "Quarterly financial statements and balance sheets",
    fileName: "financials_q3.xlsx",
    uploadedBy: "Robert Finance",
    uploadedAt: "Oct 25, 2025 11:30 AM",
    status: "processed",
    is_processed: true,
    rowCount: 1200,
    size: "5.5 MB",
    columns: ["id", "category", "subcategory", "amount", "quarter"],
    data: [
      { id: 1, category: "Revenue", subcategory: "Sales", amount: 500000, quarter: "Q3" },
      { id: 2, category: "Expense", subcategory: "Payroll", amount: 200000, quarter: "Q3" },
      { id: 3, category: "Expense", subcategory: "Rent", amount: 50000, quarter: "Q3" },
    ]
  }
];

export const getDatasetsByBusinessId = (businessId) => {
  if (businessId === "business-1") return business1Datasets;
  if (businessId === "business-2") return business2Datasets;
  if (businessId === "business-3") return business3Datasets;
  return [];
};
