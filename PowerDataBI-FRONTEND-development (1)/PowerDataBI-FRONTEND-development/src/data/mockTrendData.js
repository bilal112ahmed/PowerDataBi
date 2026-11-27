/**
 * Mock data for Trend Analysis
 * Simulates AI response for trend questions
 */

export const mockTrendResponse = {
    trends: [
        {
            metric: "Shipping",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 389.5,
            to_value: 1250,
            change: 860.5,
            change_pct: 220.92,
            change_type: "increase",
            magnitude: "major",
            original_metric: "LineShipping"
        },
        {
            metric: "Card Transactions",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 14421,
            to_value: 5689,
            change: -8732,
            change_pct: -60.55,
            change_type: "decrease",
            magnitude: "major",
            original_metric: "CardLast4"
        },
        {
            metric: "Net Sales",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 19809.68,
            to_value: 29644,
            change: 9834.32,
            change_pct: 49.64,
            change_type: "increase",
            magnitude: "major",
            original_metric: "NetSales"
        },
        {
            metric: "Total",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 20083.83,
            to_value: 29804,
            change: 9720.17,
            change_pct: 48.4,
            change_type: "increase",
            magnitude: "major",
            original_metric: "LineTotal"
        },
        {
            metric: "Subtotal",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 17686.04,
            to_value: 26200,
            change: 8513.96,
            change_pct: 48.14,
            change_type: "increase",
            magnitude: "major",
            original_metric: "LineSubtotal"
        },
        {
            metric: "Quantity",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 15,
            to_value: 8,
            change: -7,
            change_pct: -46.67,
            change_type: "decrease",
            magnitude: "major",
            original_metric: "Quantity"
        },
        {
            metric: "Transaction Fee",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 274.15,
            to_value: 160,
            change: -114.15,
            change_pct: -41.64,
            "change_type": "decrease",
            magnitude: "major",
            original_metric: "TransactionFee"
        },
        {
            metric: "Discounts",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 1055,
            to_value: 1410,
            change: 355,
            change_pct: 33.65,
            change_type: "increase",
            magnitude: "major",
            original_metric: "LineDiscount"
        },
        {
            metric: "Unit Price",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 17407.64,
            to_value: 22500,
            change: 5092.36,
            change_pct: 29.25,
            change_type: "increase",
            magnitude: "major",
            original_metric: "UnitPrice"
        },
        {
            metric: "Item ID",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 8,
            to_value: 6,
            change: -2,
            change_pct: -25,
            change_type: "decrease",
            magnitude: "major",
            original_metric: "LineItemID"
        },
        {
            metric: "Tax",
            from_period: "March 2024",
            to_period: "Nov 2025",
            from_value: 3063.29,
            to_value: 3764,
            change: 700.71,
            change_pct: 22.87,
            change_type: "increase",
            magnitude: "major",
            original_metric: "LineTax"
        }
    ],
    summary: `

**OVERVIEW**  
Business performance showed significant mixed trends between Period 1 and Period 2. While key revenue metrics like Net Sales (+49.6%) and Subtotal (+48.1%) saw substantial growth, transactional volume declined sharply with Quantity (-46.7%) and Item ID counts (-25%) decreasing. The period was marked by higher average spending per item but fewer overall transactions.

---

**KEY FINDINGS**  
• **Net Sales surged 49.6%** from $19,809.68 to $29,644.00  
• **Transaction volume collapsed**: Quantity sold dropped 46.7% (15 → 8 units), while Item IDs fell 25% (8 → 6)  
• **Premiumization trend**: Unit Price increased 29.3% ($17,407.64 → $22,500)  
• **Shipping costs exploded 221%** ($389.50 → $1,250)  
• **Card Transactions plummeted 60.6%** ($14,421 → $5,689)  
• **Discounts grew 33.7%** ($1,055 → $1,410) despite fewer transactions  

---

**DETAILED ANALYSIS**  
1. **Net Sales**: Increased $9,834.32 (+49.6%) to $29,644. This growth was driven by higher unit prices rather than volume, suggesting successful premium pricing strategies or product mix shifts.  
2. **Subtotal**: Rose $8,513.96 (+48.1%) to $26,200, aligning with net sales growth but indicating discounts absorbed some revenue (discounts increased $355).  
3. **Quantity**: 46.7% decline (15 → 8 units) signals concerning demand contraction or inventory issues despite higher prices.  
4. **Unit Price**: 29.3% increase ($17,407.64 → $22,500) confirms trading-up behavior or inflation pass-through.  
5. **Shipping**: 221% cost surge ($389.50 → $1,250) suggests either expanded delivery zones, weight-based pricing impacts, or carrier rate changes.  
6. **Card Transactions**: 60.6% decrease ($14,421 → $5,689) indicates potential payment method shifts (e.g., cash/Crypto adoption) or lost credit-card customers.  
7. **Discounts**: Increased $355 (+33.7%) despite 25% fewer items sold, implying deeper per-item promotions to offset volume declines.  
8. **Item ID**: 25% reduction (8 → 6) shows narrower product assortment or bundle simplification.  
9. **Tax**: 22.9% increase ($3,063.29 → $3,764) directly tracks with higher sales values.  
10. **Transaction Fees**: Fell $114.15 (-41.6%) due to reduced card transaction volume.  

---

**RECOMMENDATIONS**  
1. **Investigate Volume Decline**: Conduct customer surveys to determine if quantity/Item ID reductions reflect demand issues (pricing sensitivity) or supply constraints.  
2. **Optimize Shipping Strategy**: Audit the 221% shipping cost increase – implement minimum order thresholds or renegotiate carrier contracts.  
3. **Payment Mix Rebalancing**: Address the 60.6% card transaction drop with targeted incentives (e.g., "2% cashback on cards") to recover lost credit volume.  
4. **Discount Efficiency Analysis**: Review the $355 discount increase against incremental revenue gained. Test whether reducing promotions would retain the new premium price acceptance.  
5. **Product Rationalization Study**: Assess if the 25% Item ID reduction improves operational efficiency or risks customer dissatisfaction due to narrowed selection.  

*Data Note: Period 2 introduced postal code tracking (344,070 total entries), suggesting enhanced geographic analytics capabilities.*`,
    answer: `

### Analysis of Total Items Sold: March vs. November

To address your question about the **ratio of total items sold in March (Period 1) versus November (Period 2)**, here’s a detailed breakdown:

1. **March 2024 (Period 1)**:  
   - **Total Items Sold**: 15 units  
   - **Transactions Analyzed**: 8 orders  
   - **Average Quantity per Transaction**: 1.875 units  

2. **November 2025 (Period 2)**:  
   - **Total Items Sold**: 8 units  
   - **Transactions Analyzed**: 6 orders  
   - **Average Quantity per Transaction**: 1.333 units  

3. **Ratio Analysis**:  
   - **March-to-November Sales Ratio**:  
     \\( \\frac{15\\ \\text{(March)}}{8\\ \\text{(November)}} = 1.875 \\)  
   - This means **March sold 1.875 times more items than November**, or **187.5% of November’s sales volume**.  
   - Conversely, November’s sales were **53.3% of March’s volume** (\\( \\frac{8}{15} \\times 100 \\)).  

### Key Observations:
- **46.7% Decline in Sales Volume**: November saw a drop of 7 units (-46.7%) compared to March.  
- **Operational Context**:  
  - March had more transactions (8 vs. 6 in November) and higher average quantities per order (1.875 vs. 1.333).  
  - November’s higher average unit price (PKR 3,750 vs. USD 2,176 in March) suggests a shift toward premium products, but this did not compensate for the lower sales volume.  

### Conclusion:  
March demonstrated stronger sales volume, while November prioritized higher-value transactions with fewer units sold. The **1.875:1 ratio** highlights a significant seasonal or strategic divergence between these periods.`,
    created_at: "2025-11-26T06:30:01.770732"
};

export const getTrendAnalysis = (question) => {
    // In a real app, this would use the question to fetch specific analysis
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockTrendResponse);
        }, 1500); // Simulate API delay
    });
};
