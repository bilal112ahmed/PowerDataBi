import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Activity, BarChart3, BrainCircuit, Play, Plus, RefreshCw, Trash2 } from "lucide-react";
import { BusinessContext } from "./MainHome";
import { getAllDatasets } from "../services/datasetService";
import apiClient from "../utils/apiClient";

const CHANNELS = ["Meta Ads", "TikTok Ads", "Google Ads", "YouTube Ads", "LinkedIn Ads", "Pinterest Ads", "Snapchat Ads", "Other"];
const fmt = (v) => Number(v || 0).toLocaleString(undefined, { maximumFractionDigits: 0 });
const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const label = "mb-1.5 block text-sm font-medium text-slate-700";

function Metric({ title, value, note }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p><p className="mt-2 break-words text-2xl font-bold text-slate-900">{value}</p>{note && <p className="mt-1 text-xs text-slate-500">{note}</p>}</div>;
}

export default function CampaignSimulationPage() {
  const { currentBusiness } = useContext(BusinessContext);
  const businessId = currentBusiness?.id;
  const [datasets, setDatasets] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [datasetId, setDatasetId] = useState("");
  const [name, setName] = useState("New marketing campaign");
  const [objective, setObjective] = useState("sales");
  const [channel, setChannel] = useState("Meta Ads");
  const [budget, setBudget] = useState("50000");
  const [duration, setDuration] = useState("30");
  const [audience, setAudience] = useState("");
  const [cpm, setCpm] = useState("850");
  const [engagement, setEngagement] = useState("3.2");
  const [ctr, setCtr] = useState("1.6");
  const [landing, setLanding] = useState("90");
  const [cart, setCart] = useState("8");
  const [checkout, setCheckout] = useState("45");
  const [purchase, setPurchase] = useState("55");
  const [assumptionProfile, setAssumptionProfile] = useState("expected");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState([]);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    if (!businessId) {
      setDatasets([]);
      setCampaigns([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    // Load datasets and saved campaigns independently so a campaign-history
    // API error cannot leave the dataset selector empty.
    const [datasetResult, campaignResult] = await Promise.allSettled([
      getAllDatasets(businessId),
      apiClient.get("/business/" + businessId + "/crowdmind/campaigns/"),
    ]);

    if (datasetResult.status === "fulfilled") {
      const payload = datasetResult.value;
      const rows = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.results)
          ? payload.results
          : [];
      // Campaign simulation reads the original uploaded file. A completed
      // ingestion status is sufficient; do not additionally require the
      // is_preprocessed flag to be true.
      setDatasets(rows.filter(
        (d) => String(d.ingestion_status || "").toLowerCase() === "completed"
      ));
    } else {
      setDatasets([]);
      setError(datasetResult.reason?.response?.data?.message ||
        datasetResult.reason?.message || "Unable to load datasets.");
    }

    if (campaignResult.status === "fulfilled") {
      setCampaigns(campaignResult.value.data?.data || []);
    } else {
      setCampaigns([]);
      setError((previous) => previous || campaignResult.reason?.response?.data?.message ||
        campaignResult.reason?.message || "Unable to load saved campaigns.");
    }

    setLoading(false);
  }, [businessId]);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const defaults = {
      "Meta Ads": ["850", "3.2", "1.6"], "TikTok Ads": ["650", "5", "1.4"],
      "Google Ads": ["1200", "2", "3.5"], "YouTube Ads": ["700", "4", "0.8"],
      "LinkedIn Ads": ["2200", "2.5", "0.9"], "Pinterest Ads": ["600", "3", "1.2"],
      "Snapchat Ads": ["500", "4.2", "1.1"], Other: ["900", "3", "1.5"],
    };
    const values = defaults[channel] || defaults.Other;
    setCpm(values[0]); setEngagement(values[1]); setCtr(values[2]);
  }, [channel]);

  const selectedDataset = useMemo(() => datasets.find((d) => String(d.id) === String(datasetId)), [datasets, datasetId]);
  const expected = result?.scenarios?.expected;

  const runSimulation = async (e) => {
    e.preventDefault(); setError(""); setNotice(""); setResult(null);
    if (!datasetId) { setError("Select a completed orders dataset first."); return; }
    if (!name.trim() || Number(budget) <= 0 || Number(duration) < 1 || Number(duration) > 365) {
      setError("Enter a campaign name, positive budget and duration from 1 to 365 days."); return;
    }
    setBusy(true);
    try {
      const created = await apiClient.post("/business/" + businessId + "/crowdmind/campaigns/", {
        name: name.trim(), objective, channel, dataset_id: Number(datasetId),
        budget: Number(budget), duration_days: Number(duration),
        audience_size: Number(audience) > 0 ? Number(audience) : 0,
        configuration: {
          assumption_profile: assumptionProfile,
          ...(showAdvanced ? {
            cpm: Number(cpm), engagement_rate: Number(engagement), ctr: Number(ctr),
            landing_page_rate: Number(landing), add_to_cart_rate: Number(cart),
            checkout_rate: Number(checkout), purchase_rate: Number(purchase),
          } : {}),
        },
      });
      const id = created.data.data.id;
      const simulated = await apiClient.post("/business/" + businessId + "/crowdmind/campaigns/" + id + "/simulate/", {});
      setResult(simulated.data.data.result);
      setNotice("Campaign saved and simulation completed.");
      await loadData();
    } catch (e2) {
      setError(e2.response?.data?.message || e2.message || "Simulation failed.");
    } finally { setBusy(false); }
  };

  const openCampaign = async (id) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const r = await apiClient.get("/business/" + businessId + "/crowdmind/campaigns/" + id + "/");
      if (r.data.data.runs?.length) setResult(r.data.data.runs[0].results);
      else setError("This campaign has no simulation run yet.");
    } catch (e) { setError(e.response?.data?.message || "Unable to open campaign."); }
    finally { setBusy(false); }
  };

  const removeCampaign = async (id) => {
    if (!window.confirm("Delete this campaign and all its saved simulation history?")) return;
    try {
      await apiClient.delete("/business/" + businessId + "/crowdmind/campaigns/" + id + "/");
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      setSelected((prev) => prev.filter((x) => x !== id));
      setNotice("Campaign deleted.");
    } catch (e) { setError(e.response?.data?.message || "Unable to delete campaign."); }
  };

  const toggleCompare = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev);
    setComparison([]);
  };

  const compare = async () => {
    if (selected.length < 2 || selected.length > 3) { setError("Select two or three campaigns."); return; }
    setBusy(true); setError(""); setComparison([]);
    try {
      const r = await apiClient.post("/business/" + businessId + "/crowdmind/campaigns/compare/", { campaign_ids: selected });
      setComparison(r.data.data || []);
    } catch (e) { setError(e.response?.data?.message || "Comparison failed."); }
    finally { setBusy(false); }
  };

  return <main className="min-h-screen bg-slate-50 p-4 md:p-7"><div className="mx-auto max-w-7xl">
    <header className="mb-7 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex items-start gap-3"><div className="rounded-xl bg-indigo-100 p-3 text-indigo-700"><BrainCircuit size={28} /></div><div><h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Campaign Simulation</h1><p className="mt-1 max-w-3xl text-sm text-slate-500">Model how an audience moves through your marketing funnel, forecast outcomes and compare campaigns.</p></div></div>
      <button type="button" onClick={loadData} className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"><RefreshCw size={15} /> Refresh</button>
    </header>
    {error && <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    {notice && <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

    <form onSubmit={runSimulation} className="mb-7 grid grid-cols-1 gap-6 xl:grid-cols-3">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
        <div className="mb-5 flex items-center gap-2"><Plus className="text-indigo-600" size={19} /><div><h2 className="font-semibold text-slate-900">Campaign setup</h2><p className="text-xs text-slate-500">Historical orders data provides the customer count and average order value.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className={label}>Campaign name</label><input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={180} /></div>
          <div><label className={label}>Historical orders dataset</label><select className={field} value={datasetId} onChange={(e) => { setDatasetId(e.target.value); setResult(null); }}><option value="">Select dataset</option>{datasets.map((d) => <option key={d.id} value={d.id}>{d.dataset_title || d.file_name || ("Dataset " + d.id)}</option>)}</select>{selectedDataset && <p className="mt-1 text-xs text-emerald-600">Processed dataset selected</p>}</div>
          <div><label className={label}>Objective</label><select className={field} value={objective} onChange={(e) => setObjective(e.target.value)}><option value="sales">Sales / purchases</option><option value="leads">Lead generation</option><option value="traffic">Website traffic</option><option value="awareness">Brand awareness</option></select></div>
          <div><label className={label}>Advertising channel</label><select className={field} value={channel} onChange={(e) => setChannel(e.target.value)}>{CHANNELS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className={label}>Campaign budget (dataset currency)</label><input className={field} type="number" min="1" value={budget} onChange={(e) => setBudget(e.target.value)} /></div>
          <div><label className={label}>Duration (days)</label><input className={field} type="number" min="1" max="365" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
          <div><label className={label}>Target audience (0 = dataset customers)</label><input className={field} type="number" min="0" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Use historical customer count" /></div>
        </div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><Activity className="text-indigo-600" size={19} /><div><h2 className="font-semibold text-slate-900">Funnel assumptions</h2><p className="text-xs text-slate-500">Editable planning rates and media cost assumptions.</p></div></div>
        <p className="mb-3 text-xs leading-5 text-slate-500">Choose a planning style. We use channel benchmarks and clearly label the results as estimates; you do not need to know marketing percentages.</p>
        <div className="space-y-2">
          {[
            ["conservative", "Conservative", "Safer estimates with higher media costs and lower conversion rates."],
            ["expected", "Expected", "Balanced default using typical channel benchmarks."],
            ["optimistic", "Optimistic", "More ambitious estimates with lower media costs and higher conversion rates."],
          ].map(([value, title, description]) => <label key={value} className={"flex cursor-pointer gap-3 rounded-lg border p-3 " + (assumptionProfile === value ? "border-indigo-500 bg-indigo-50" : "border-slate-200")}>
            <input type="radio" name="assumptionProfile" value={value} checked={assumptionProfile === value} onChange={() => setAssumptionProfile(value)} className="mt-1" />
            <span><span className="block text-sm font-semibold text-slate-800">{title}</span><span className="mt-0.5 block text-xs text-slate-500">{description}</span></span>
          </label>)}
        </div>
        <button type="button" onClick={() => setShowAdvanced((v) => !v)} className="mt-3 text-xs font-semibold text-indigo-700 hover:underline">{showAdvanced ? "Hide advanced assumptions" : "Advanced: customize marketing rates"}</button>
        {showAdvanced && <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
          {[
            ["CPM", cpm, setCpm, 1], ["Engagement %", engagement, setEngagement, 0],
            ["CTR %", ctr, setCtr, 0], ["Landing load %", landing, setLanding, 0],
            ["Add-to-cart %", cart, setCart, 0], ["Checkout %", checkout, setCheckout, 0],
            ["Purchase %", purchase, setPurchase, 0],
          ].map(([title, value, setter, min]) => <div key={title}><label className={label}>{title}</label><input className={field} type="number" min={min} max={title === "CPM" ? 1000000 : 100} step="0.1" value={value} onChange={(e) => setter(e.target.value)} /></div>)}
          <p className="col-span-2 text-xs text-slate-500">Custom rates override the selected planning profile.</p>
        </div>}
        <button type="submit" disabled={busy || loading || !businessId} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"><Play size={16} />{busy ? "Running simulation..." : "Save & run simulation"}</button>
      </section>
    </form>

    {result && expected && <section className="mb-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Results: {result.campaign.name}</h2><p className="mt-1 text-sm text-slate-500">Expected outcome with low / high sensitivity scenarios.</p></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">{result.evidence_level} historical evidence</span></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric title="Estimated reach" value={fmt(expected.reach)} />
        <Metric title="Estimated purchases" value={fmt(expected.purchases)} note={"Low " + fmt(result.scenarios.low.purchases) + " · High " + fmt(result.scenarios.high.purchases)} />
        <Metric title="Estimated revenue" value={fmt(expected.revenue)} note={"Historical AOV: " + fmt(result.historical_baseline.average_order_value)} />
        <Metric title="ROAS" value={Number(expected.roas).toFixed(2) + "x"} note={"CPA: " + fmt(expected.cpa)} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="mb-4 font-semibold text-slate-900">Expected funnel</h3><div className="space-y-3">{result.funnel.map((item) => <div key={item.stage}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="text-slate-600">{item.stage}</span><strong className="text-slate-900">{fmt(item.value)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: Math.max(1, Math.min(100, item.value / Math.max(result.funnel[0].value, 1) * 100)) + "%" }} /></div></div>)}</div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="mb-4 font-semibold text-slate-900">Scenario comparison</h3><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-2">Scenario</th><th className="py-2 text-right">Purchases</th><th className="py-2 text-right">Revenue</th><th className="py-2 text-right">ROAS</th></tr></thead><tbody>{["low", "expected", "high"].map((key) => <tr key={key} className="border-b last:border-0"><td className="py-3 font-medium capitalize">{key}</td><td className="py-3 text-right">{fmt(result.scenarios[key].purchases)}</td><td className="py-3 text-right">{fmt(result.scenarios[key].revenue)}</td><td className="py-3 text-right">{Number(result.scenarios[key].roas).toFixed(2)}x</td></tr>)}</tbody></table></div><p className="mt-4 text-xs leading-5 text-slate-500">{result.methodology}</p></div>
      </div>
    </section>}

    <section className="mb-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Saved campaigns</h2><p className="text-xs text-slate-500">Campaigns and simulation runs are saved for this business.</p></div><span className="text-xs text-slate-500">{campaigns.length} saved</span></div>
      {loading ? <p className="text-sm text-slate-500">Loading campaigns...</p> : campaigns.length === 0 ? <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No saved campaigns yet. Create your first simulation above.</p> : <div className="space-y-2">{campaigns.map((c) => <div key={c.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 md:flex-row md:items-center md:justify-between"><div className="flex items-start gap-3"><input aria-label={"Select " + c.name + " for comparison"} type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleCompare(c.id)} className="mt-1 h-4 w-4 rounded border-slate-300" /><div><p className="font-medium text-slate-900">{c.name}</p><p className="text-xs text-slate-500">{c.channel} · Budget {fmt(c.budget)} · {c.duration_days} days</p></div></div><div className="flex gap-2"><button type="button" onClick={() => openCampaign(c.id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700">View results</button><button type="button" onClick={() => removeCampaign(c.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600"><Trash2 size={14} /></button></div></div>)}</div>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Select 2–3 campaigns to compare their expected results.</p><button type="button" onClick={compare} disabled={busy || selected.length < 2 || selected.length > 3} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"><BarChart3 size={16} /> Compare ({selected.length}/3)</button></div>
      {comparison.length > 0 && <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-3">Campaign</th><th className="py-3 text-right">Reach</th><th className="py-3 text-right">Clicks</th><th className="py-3 text-right">Purchases</th><th className="py-3 text-right">Revenue</th><th className="py-3 text-right">CPA</th><th className="py-3 text-right">ROAS</th></tr></thead><tbody>{comparison.map((c) => <tr key={c.id} className="border-b last:border-0"><td className="py-3"><strong>{c.name}</strong><p className="text-xs text-slate-500">{c.channel}</p></td><td className="py-3 text-right">{fmt(c.reach)}</td><td className="py-3 text-right">{fmt(c.link_clicks)}</td><td className="py-3 text-right">{fmt(c.purchases)}</td><td className="py-3 text-right">{fmt(c.revenue)}</td><td className="py-3 text-right">{fmt(c.cpa)}</td><td className="py-3 text-right">{Number(c.roas).toFixed(2)}x</td></tr>)}</tbody></table></div>}
    </section>
    <p className="text-xs leading-5 text-slate-500">Simulated purchases are estimates, not guaranteed sales or synthetic customer profiles. Historical customer metrics come from your selected dataset; media costs and funnel rates are editable assumptions and should be calibrated with real ad account results.</p>
  </div></main>;
}
