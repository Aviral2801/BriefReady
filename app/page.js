"use client";
import { useState } from "react";

const SAMPLE = "I need an e-commerce website for my clothing business. Users should be able to create an account, browse products, search by category and pay online. I also need an admin dashboard to manage products and orders. The website should be modern, fast and easy to use. Please complete it within 30 days.";

function Tag({ children, tone = "gray" }) { return <span className={`tag ${tone}`}>{children}</span>; }
function Section({ title, count, tone, children, empty }) { return <section className="result-section"><div className="section-head"><div className="section-title"><span className={`dot ${tone}`} />{title}</div><Tag tone={tone}>{count}</Tag></div>{children || <p className="empty">{empty || "Nothing identified."}</p>}</section>; }

export default function Home() {
  const [request, setRequest] = useState("");
  const [data, setData] = useState(null);
  const [brief, setBrief] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");
  const [copied, setCopied] = useState(false);

  async function analyze() {
    setLoading(true); setError(""); setData(null);
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Analysis failed");
      setData(json); setBrief(json.brief || ""); setTab("overview");
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function copy(text) { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setError("Clipboard access failed. Please select and copy the text manually."); } }
  function downloadBrief() { const blob = new Blob([brief], { type: "text/markdown;charset=utf-8" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "briefready-project-brief.md"; a.click(); URL.revokeObjectURL(url); }

  return <main>
    <nav className="nav"><a className="brand" href="#top"><span className="brand-mark">B</span> briefready</a><div className="nav-right"><span className="nav-pill"><span className="live-dot"/> AI project clarity</span><a href="#how" className="nav-link">How it works</a></div></nav>
    <div id="top" className="hero wrap"><div className="eyebrow"><span className="spark">✳</span> FOR FREELANCERS & SMALL TEAMS</div><h1>Turn vague requests into<br/><span>crystal-clear projects.</span></h1><p className="hero-copy">Stop guessing what clients mean. BriefReady finds what's confirmed, what's unclear, and what's missing — before the work begins.</p>
      <div className="trust-row"><span>✦ Evidence-backed requirements</span><span>✦ Scope risk detection</span><span>✦ Client-ready brief</span></div>
    </div>
    <div className="workspace wrap">
      <div className="input-card"><div className="card-top"><div><div className="step-label">STEP 01 <span>·</span> PROJECT REQUEST</div><h2>What did your client ask for?</h2><p>Paste the original message. Keep the wording exactly as you received it.</p></div><div className="input-icon">⌘</div></div>
        <textarea value={request} onChange={e => setRequest(e.target.value)} placeholder="Example: I need a website for my business. It should be modern and easy to use..." maxLength={10000}/>
        <div className="input-bottom"><span className="char-count">{request.length.toLocaleString()} / 10,000 characters</span><button className="sample-btn" onClick={() => setRequest(SAMPLE)}>↳ Try a sample request</button></div>
        {error && <div className="error">{error}</div>}
        <button className="analyze-btn" onClick={analyze} disabled={loading || request.trim().length < 25}>{loading ? <><span className="spinner"/> Analyzing your request...</> : <>Analyze project requirements <span>→</span></>}</button>
        <div className="privacy-note"><span>▣</span> Your request is analyzed to create this brief. Don't paste passwords or sensitive payment details.</div>
      </div>
      {loading && <div className="loading-card"><div className="loader-orb">✳</div><h3>Making sense of the scope</h3><p>Identifying requirements, ambiguity and missing details...</p><div className="loading-line"><i/></div></div>}
      {data && <div id="results" className="results">
        <div className="results-heading"><div><div className="step-label">STEP 02 <span>·</span> YOUR ANALYSIS</div><h2>Here's what we found.</h2><p>{data.summary}</p></div><Tag tone="blue">{data.mode}</Tag></div>
        <div className="score-grid"><div className="score-card"><div className="score-label">PROJECT READINESS</div><div className="score-number">{data.readinessScore}<small>/100</small></div><div className="score-track"><i style={{width: `${data.readinessScore}%`}}/></div><p>{data.scoreExplanation}</p></div><div className="metric-card green"><span className="metric-symbol">✓</span><strong>{data.confirmed?.length || 0}</strong><span>Confirmed</span></div><div className="metric-card amber"><span className="metric-symbol">?</span><strong>{data.unclear?.length || 0}</strong><span>Unclear</span></div><div className="metric-card red"><span className="metric-symbol">＋</span><strong>{data.missing?.length || 0}</strong><span>Missing</span></div></div>
        <div className="tabs"><button className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>Requirement analysis</button><button className={tab === "risks" ? "active" : ""} onClick={() => setTab("risks")}>Scope risks <span>{data.risks?.length || 0}</span></button><button className={tab === "questions" ? "active" : ""} onClick={() => setTab("questions")}>Client questions</button><button className={tab === "brief" ? "active" : ""} onClick={() => setTab("brief")}>Project brief</button></div>
        {tab === "overview" && <div className="analysis-grid">
          <Section title="Confirmed requirements" count={data.confirmed?.length || 0} tone="green" empty="No requirements could be confidently confirmed.">{data.confirmed?.map((x,i)=><div className="finding" key={i}><div className="finding-title">{x.item}<Tag tone="green">{x.confidence || "High"}</Tag></div><div className="evidence"><span>“</span>{x.evidence}<span>”</span></div></div>)}</Section>
          <Section title="Unclear requirements" count={data.unclear?.length || 0} tone="amber" empty="No explicit ambiguities detected.">{data.unclear?.map((x,i)=><div className="finding" key={i}><div className="finding-title">{x.item}</div><div className="evidence amber-evidence">“{x.evidence}”</div><p className="finding-desc">{x.why}</p></div>)}</Section>
          <Section title="Missing information" count={data.missing?.length || 0} tone="red" empty="No major missing items detected.">{data.missing?.map((x,i)=><div className="finding" key={i}><div className="finding-title">{x.item}</div><p className="finding-desc">{x.whyItMatters}</p></div>)}</Section>
        </div>}
        {tab === "risks" && <div className="panel-list">{data.risks?.length ? data.risks.map((x,i)=><div className="risk-card" key={i}><div className="risk-top"><Tag tone={x.level === "High" ? "red" : x.level === "Medium" ? "amber" : "green"}>{x.level} risk</Tag><strong>{x.title}</strong></div><p>{x.impact}</p><div className="recommend"><b>Recommended action</b><br/>{x.recommendation}</div></div>) : <p className="empty">No scope risks detected.</p>}</div>}
        {tab === "questions" && <div className="panel-list"><div className="panel-intro">Ask these questions before committing to the scope. Start with the highest-priority items.</div>{data.questions?.map((x,i)=><div className="question-card" key={i}><div className="question-num">{String(i+1).padStart(2,"0")}</div><div className="question-content"><Tag tone={x.priority === "Must ask" ? "red" : x.priority === "Important" ? "amber" : "gray"}>{x.priority}</Tag><strong>{x.question}</strong><p>{x.reason}</p></div></div>)}<button className="outline-btn" onClick={() => copy((data.questions || []).map((q,i)=>`${i+1}. [${q.priority}] ${q.question}\n   ${q.reason}`).join("\n\n"))}>{copied ? "Copied!" : "Copy all questions ↗"}</button></div>}
        {tab === "brief" && <div className="brief-panel"><div className="brief-toolbar"><div><b>Editable project brief</b><p>Review and refine this draft before sharing it with your client.</p></div><div className="brief-actions"><button className="outline-btn" onClick={() => copy(brief)}>{copied ? "Copied!" : "Copy brief"}</button><button className="dark-btn" onClick={downloadBrief}>↓ Download .md</button></div></div><textarea className="brief-editor" value={brief} onChange={e => setBrief(e.target.value)}/><div className="brief-foot">✦ This is a draft. Confirm all unclear and missing details with the client before approving scope.</div></div>}
        <div className="next-step"><div><div className="next-icon">✦</div><div><strong>Clarity before commitment.</strong><p>Get client agreement on this brief before work begins.</p></div></div><button onClick={() => setTab("brief")}>Review project brief →</button></div>
      </div>}
    </div>
    <section id="how" className="how wrap"><div className="eyebrow">A BETTER WAY TO START</div><h2>Less back-and-forth.<br/><span>More work that goes right.</span></h2><div className="how-grid"><div><b>01</b><h3>Bring the request</h3><p>Paste the client's original message — no formatting required.</p></div><div><b>02</b><h3>Find the gaps</h3><p>Separate facts from ambiguity and uncover missing decisions.</p></div><div><b>03</b><h3>Agree on scope</h3><p>Turn the analysis into a brief both sides can understand.</p></div></div></section>
    <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">B</span> briefready</a><span>From unclear requests to protected projects.</span><span>Built for better project starts ✦</span></footer>
  </main>;
}
