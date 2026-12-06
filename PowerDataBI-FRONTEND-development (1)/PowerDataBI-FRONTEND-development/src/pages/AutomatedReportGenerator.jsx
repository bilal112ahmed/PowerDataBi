import { useContext, useEffect, useMemo, useState } from "react";
import { FileText, FileSpreadsheet, Download, RefreshCw, AlertCircle, CheckCircle2, BarChart3 } from "lucide-react";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from "docx";
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { BusinessContext } from "./MainHome";
import { getAllDatasets, getDatasetRecords } from "../services/datasetService";
import BackButton from "../components/utils/BackButton";

const PAGE_SIZE = 1000;
const SECTIONS = [
  { id: "overview", label: "Business overview" },
  { id: "revenue", label: "Revenue and sales summary" },
  { id: "orders", label: "Orders and average order value" },
  { id: "monthly", label: "Monthly performance" },
  { id: "products", label: "Top-performing products" },
  { id: "trends", label: "Trends and key insights" },
];

const norm = (value) => String(value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
const numberValue = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(String(value).replace(/[,₹$€£%\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};
const money = (value) => value == null ? "—" : new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
const dateValue = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};
const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function detectColumn(keys, patterns) {
  return keys.find((key) => patterns.some((pattern) => pattern.test(norm(key)))) || "";
}

function buildAnalysis(rows, config) {
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row || {})))];
  const dateKey = config.dateColumn || detectColumn(keys, [/date/, /time/, /created_at/, /order_day/]);
  const revenueKey = config.revenueColumn || detectColumn(keys, [/^revenue$/, /sales/, /amount/, /total/, /grand_total/, /order_value/, /price/]);
  const orderKey = config.orderColumn || detectColumn(keys, [/order.*id/, /^order_id$/, /invoice/]);
  const productKey = config.productColumn || detectColumn(keys, [/product/, /item/, /sku/, /service/]);
  const customerKey = config.customerColumn || detectColumn(keys, [/customer/, /client/, /buyer/, /user_id/]);
  const quantityKey = config.quantityColumn || detectColumn(keys, [/quantity/, /qty/, /units/]);
  const start = config.startDate ? new Date(config.startDate) : null;
  const end = config.endDate ? new Date(config.endDate + "T23:59:59") : null;
  const filtered = rows.filter((row) => {
    if (!dateKey || (!start && !end)) return true;
    const d = dateValue(row[dateKey]);
    if (!d) return false;
    return (!start || d >= start) && (!end || d <= end);
  });

  const totalRevenue = revenueKey ? filtered.reduce((sum, row) => sum + (numberValue(row[revenueKey]) || 0), 0) : null;
  const orderCount = orderKey
    ? new Set(filtered.map((row) => row[orderKey]).filter((v) => v !== null && v !== undefined && v !== "")).size
    : filtered.length;
  const customers = customerKey
    ? new Set(filtered.map((row) => row[customerKey]).filter((v) => v !== null && v !== undefined && v !== "")).size
    : null;
  const totalQuantity = quantityKey ? filtered.reduce((sum, row) => sum + (numberValue(row[quantityKey]) || 0), 0) : null;

  const months = {};
  if (dateKey) {
    filtered.forEach((row) => {
      const d = dateValue(row[dateKey]);
      if (!d) return;
      const month = d.toLocaleString("en", { month: "short", year: "numeric" });
      if (!months[month]) months[month] = { month, revenue: 0, records: 0, orders: new Set() };
      months[month].records += 1;
      if (revenueKey) months[month].revenue += numberValue(row[revenueKey]) || 0;
      if (orderKey && row[orderKey] != null) months[month].orders.add(row[orderKey]);
    });
  }
  const monthly = Object.values(months).map((m) => ({
    month: m.month, revenue: revenueKey ? m.revenue : null,
    orders: orderKey ? m.orders.size : m.records, records: m.records,
  }));

  const productMap = {};
  if (productKey) filtered.forEach((row) => {
    const name = String(row[productKey] ?? "Unknown").trim() || "Unknown";
    if (!productMap[name]) productMap[name] = { product: name, revenue: 0, quantity: 0, records: 0 };
    productMap[name].records += 1;
    if (revenueKey) productMap[name].revenue += numberValue(row[revenueKey]) || 0;
    if (quantityKey) productMap[name].quantity += numberValue(row[quantityKey]) || 0;
  });
  const products = Object.values(productMap).sort((a, b) =>
    revenueKey ? b.revenue - a.revenue : quantityKey ? b.quantity - a.quantity : b.records - a.records
  ).slice(0, 10);

  const insights = [];
  if (filtered.length) insights.push(`Analysis includes ${filtered.length.toLocaleString()} records from the selected dataset.`);
  if (totalRevenue !== null && orderCount) insights.push(`Average order value is ${money(totalRevenue / orderCount)}.`);
  if (monthly.length > 1 && revenueKey) {
    const first = monthly[0].revenue, last = monthly[monthly.length - 1].revenue;
    const change = first ? ((last - first) / Math.abs(first)) * 100 : null;
    if (change !== null) insights.push(`Revenue changed by ${change.toFixed(1)}% from the first to the last available month.`);
  }
  if (products.length) insights.push(`${products[0].product} is the leading product in the selected period by the available value measure.`);
  if (!revenueKey) insights.push("No revenue-like column was detected. Revenue and average order value are omitted until a suitable column is mapped.");
  if (!dateKey) insights.push("No date-like column was detected. Monthly performance and date filtering are unavailable.");
  return {
    keys, filteredCount: filtered.length, totalRevenue, orderCount, customers, totalQuantity,
    averageOrderValue: totalRevenue !== null && orderCount ? totalRevenue / orderCount : null,
    monthly, products, insights, detected: { dateKey, revenueKey, orderKey, productKey, customerKey, quantityKey },
    dateRange: dateKey ? filtered.map((r) => dateValue(r[dateKey])).filter(Boolean) : [],
  };
}

export default function AutomatedReportGenerator() {
  const { currentBusiness } = useContext(BusinessContext);
  const [datasets, setDatasets] = useState([]);
  const [datasetId, setDatasetId] = useState("");
  const [records, setRecords] = useState([]);
  const [loadingDatasets, setLoadingDatasets] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reportTitle, setReportTitle] = useState("Business Performance Report");
  const [reportType, setReportType] = useState("complete");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sections, setSections] = useState(SECTIONS.map((s) => s.id));
  const [mappings, setMappings] = useState({ dateColumn: "", revenueColumn: "", orderColumn: "", productColumn: "", customerColumn: "", quantityColumn: "" });

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!currentBusiness?.id) { setDatasets([]); return; }
      setLoadingDatasets(true); setError("");
      try {
        const response = await getAllDatasets(currentBusiness.id);
        if (!active) return;
        const list = (response?.data || []).filter((d) => d.ingestion_status === "completed");
        setDatasets(list);
        if (list.length && !datasetId) setDatasetId(String(list[0].id));
      } catch (e) { if (active) setError(e.message || "Could not load datasets."); }
      finally { if (active) setLoadingDatasets(false); }
    };
    load();
    return () => { active = false; };
  }, [currentBusiness?.id]);

  const loadRecords = async () => {
    if (!currentBusiness?.id || !datasetId) return;
    setLoadingRecords(true); setError(""); setNotice("");
    try {
      let page = 1, all = [], totalPages = 1;
      do {
        const response = await getDatasetRecords(currentBusiness.id, Number(datasetId), page, PAGE_SIZE);
        const payload = response?.data || {};
        all = all.concat(payload.records || []);
        totalPages = Number(payload.total_pages || 1);
        page += 1;
      } while (page <= totalPages);
      const normalized = all.map((item) => item.data || item);
      setRecords(normalized);
      setMappings({ dateColumn: "", revenueColumn: "", orderColumn: "", productColumn: "", customerColumn: "", quantityColumn: "" });
      setNotice(`Loaded ${normalized.length.toLocaleString()} actual dataset records.`);
    } catch (e) { setError(e.message || "Could not load dataset records."); }
    finally { setLoadingRecords(false); }
  };

  useEffect(() => { if (datasetId) loadRecords(); }, [datasetId, currentBusiness?.id]);

  const analysis = useMemo(() => buildAnalysis(records, { startDate, endDate, ...mappings }), [records, startDate, endDate, mappings]);
  const activeSections = reportType === "complete" ? SECTIONS.map((s) => s.id) : sections;
  const selectedDataset = datasets.find((d) => String(d.id) === String(datasetId));
  const toggleSection = (id) => setSections((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const rowsForSection = (section) => {
    if (section === "monthly") return analysis.monthly.map((m) => [m.month, m.revenue == null ? "Not available" : money(m.revenue), m.orders, m.records]);
    if (section === "products") return analysis.products.map((p) => [p.product, p.revenue ? money(p.revenue) : "—", p.quantity || "—", p.records]);
    return [];
  };

  const exportExcel = () => {
    const workbook = XLSX.utils.book_new();
    const summary = [
      ["Report", reportTitle], ["Business", currentBusiness?.name || "Business"],
      ["Dataset", selectedDataset?.dataset_title || selectedDataset?.file_name || "Dataset"],
      ["Records analysed", analysis.filteredCount], ["Total revenue", analysis.totalRevenue ?? "Not available"],
      ["Total orders", analysis.orderCount], ["Average order value", analysis.averageOrderValue ?? "Not available"],
      ["Unique customers", analysis.customers ?? "Not available"], ["Total quantity", analysis.totalQuantity ?? "Not available"],
    ];
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(summary), "Summary");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analysis.monthly), "Monthly Performance");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(analysis.products), "Top Products");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(analysis.insights.map((x) => [x])), "Key Insights");
    XLSX.writeFile(workbook, `${reportTitle.replace(/[^a-z0-9-_]/gi, "_")}.xlsx`);
  };

  const exportPdf = () => {
    const pdf = new jsPDF();
    let y = 18;
    const line = (text, size = 10, bold = false) => {
      pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size);
      const wrapped = pdf.splitTextToSize(String(text), 175);
      if (y + wrapped.length * 6 > 280) { pdf.addPage(); y = 18; }
      pdf.text(wrapped, 16, y); y += wrapped.length * 6 + 2;
    };
    line(reportTitle, 18, true);
    line(`Business: ${currentBusiness?.name || "Business"} | Dataset: ${selectedDataset?.dataset_title || selectedDataset?.file_name || "Dataset"}`);
    line(`Records analysed: ${analysis.filteredCount.toLocaleString()}`);
    activeSections.forEach((id) => {
      const label = SECTIONS.find((s) => s.id === id)?.label || id;
      line(label, 13, true);
      if (id === "overview") line(`Dataset contains ${analysis.keys.length} columns and ${analysis.filteredCount} analysed records.`);
      if (id === "revenue") line(`Total revenue: ${analysis.totalRevenue == null ? "Not available" : money(analysis.totalRevenue)}`);
      if (id === "orders") line(`Orders: ${analysis.orderCount} | Average order value: ${analysis.averageOrderValue == null ? "Not available" : money(analysis.averageOrderValue)}`);
      if (id === "monthly") analysis.monthly.forEach((m) => line(`${m.month}: revenue ${m.revenue == null ? "N/A" : money(m.revenue)}, orders ${m.orders}`));
      if (id === "products") analysis.products.forEach((p, i) => line(`${i + 1}. ${p.product} — revenue ${p.revenue ? money(p.revenue) : "N/A"}, records ${p.records}`));
      if (id === "trends") analysis.insights.forEach((item) => line(`• ${item}`));
    });
    pdf.save(`${reportTitle.replace(/[^a-z0-9-_]/gi, "_")}.pdf`);
  };

  const exportWord = async () => {
    const children = [
      new Paragraph({ text: reportTitle, heading: HeadingLevel.TITLE }),
      new Paragraph({ children: [new TextRun({ text: `Business: ${currentBusiness?.name || "Business"} | Dataset: ${selectedDataset?.dataset_title || selectedDataset?.file_name || "Dataset"}` })] }),
      new Paragraph({ text: `Records analysed: ${analysis.filteredCount}` }),
    ];
    activeSections.forEach((id) => {
      children.push(new Paragraph({ text: SECTIONS.find((s) => s.id === id)?.label || id, heading: HeadingLevel.HEADING_1 }));
      if (id === "overview") children.push(new Paragraph(`Dataset contains ${analysis.keys.length} columns and ${analysis.filteredCount} analysed records.`));
      if (id === "revenue") children.push(new Paragraph(`Total revenue: ${analysis.totalRevenue == null ? "Not available" : money(analysis.totalRevenue)}`));
      if (id === "orders") children.push(new Paragraph(`Orders: ${analysis.orderCount} | Average order value: ${analysis.averageOrderValue == null ? "Not available" : money(analysis.averageOrderValue)}`));
      if (id === "monthly") analysis.monthly.forEach((m) => children.push(new Paragraph(`${m.month}: revenue ${m.revenue == null ? "N/A" : money(m.revenue)}, orders ${m.orders}`)));
      if (id === "products") analysis.products.forEach((p, i) => children.push(new Paragraph(`${i + 1}. ${p.product} — revenue ${p.revenue ? money(p.revenue) : "N/A"}, records ${p.records}`)));
      if (id === "trends") analysis.insights.forEach((item) => children.push(new Paragraph(item)));
    });
    const doc = new Document({ sections: [{ children }] });
    downloadBlob(await Packer.toBlob(doc), `${reportTitle.replace(/[^a-z0-9-_]/gi, "_")}.docx`);
  };

  const canExport = records.length > 0 && activeSections.length > 0;
  const columnOptions = analysis.keys.map((key) => <option key={key} value={key}>{key}</option>);

  return (
    <div className="min-h-full bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="mx-auto max-w-screen-xl px-6 py-8 lg:px-8">
        <BackButton to="/home/dashboards" label="Back to Home" />
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700"><FileText className="h-4 w-4" /> Reporting & Analytics</div>
            <h1 className="text-2xl font-semibold text-[#2D2D7E]">Automated Report Generator</h1>
            <p className="mt-1 text-sm text-gray-600">Generate reports from the actual records in any successfully processed dataset.</p>
          </div>
          <button onClick={loadRecords} disabled={!datasetId || loadingRecords} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${loadingRecords ? "animate-spin" : ""}`} /> Refresh records
          </button>
        </div>

        {error && <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4" />{error}</div>}
        {notice && <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"><CheckCircle2 className="h-4 w-4" />{notice}</div>}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-[#2D2D7E]">1. Report configuration</h2>
            <label className="mb-1 block text-sm font-medium text-gray-700">Dataset</label>
            <select value={datasetId} onChange={(e) => setDatasetId(e.target.value)} disabled={loadingDatasets || !datasets.length} className="mb-4 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              {datasets.length ? datasets.map((d) => <option key={d.id} value={d.id}>{d.dataset_title || d.file_name}</option>) : <option value="">{loadingDatasets ? "Loading datasets..." : "No completed datasets found"}</option>}
            </select>
            <label className="mb-1 block text-sm font-medium text-gray-700">Report title</label>
            <input value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <label className="mb-1 block text-sm font-medium text-gray-700">Report type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="mb-4 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
              <option value="complete">Complete Report</option><option value="custom">Custom Report</option>
            </select>
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <div><label className="mb-1 block text-sm font-medium text-gray-700">Start date (optional)</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
              <div><label className="mb-1 block text-sm font-medium text-gray-700">End date (optional)</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate || undefined} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" /></div>
            </div>
            {reportType === "custom" && <div className="mb-2"><p className="mb-2 text-sm font-medium text-gray-700">Analysis sections</p><div className="grid gap-2 sm:grid-cols-2">{SECTIONS.map((s) => <label key={s.id} className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={sections.includes(s.id)} onChange={() => toggleSection(s.id)} />{s.label}</label>)}</div></div>}
            <div className="mt-5 border-t border-gray-100 pt-4">
              <h3 className="mb-1 text-sm font-semibold text-gray-800">2. Column mapping (automatic detection with manual override)</h3>
              <p className="mb-3 text-xs text-gray-500">Mappings are inferred from column names. Change them if your dataset uses different labels.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["dateColumn","Date / time"],["revenueColumn","Revenue / amount"],["orderColumn","Order ID"],["productColumn","Product / item"],["customerColumn","Customer ID"],["quantityColumn","Quantity"],
                ].map(([key,label]) => <div key={key}><label className="mb-1 block text-xs font-medium text-gray-600">{label}</label><select value={mappings[key]} onChange={(e) => setMappings((m) => ({...m,[key]:e.target.value}))} className="w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm"><option value="">Auto detect</option>{columnOptions}</select></div>)}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#2D2D7E]"><BarChart3 className="h-5 w-5" /> Live report preview</h2>
            {loadingRecords ? <div className="py-12 text-center text-sm text-gray-500">Loading and analysing dataset records...</div> : !records.length ? <div className="py-12 text-center text-sm text-gray-500">Select a completed dataset to preview its report.</div> : <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Records",analysis.filteredCount.toLocaleString()],
                  ["Revenue",analysis.totalRevenue == null ? "N/A" : money(analysis.totalRevenue)],
                  ["Orders",analysis.orderCount.toLocaleString()],
                  ["Average order value",analysis.averageOrderValue == null ? "N/A" : money(analysis.averageOrderValue)],
                  ["Customers",analysis.customers == null ? "N/A" : analysis.customers.toLocaleString()],
                  ["Columns",analysis.keys.length],
                ].map(([label,value]) => <div key={label} className="rounded-lg bg-blue-50/70 p-3"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 break-words text-lg font-semibold text-[#2D2D7E]">{value}</p></div>)}
              </div>
              <div className="mt-5"><h3 className="mb-2 text-sm font-semibold text-gray-800">Detected columns</h3><div className="space-y-1 text-xs text-gray-600">{Object.entries(analysis.detected).map(([k,v]) => <p key={k}><span className="font-medium text-gray-800">{k.replace("Key","")}:</span> {v || "Not detected"}</p>)}</div></div>
              {activeSections.includes("trends") && <div className="mt-5"><h3 className="mb-2 text-sm font-semibold text-gray-800">Key insights</h3><ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">{analysis.insights.map((item,i) => <li key={i}>{item}</li>)}</ul></div>}
              {activeSections.includes("monthly") && analysis.monthly.length > 0 && <div className="mt-5"><h3 className="mb-2 text-sm font-semibold text-gray-800">Monthly performance</h3><div className="max-h-48 overflow-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b text-gray-500"><th className="py-2">Month</th><th>Revenue</th><th>Orders</th></tr></thead><tbody>{analysis.monthly.map((m) => <tr key={m.month} className="border-b border-gray-100"><td className="py-2">{m.month}</td><td>{m.revenue == null ? "—" : money(m.revenue)}</td><td>{m.orders}</td></tr>)}</tbody></table></div></div>}
            </>}
          </section>
        </div>

        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="text-lg font-semibold text-[#2D2D7E]">3. Export report</h2><p className="text-sm text-gray-500">Choose a format. All calculations are based on the selected dataset records.</p></div>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportPdf} disabled={!canExport} className="inline-flex items-center gap-2 rounded-lg bg-[#2D2D7E] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"><FileText className="h-4 w-4" /> PDF</button>
              <button onClick={exportWord} disabled={!canExport} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"><Download className="h-4 w-4" /> Word</button>
              <button onClick={exportExcel} disabled={!canExport} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"><FileSpreadsheet className="h-4 w-4" /> Excel</button>
            </div>
          </div>
          {!canExport && <p className="mt-3 text-xs text-amber-700">Load a dataset with records and select at least one report section to enable exports.</p>}
        </section>
        <p className="mt-4 text-xs text-gray-500">Note: Metrics that cannot be supported by the selected dataset are shown as unavailable instead of being guessed. For non-e-commerce datasets, map the relevant columns manually.</p>
      </div>
    </div>
  );
}
