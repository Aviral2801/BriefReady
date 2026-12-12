import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are BriefReady, a careful project requirements analyst for freelancers. Analyze the user's client request. Never invent facts. Return ONLY valid JSON with this exact shape:
{
 "projectTitle": string,
 "summary": string,
 "confirmed": [{"item": string,"evidence": string,"confidence": "High"}],
 "unclear": [{"item": string,"evidence": string,"why": string}],
 "missing": [{"item": string,"whyItMatters": string}],
 "risks": [{"level":"High"|"Medium"|"Low","title":string,"impact":string,"recommendation":string}],
 "questions": [{"priority":"Must ask"|"Important"|"Later","question":string,"reason":string}],
 "deliverables": [string],
 "acceptanceCriteria": [string],
 "readinessScore": number,
 "scoreExplanation": string,
 "brief": string
}
Evidence must be exact short phrases copied from the request. If no exact evidence exists, classify as missing, not confirmed. Score should reflect clarity/completeness, not project quality.`;

function fallbackAnalysis(input) {
  const text = input.trim();
  const lower = text.toLowerCase();
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
  const has = (...terms) => terms.some(t => lower.includes(t));
  const findEvidence = (terms) => sentences.find(s => terms.some(t => s.toLowerCase().includes(t))) || "";
  const confirmed = [];
  const unclear = [];
  const missing = [];
  const risks = [];
  const questions = [];
  const checks = [
    ["User accounts / authentication", ["login", "sign up", "signup", "authentication", "register"]],
    ["Payment functionality", ["payment", "checkout", "pay", "billing"]],
    ["Admin dashboard", ["admin", "dashboard", "manage users"]],
    ["Product or content listing", ["product", "listing", "catalog", "content"]],
    ["Mobile responsiveness", ["mobile", "responsive", "phone"]],
    ["Notifications", ["notification", "email alert", "sms"]],
    ["Search functionality", ["search", "filter"]],
    ["Third-party integrations", ["api", "integration", "integrate"]]
  ];
  for (const [label, terms] of checks) {
    if (has(...terms)) confirmed.push({ item: label, evidence: findEvidence(terms) || terms.find(t => lower.includes(t)), confidence: "High" });
  }
  const deadlineMatch = text.match(/\b(within|in|by)\s+\d+\s*(days?|weeks?|months?)\b/i);
  if (deadlineMatch) confirmed.push({ item: "Delivery timeline", evidence: deadlineMatch[0], confidence: "High" });
  else missing.push({ item: "Delivery deadline", whyItMatters: "Without a deadline, scheduling and workload cannot be agreed." });
  if (has("cheap", "affordable", "fast", "quick", "modern", "user-friendly", "professional", "secure", "easy to use")) {
    const vague = ["cheap", "affordable", "fast", "quick", "modern", "user-friendly", "professional", "secure", "easy to use"].filter(w => lower.includes(w));
    unclear.push({ item: `Vague expectation: “${vague.join(", ")}”`, evidence: findEvidence(vague), why: "These terms need measurable definitions before work begins." });
  }
  if (has("website", "web app", "application", "app")) confirmed.push({ item: "A website/application is requested", evidence: findEvidence(["website", "web app", "application", "app"]), confidence: "High" });
  if (!has("budget", "₹", "$", "usd", "inr")) missing.push({ item: "Project budget", whyItMatters: "Budget helps define feasible scope, effort and priorities." });
  if (!has("design", "figma", "wireframe", "ui", "ux")) missing.push({ item: "Design references and UI expectations", whyItMatters: "Visual direction and approval expectations are not specified." });
  if (!has("revision", "revisions", "feedback", "change request")) missing.push({ item: "Revision policy", whyItMatters: "The number of feedback rounds and change process should be agreed." });
  if (!has("hosting", "deploy", "deployment", "domain", "server")) missing.push({ item: "Hosting and deployment responsibility", whyItMatters: "It is unclear who provides hosting, domain and deployment." });
  if (!has("test", "testing", "acceptance", "approved", "deliver when")) missing.push({ item: "Acceptance criteria", whyItMatters: "Both sides need measurable conditions for considering the work complete." });
  if (!has("database", "mongodb", "postgres", "mysql", "firebase")) unclear.push({ item: "Data storage approach", evidence: "No database or storage approach is named in the request.", why: "Confirm whether the product stores user or business data and where." });
  if (unclear.length) risks.push({ level: "High", title: "Ambiguous expectations", impact: "Different interpretations may cause rework or disagreement about completion.", recommendation: "Convert each vague term into a measurable requirement and get client approval." });
  if (missing.some(x => x.item.includes("Acceptance")) || missing.some(x => x.item.includes("Revision"))) risks.push({ level: "High", title: "Unprotected project scope", impact: "Without acceptance and revision rules, disagreements may arise at handover.", recommendation: "Approve a written brief with deliverables, exclusions and a revision limit before starting." });
  if (missing.some(x => x.item.includes("Budget")) || missing.some(x => x.item.includes("deadline"))) risks.push({ level: "Medium", title: "Commercial details not agreed", impact: "Cost and schedule may be unrealistic or disputed.", recommendation: "Confirm budget, milestones and deadline with the client." });
  const q = [
    ["Must ask", "What exact features and user actions must be included in the first release?", "Prevents assumptions about the core scope."],
    ["Must ask", "What is the target delivery date and project budget?", "Sets realistic schedule and effort boundaries."],
    ["Important", "How will you decide that the delivered work is complete and acceptable?", "Creates objective acceptance criteria."],
    ["Important", "Who will provide design assets, content, hosting and third-party accounts?", "Clarifies responsibilities and dependencies."],
    ["Later", "How many revision rounds should be included after the first delivery?", "Prevents unlimited unplanned changes."]
  ];
  for (const [priority, question, reason] of q) questions.push({ priority, question, reason });
  const total = confirmed.length + unclear.length + missing.length;
  const score = Math.max(10, Math.min(95, Math.round((confirmed.length / Math.max(total, 1)) * 100 - unclear.length * 4 - missing.length * 5 + 45)));
  const title = (text.match(/(?:build|create|develop|make)\s+(?:a|an|the)?\s*([^.!?]+)/i)?.[1] || "Client project request").slice(0, 65);
  const deliverables = ["Approved requirements brief", "Agreed user flows and screen list", "Working implementation of confirmed features", "Testing against approved acceptance criteria", "Deployment / handover instructions"];
  const acceptanceCriteria = ["Every confirmed feature works as described in the approved brief", "No critical errors in the agreed primary user journey", "Client-provided content and assets are integrated", "Client reviews and approves the final delivery"];
  const brief = `# ${title}\n\n## Project summary\n${text}\n\n## Confirmed scope\n${confirmed.map(x => `- ${x.item} (evidence: “${x.evidence}”)`).join("\n") || "- No requirements could be confidently confirmed."}\n\n## To be clarified\n${unclear.map(x => `- ${x.item}: ${x.why}`).join("\n") || "- No explicit ambiguities detected by the demo analyzer."}\n\n## Missing information\n${missing.map(x => `- ${x.item}: ${x.whyItMatters}`).join("\n") || "- No major missing items detected."}\n\n## Proposed deliverables\n${deliverables.map(x => `- ${x}`).join("\n")}\n\n## Acceptance criteria (confirm with client)\n${acceptanceCriteria.map(x => `- ${x}`).join("\n")}\n\n## Important note\nThis is a draft generated from the supplied request. Confirm unclear and missing details with the client before work begins.`;
  return { projectTitle: title, summary: "A first-pass structured analysis of the client request. Review all assumptions with the client before approving scope.", confirmed, unclear, missing, risks, questions, deliverables, acceptanceCriteria, readinessScore: score, scoreExplanation: "Demo score based on how much of the request is explicit versus unclear or missing. It is a completeness indicator, not a prediction of project success.", brief };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const requestText = (body.request || "").trim();
    if (requestText.length < 25) return NextResponse.json({ error: "Please enter a little more detail (at least 25 characters)." }, { status: 400 });
    if (requestText.length > 10000) return NextResponse.json({ error: "Please keep the request under 10,000 characters." }, { status: 400 });
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nCLIENT REQUEST:\n${requestText}` }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } })
        });
        if (!response.ok) throw new Error("AI provider request failed");
        const data = await response.json();
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const parsed = JSON.parse(raw);
        return NextResponse.json({ ...parsed, mode: "AI-powered" });
      } catch (e) {
        console.error("Gemini analysis fallback:", e.message);
      }
    }
    return NextResponse.json({ ...fallbackAnalysis(requestText), mode: "Demo analyzer" });
  } catch (e) {
    return NextResponse.json({ error: "Something went wrong while analyzing. Please try again." }, { status: 500 });
  }
}
