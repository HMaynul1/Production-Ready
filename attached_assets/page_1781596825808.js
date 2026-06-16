"use client";
import { useState, useEffect, useRef, useCallback } from "react";

// ── Default estimator input values (Riyadh 2026 market baseline) ──
const DEFAULT_INPUTS = {
  projectTitle:  "",
  area:          300,
  workType:      "tiles",
  techSalary:    190,
  laborSalary:   120,
  transport:     20,
  food:          20,
  accommodation: 30,
  tools:         500,
  supervisor:    70,
  office:        40,
  depreciation:  15,
  retention:     10,
  gov:           15,
  materialCost:  50,
  margin:        20,
};

const WORK_LABELS = {
  tiles:  "Porcelain & Marble Tiles",
  paint:  "Emulsion Putty & Paint",
  gypsum: "Suspended Gypsum Board",
};

const TABS = ["estimator", "vouchers", "creator"];

// ── Icons (inline SVG, no external dep) ──────────────────────────
const Icon = ({ d, size = 14, cls = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round"
    strokeLinejoin="round" className={cls}>
    <path d={d} />
  </svg>
);

const ICONS = {
  cpu:     "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18",
  sliders: "M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 7h6",
  file:    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z",
  shield:  "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  mic:     "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4 M8 23h8",
  refresh: "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  lock:    "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4",
  upload:  "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12",
  check:   "M20 6L9 17l-5-5",
  x:       "M18 6L6 18M6 6l12 12",
  msg:     "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 0 2 2z",
};

// ── Toast component ──────────────────────────────────────────────
function Toast({ message, type = "info", onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  const colors = { info: "#6366f1", success: "#ccff00", error: "#ef4444", warn: "#f59e0b" };
  return (
    <div className="toast fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide text-black"
      style={{ background: colors[type], maxWidth: 320, minWidth: 200, textAlign: "center" }}>
      {message}
    </div>
  );
}

// ── Badge ────────────────────────────────────────────────────────
function StatusBadge({ state }) {
  const map = {
    "Approved":        { bg: "rgba(204,255,0,0.12)", color: "#ccff00", label: "Approved" },
    "Rejected":        { bg: "rgba(239,68,68,0.12)",  color: "#ef4444", label: "Rejected" },
    "Pending Approval":{ bg: "rgba(245,158,11,0.12)", color: "#f59e0b", label: "Pending" },
  };
  const s = map[state] ?? map["Pending Approval"];
  return (
    <span className="text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase"
      style={{ background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

// ── Number input row ─────────────────────────────────────────────
function InputRow({ label, name, value, onChange, highlight }) {
  return (
    <div>
      <label className="text-[8px] text-slate-500 block mb-0.5 uppercase tracking-widest">{label}</label>
      <input
        type="number"
        className="qc-input"
        style={highlight ? { color: "#ccff00", fontWeight: 700 } : {}}
        value={value}
        onChange={e => onChange(name, e.target.value)}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// ESTIMATOR TAB
// ════════════════════════════════════════════════════════════════
function EstimatorTab({ lang }) {
  const [inputs,  setInputs]  = useState(DEFAULT_INPUTS);
  const [outputs, setOutputs] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast,   setToast]   = useState(null);
  const [voice,   setVoice]   = useState(false);
  const [aiText,  setAiText]  = useState(
    lang === "en"
      ? "I am YUSRA. Enter your project parameters and run the estimation to receive a Riyadh-calibrated cost analysis."
      : "আমি ইউসরা। প্রকল্পের তথ্য দিন এবং রিয়াদ বাজারের জন্য খরচ বিশ্লেষণ পেতে এস্টিমেশন চালান।"
  );

  const setField = (name, val) => setInputs(p => ({ ...p, [name]: val }));

  const runCalc = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/estimate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ ...inputs }),
      });
      const data = await res.json();
      if (data.success) {
        setOutputs(data.analytics);
        const bid = data.analytics.recommendedBid.toLocaleString();
        const msg = lang === "en"
          ? `Riyadh estimation complete. Recommended bid: ${bid} SAR. Net yield: ${data.analytics.netYield.toLocaleString()} SAR.`
          : `রিয়াদ মূল্যায়ন সম্পন্ন। প্রস্তাবিত বিড: ${bid} SAR। নিট লাভ: ${data.analytics.netYield.toLocaleString()} SAR।`;
        setAiText(msg);
        speakText(msg, lang);
      } else {
        setToast({ message: data.errors?.[0]?.message ?? "Calculation failed.", type: "error" });
      }
    } catch {
      setToast({ message: "Network error. Check connection.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, [inputs, lang]);

  const saveEstimation = async () => {
    if (!inputs.projectTitle?.trim()) {
      setToast({ message: "Enter a project title to save.", type: "warn" });
      return;
    }
    if (!outputs) {
      setToast({ message: "Run the calculation first.", type: "warn" });
      return;
    }
    setSaving(true);
    try {
      const res  = await fetch("/api/estimations/create", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ ...inputs, ...outputs }),
      });
      const data = await res.json();
      if (data.success) {
        setToast({ message: `Saved — ID #${data.estimationId}`, type: "success" });
      } else {
        setToast({ message: data.error ?? "Save failed.", type: "error" });
      }
    } catch {
      setToast({ message: "Network error.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleVoice = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      runCalc(); return;
    }
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = lang === "en" ? "en-US" : "bn-BD";
    rec.start();
    setVoice(true);
    rec.onresult = e => {
      const cmd = e.results[0][0].transcript.toLowerCase();
      if (cmd.includes("calculate") || cmd.includes("estimate") || cmd.includes("হিসাব")) {
        runCalc();
      } else if (cmd.includes("save") || cmd.includes("সংরক্ষণ")) {
        saveEstimation();
      }
    };
    rec.onend = () => setVoice(false);
    rec.onerror = () => setVoice(false);
  };

  return (
    <div className="flex flex-col gap-3">
      {toast && <Toast {...toast} onDone={() => setToast(null)} />}

      {/* YUSRA AI Panel */}
      <section className="glass rounded-2xl p-3 border border-pink-500/20 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(236,72,153,0.04) 0%, rgba(99,102,241,0.04) 100%)" }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[9px] font-black tracking-widest text-pink-400 flex items-center gap-1">
            <Icon d={ICONS.msg} size={11} /> YUSRA COGNITIVE ENGINE v3
          </span>
          <button
            onClick={handleVoice}
            className={`flex items-center gap-1 text-white text-[9px] font-black px-2 py-0.5 rounded active:scale-95 transition-all ${voice ? "listening" : ""}`}
            style={{ background: voice ? "#ef4444" : "#ec4899" }}
          >
            <Icon d={ICONS.mic} size={10} />
            {voice ? "LISTENING" : "VOICE"}
          </button>
        </div>
        <p className="text-[11px] font-mono text-slate-300 leading-relaxed">{aiText}</p>
      </section>

      {/* Estimator Form */}
      <div className="glass rounded-2xl p-3 border border-white/5 flex flex-col gap-2.5">
        <div>
          <label className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">Project Title (for saving)</label>
          <input
            className="qc-input"
            placeholder="e.g. Al-Rayyan Villa Ground Floor"
            value={inputs.projectTitle}
            onChange={e => setField("projectTitle", e.target.value)}
          />
        </div>

        <div>
          <label className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">Scope Type</label>
          <select
            className="qc-input"
            value={inputs.workType}
            onChange={e => setField("workType", e.target.value)}
          >
            {Object.entries(WORK_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <InputRow label="Area (m²)"        name="area"          value={inputs.area}          onChange={setField} />
          <InputRow label="Material / m²"    name="materialCost"  value={inputs.materialCost}  onChange={setField} />
          <InputRow label="Technician / Day" name="techSalary"    value={inputs.techSalary}    onChange={setField} />
          <InputRow label="Labor / Day"      name="laborSalary"   value={inputs.laborSalary}   onChange={setField} />
          <InputRow label="Transport / Day"  name="transport"     value={inputs.transport}      onChange={setField} />
          <InputRow label="Food / Day"       name="food"          value={inputs.food}          onChange={setField} />
          <InputRow label="Housing / Day"    name="accommodation" value={inputs.accommodation} onChange={setField} />
          <InputRow label="Tools / Month"    name="tools"         value={inputs.tools}         onChange={setField} />
          <InputRow label="Supervisor / Day" name="supervisor"    value={inputs.supervisor}    onChange={setField} />
          <InputRow label="Office / Day"     name="office"        value={inputs.office}        onChange={setField} />
          <InputRow label="Depreciation/Day" name="depreciation"  value={inputs.depreciation}  onChange={setField} />
          <InputRow label="Retention / m²"  name="retention"     value={inputs.retention}     onChange={setField} />
          <InputRow label="Gov Cost / m²"   name="gov"           value={inputs.gov}           onChange={setField} />
          <InputRow label="Margin %"         name="margin"        value={inputs.margin}        onChange={setField} highlight />
        </div>

        <button
          onClick={runCalc}
          disabled={loading}
          className="w-full py-2.5 rounded-xl font-black text-xs tracking-widest uppercase active:scale-95 transition-all mt-1 text-white"
          style={{ background: loading ? "#4f46e5" : "linear-gradient(90deg,#6366f1,#ec4899)" }}
        >
          {loading ? "COMPUTING…" : "SIMULATE COST MATRIX"}
        </button>
      </div>

      {/* Results */}
      {outputs && (
        <div className="glass rounded-2xl p-3 border border-indigo-500/25 flex flex-col gap-2">
          <p className="text-[9px] font-black text-indigo-400 tracking-widest uppercase">Project Output Analysis</p>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            {[
              ["Workforce",     `${outputs.totalPeople} Specialists`],
              ["Duration",      `${outputs.daysNeeded} Site Days`],
              ["Labour",        `${outputs.breakdown.laborCosts.toLocaleString()} SAR`],
              ["Logistics",     `${outputs.breakdown.logisticsCosts.toLocaleString()} SAR`],
              ["Indirect",      `${outputs.breakdown.indirectCosts.toLocaleString()} SAR`],
              ["Tooling",       `${outputs.breakdown.toolsCosts.toLocaleString()} SAR`],
              ["Materials",     `${outputs.breakdown.materialsCost.toLocaleString()} SAR`],
              ["Compliance",    `${outputs.breakdown.complianceCosts.toLocaleString()} SAR`],
            ].map(([k, v]) => (
              <div key={k} className="glass p-2 rounded-lg border border-white/5">
                <p className="text-[8px] text-slate-500 uppercase tracking-widest mb-0.5">{k}</p>
                <p className="text-white font-bold text-xs">{v}</p>
              </div>
            ))}
          </div>

          <div className="glass rounded-xl p-2.5 border border-indigo-500/20">
            <p className="text-[8px] text-slate-400 uppercase tracking-widest mb-0.5">Total Outflow</p>
            <p className="text-pink-400 text-base font-black">{outputs.totalOutflow.toLocaleString()} <span className="text-xs font-normal">SAR</span></p>
          </div>

          <div className="rounded-xl p-2.5 border border-emerald-500/25"
            style={{ background: "rgba(204,255,0,0.04)" }}>
            <p className="text-[8px] text-slate-400 uppercase tracking-widest mb-0.5">Recommended Bid</p>
            <p className="font-black text-xl" style={{ color: "#ccff00" }}>
              {outputs.recommendedBid.toLocaleString()} <span className="text-xs font-normal">SAR</span>
            </p>
            <p className="text-[9px] text-slate-500 mt-0.5">Net yield: +{outputs.netYield.toLocaleString()} SAR</p>
          </div>

          <button
            onClick={saveEstimation}
            disabled={saving}
            className="w-full py-2 rounded-xl font-black text-[10px] tracking-widest uppercase active:scale-95 transition-all text-black"
            style={{ background: saving ? "#a3a3a3" : "#ccff00" }}
          >
            {saving ? "SAVING…" : "SAVE TO DATABASE"}
          </button>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// VOUCHERS TAB
// ════════════════════════════════════════════════════════════════
function VouchersTab() {
  const fileRef  = useRef(null);
  const [preview, setPreview]  = useState(null);
  const [file,    setFile]     = useState(null);
  const [form,    setForm]     = useState({ expenseClassification: "Materials", declaredAmount: "", notes: "" });
  const [loading, setLoading]  = useState(false);
  const [toast,   setToast]    = useState(null);
  const [vouchers,setVouchers] = useState([]);
  const [fetching,setFetching] = useState(false);

  const loadVouchers = useCallback(async () => {
    setFetching(true);
    try {
      const res  = await fetch("/api/vouchers/list?limit=20");
      const data = await res.json();
      if (data.success) setVouchers(data.vouchers);
    } catch { /* silent */ }
    finally { setFetching(false); }
  }, []);

  useEffect(() => { loadVouchers(); }, [loadVouchers]);

  const handleFile = e => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!file) { setToast({ message: "Select an image first.", type: "warn" }); return; }
    if (!form.declaredAmount) { setToast({ message: "Enter the voucher amount.", type: "warn" }); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file",                  file);
      fd.append("expenseClassification", form.expenseClassification);
      fd.append("declaredAmount",        form.declaredAmount);
      fd.append("notes",                 form.notes);

      const res  = await fetch("/api/vouchers/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success) {
        setToast({ message: `Voucher #${data.voucherId} uploaded!`, type: "success" });
        setFile(null); setPreview(null);
        setForm({ expenseClassification: "Materials", declaredAmount: "", notes: "" });
        loadVouchers();
      } else {
        setToast({ message: data.error ?? "Upload failed.", type: "error" });
      }
    } catch {
      setToast({ message: "Network error.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {toast && <Toast {...toast} onDone={() => setToast(null)} />}

      {/* Upload card */}
      <div className="glass rounded-2xl p-3 border border-pink-500/15 flex flex-col gap-2">
        <p className="text-[9px] font-black text-pink-400 tracking-widest uppercase">Capture Receipt</p>

        {/* Image preview / picker */}
        <div
          className="w-full rounded-xl border border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer active:border-pink-500 transition-colors overflow-hidden"
          style={{ minHeight: 120, background: "rgba(0,0,0,0.3)" }}
          onClick={() => fileRef.current?.click()}
        >
          {preview
            ? <img src={preview} alt="preview" className="w-full h-32 object-cover rounded-xl" />
            : <>
                <span className="text-2xl mb-1">📷</span>
                <p className="text-[9px] text-slate-500">Tap to capture or select receipt</p>
              </>
          }
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFile} capture="environment" />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[8px] text-slate-500 block mb-0.5 uppercase tracking-widest">Category</label>
            <select className="qc-input" value={form.expenseClassification}
              onChange={e => setForm(p => ({ ...p, expenseClassification: e.target.value }))}>
              {["Materials","Logistics","Payroll","Equipment","Other"].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[8px] text-slate-500 block mb-0.5 uppercase tracking-widest">Amount (SAR)</label>
            <input className="qc-input" type="number" placeholder="0.00"
              value={form.declaredAmount}
              onChange={e => setForm(p => ({ ...p, declaredAmount: e.target.value }))} />
          </div>
        </div>

        <div>
          <label className="text-[8px] text-slate-500 block mb-0.5 uppercase tracking-widest">Notes</label>
          <input className="qc-input" placeholder="Optional description" maxLength={200}
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
        </div>

        <button
          onClick={handleUpload}
          disabled={loading}
          className="w-full py-2 rounded-xl font-black text-[10px] tracking-widest uppercase active:scale-95 transition-all flex items-center justify-center gap-1.5 text-white"
          style={{ background: loading ? "#475569" : "linear-gradient(90deg,#ec4899,#6366f1)" }}
        >
          <Icon d={ICONS.upload} size={11} />
          {loading ? "UPLOADING…" : "UPLOAD TO CLOUDINARY"}
        </button>
      </div>

      {/* Voucher list */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Voucher Ledger</p>
          <button onClick={loadVouchers} className="text-[9px] text-indigo-400 active:opacity-60 flex items-center gap-1">
            <Icon d={ICONS.refresh} size={10} /> Refresh
          </button>
        </div>

        {fetching && <p className="text-[10px] text-slate-500 text-center py-4">Loading…</p>}

        {!fetching && vouchers.length === 0 && (
          <p className="text-[10px] text-slate-500 text-center py-6">No vouchers yet. Upload your first receipt above.</p>
        )}

        {vouchers.map(v => (
          <div key={v.voucher_id} className="glass rounded-xl p-2.5 flex justify-between items-start border border-white/5">
            <div className="flex gap-2 items-start">
              {v.secure_cloudinary_url && (
                <img src={v.secure_cloudinary_url} alt="voucher"
                  className="w-10 h-10 rounded-lg object-cover border border-white/10 flex-shrink-0" />
              )}
              <div>
                <p className="text-xs text-white font-bold">{v.expense_classification}</p>
                <p className="text-[9px] text-slate-500 mt-0.5 max-w-[160px] truncate">{v.contextual_narrative || "—"}</p>
                <p className="text-[8px] text-slate-600 mt-0.5">{new Date(v.recorded_at).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-xs font-black text-indigo-400">{Number(v.declared_monetary_amount).toLocaleString()} SAR</p>
              <div className="mt-1"><StatusBadge state={v.verification_clearance_state} /></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// CREATOR TAB
// ════════════════════════════════════════════════════════════════
function CreatorTab({ user, setUser }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [toast,    setToast]    = useState(null);
  const [queue,    setQueue]    = useState({ estimations: [], vouchers: [] });
  const [fetching, setFetching] = useState(false);

  const loadQueue = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const [eRes, vRes] = await Promise.all([
        fetch("/api/estimations/list?state=Pending+Approval&limit=10"),
        fetch("/api/vouchers/list?state=Pending+Approval&limit=10"),
      ]);
      const [eData, vData] = await Promise.all([eRes.json(), vRes.json()]);
      setQueue({
        estimations: eData.success ? eData.estimations : [],
        vouchers:    vData.success ? vData.vouchers    : [],
      });
    } catch { /* silent */ }
    finally { setFetching(false); }
  }, [user]);

  useEffect(() => { loadQueue(); }, [loadQueue]);

  const handleLogin = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res  = await fetch("/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setToast({ message: `Welcome back, ${data.user.name}`, type: "success" });
      } else {
        setToast({ message: data.error ?? "Login failed.", type: "error" });
      }
    } catch {
      setToast({ message: "Network error.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const approveAction = async (type, id, action) => {
    const endpoint = type === "estimation" ? "/api/estimations/approve" : "/api/vouchers/approve";
    try {
      const res  = await fetch(endpoint, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (data.success) {
        setToast({ message: `${action === "approve" ? "Approved" : "Rejected"} successfully.`, type: action === "approve" ? "success" : "warn" });
        loadQueue();
      } else {
        setToast({ message: data.error ?? "Action failed.", type: "error" });
      }
    } catch {
      setToast({ message: "Network error.", type: "error" });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {toast && <Toast {...toast} onDone={() => setToast(null)} />}

      {/* Login form */}
      {!user && (
        <div className="glass rounded-2xl p-3 border border-amber-500/15">
          <p className="text-[9px] font-black text-amber-400 tracking-widest uppercase flex items-center gap-1 mb-2">
            <Icon d={ICONS.lock} size={10} /> Creator Verification Required
          </p>
          <form onSubmit={handleLogin} className="flex flex-col gap-2">
            <input className="qc-input" type="email" placeholder="Creator email" required
              value={email} onChange={e => setEmail(e.target.value)} />
            <input className="qc-input" type="password" placeholder="Password (min 8 characters)" required
              value={password} onChange={e => setPassword(e.target.value)} />
            <button type="submit" disabled={loading}
              className="w-full py-2 rounded-xl font-black text-[10px] tracking-widest uppercase active:scale-95 transition-all text-black"
              style={{ background: loading ? "#a3a3a3" : "#f59e0b" }}>
              {loading ? "VERIFYING…" : "SIGN IN AS CREATOR"}
            </button>
          </form>
          <p className="text-[8px] text-slate-600 mt-2 text-center">
            Session is secured via an httpOnly cookie. Credentials are verified server-side only.
          </p>
        </div>
      )}

      {/* Creator dashboard */}
      {user && (
        <>
          <div className="glass rounded-2xl p-3 border border-emerald-500/20"
            style={{ background: "rgba(204,255,0,0.03)" }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[8px] text-slate-500 uppercase tracking-widest">Signed in as</p>
                <p className="text-sm font-black" style={{ color: "#ccff00" }}>✓ {user.name}</p>
                <p className="text-[9px] text-slate-500">{user.email} · {user.role}</p>
              </div>
              <button onClick={handleLogout}
                className="text-[9px] font-bold text-slate-400 border border-white/10 px-2 py-1 rounded active:scale-95">
                Sign Out
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pending Approvals</p>
            <button onClick={loadQueue} className="text-[9px] text-indigo-400 flex items-center gap-1 active:opacity-60">
              <Icon d={ICONS.refresh} size={10} /> Refresh
            </button>
          </div>

          {fetching && <p className="text-[10px] text-slate-500 text-center py-4">Loading queue…</p>}

          {/* Estimation queue */}
          {queue.estimations.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Estimations</p>
              {queue.estimations.map(e => (
                <div key={e.estimation_id} className="glass rounded-xl p-2.5 border border-white/5">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs text-white font-bold truncate max-w-[180px]">{e.project_identifier_slug}</p>
                      <p className="text-[9px] text-slate-500">{e.execution_scope_type} · {Number(e.metric_surface_area).toLocaleString()} m²</p>
                      <p className="text-[9px] text-indigo-400 font-bold mt-0.5">
                        Bid: {Number(e.recommended_market_bid).toLocaleString()} SAR
                      </p>
                    </div>
                    <StatusBadge state={e.ledger_approval_state} />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => approveAction("estimation", e.estimation_id, "approve")}
                      className="flex-1 py-1 rounded-lg text-[9px] font-black uppercase active:scale-95 text-black flex items-center justify-center gap-1"
                      style={{ background: "#ccff00" }}>
                      <Icon d={ICONS.check} size={9} /> Approve
                    </button>
                    <button onClick={() => approveAction("estimation", e.estimation_id, "reject")}
                      className="flex-1 py-1 rounded-lg text-[9px] font-black uppercase active:scale-95 text-white flex items-center justify-center gap-1"
                      style={{ background: "#ef4444" }}>
                      <Icon d={ICONS.x} size={9} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Voucher queue */}
          {queue.vouchers.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[8px] font-black text-pink-400 uppercase tracking-widest">Vouchers</p>
              {queue.vouchers.map(v => (
                <div key={v.voucher_id} className="glass rounded-xl p-2.5 border border-white/5 flex gap-2">
                  {v.secure_cloudinary_url && (
                    <img src={v.secure_cloudinary_url} alt="" className="w-12 h-12 rounded-lg object-cover border border-white/10 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white font-bold">{v.expense_classification}</p>
                    <p className="text-[9px] text-indigo-400 font-bold">{Number(v.declared_monetary_amount).toLocaleString()} SAR</p>
                    <p className="text-[8px] text-slate-500 truncate">{v.contextual_narrative || "—"}</p>
                    <div className="flex gap-2 mt-1.5">
                      <button onClick={() => approveAction("voucher", v.voucher_id, "approve")}
                        className="flex-1 py-0.5 rounded text-[8px] font-black uppercase active:scale-95 text-black"
                        style={{ background: "#ccff00" }}>✓ Approve</button>
                      <button onClick={() => approveAction("voucher", v.voucher_id, "reject")}
                        className="flex-1 py-0.5 rounded text-[8px] font-black uppercase active:scale-95 text-white"
                        style={{ background: "#ef4444" }}>✕ Reject</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!fetching && queue.estimations.length === 0 && queue.vouchers.length === 0 && (
            <p className="text-[10px] text-slate-500 text-center py-6">No items pending approval.</p>
          )}
        </>
      )}
    </div>
  );
}

// ── Voice speech synthesis ────────────────────────────────────
function speakText(text, lang) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang  = lang === "en" ? "en-US" : "bn-BD";
  u.pitch = 1.05;
  u.rate  = 1.0;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

// ════════════════════════════════════════════════════════════════
// ROOT PAGE
// ════════════════════════════════════════════════════════════════
export default function HomePage() {
  const [lang,      setLang]      = useState("en");
  const [activeTab, setActiveTab] = useState("estimator");
  const [user,      setUser]      = useState(null);

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const tabIcons = { estimator: ICONS.sliders, vouchers: ICONS.file, creator: ICONS.shield };
  const tabLabels = { estimator: "Matrix", vouchers: "Ledger", creator: "Creator" };

  return (
    <div className="qc-bg qc-grid scanlines min-h-screen text-slate-100 select-none flex flex-col">

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 glass border-b border-white/8 px-4 py-2.5 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-black tracking-widest text-white flex items-center gap-1.5">
            <span className="text-indigo-400 qc-pulse">
              <Icon d={ICONS.cpu} size={13} />
            </span>
            QUANTUM CUBE
          </h1>
          <p className="text-[8px] font-bold text-indigo-400 tracking-wider">EAY QUANTUM TECHNOLOGY · v3.0</p>
        </div>
        <div className="flex items-center gap-2">
          {user && (
            <span className="text-[8px] font-black px-2 py-0.5 rounded-full border border-amber-500/40"
              style={{ background: "rgba(245,158,11,0.1)", color: "#f59e0b" }}>
              CREATOR
            </span>
          )}
          <button
            onClick={() => setLang(l => l === "en" ? "bn" : "en")}
            className="text-[9px] font-black border border-indigo-500/50 text-indigo-300 px-2 py-0.5 rounded active:scale-95 transition-all"
            style={{ background: "rgba(99,102,241,0.08)" }}
          >
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 w-full max-w-phone mx-auto px-3 pt-3 pb-28 flex flex-col gap-3">

        {/* Tab nav */}
        <nav className="glass rounded-xl p-0.5 border border-white/5 flex">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 rounded-lg font-black text-[10px] tracking-wider uppercase transition-all flex items-center justify-center gap-1 ${
                activeTab === tab ? "text-white shadow-md" : "text-slate-500"
              }`}
              style={activeTab === tab ? { background: "linear-gradient(135deg,#6366f1,#ec4899)" } : {}}
            >
              <Icon d={tabIcons[tab]} size={11} />
              {tabLabels[tab]}
            </button>
          ))}
        </nav>

        {/* Tab panels */}
        {activeTab === "estimator" && <EstimatorTab lang={lang} />}
        {activeTab === "vouchers"  && <VouchersTab />}
        {activeTab === "creator"   && <CreatorTab user={user} setUser={setUser} />}
      </main>

      {/* ── Footer ── */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 safe-bottom glass border-t border-white/5 px-4 py-2 flex items-center justify-between max-w-phone mx-auto">
        <div>
          <p className="text-[8px] font-black tracking-widest text-white">QUANTUM CUBE // v3.0.0</p>
          <p className="text-[7px] text-slate-600">© 2026 EAY QUANTUM TECHNOLOGY</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] text-indigo-400 font-bold">Mohammad Maynul Hasan Shaon</p>
          <p className="text-[7px] text-pink-400">YUSRA COGNITIVE ENGINE</p>
        </div>
      </footer>
    </div>
  );
}
