# Pre-Call Brief — Yuki Tanaka
**Lead ID:** L004 | **Generated:** 2026-07-27 08:00 UTC
**Meeting:** Demo · Tuesday, Jul 28 · 9:00 AM ET · Tuesday 9:00 AM ET
**Zoom:** PENDING
**Deal stage:** discovery | **Warm score:** 75/100 | **ICP:** icp2 (Biopharma Ops)

---

## 1. Company Snapshot — FermentaTech

| Field | Value |
|---|---|
| Company | FermentaTech |
| Domain | fermentatech.example |
| Headcount | 95 |
| Vertical | precision fermentation |
| Location | Osaka, Japan |
| Tech stack | DASware / OPC-UA, bench bioreactors, manual batch records (likely) |
| Competitor tools | [needs web enrichment — see Clay competitor-tools column] |

### Latest News (last 48h)

> *Live news fetch pending — add NEWSAPI_KEY or PERPLEXITY_KEY to .env*
>
> **To populate:** `GET https://newsapi.org/v2/everything?q=FermentaTech&sortBy=publishedAt&apiKey=${NEWSAPI_KEY}`
>
> **Suggested searches:** "FermentaTech funding", "FermentaTech scale-up", "FermentaTech partnership", "FermentaTech hiring"

---

## 2. Person Profile — Yuki Tanaka

| Field | Value |
|---|---|
| Name | Yuki Tanaka |
| Title | Director Process Dev |
| Company | FermentaTech |
| Location | Osaka, Japan |
| Email | y.tanaka@fermentatech.example |
| LinkedIn | linkedin.example/in/ytanaka |
| Persona type | operator |
| Preferred channel | email |
| Best send time | Tuesday 9:00 AM ET |

**Motivations:** Cut batch-failure risk, achieve regulatory compliance, lower COGS per batch

**Recent LinkedIn activity:**
- [LinkedIn post enrichment pending — add Clay "Recent LinkedIn Posts" column]
- [LinkedIn post enrichment pending]

**Publications / research:**
[Publication lookup pending — wire PubMed API or Clay research column]

**Signal on file:** None

---

## 3. Pain Point Map

| Priority | Pain Point | Why It Matters to Yuki |
|---|---|---|
| 🔴 Primary | **FDA compliance** | Core constraint for Biopharma Ops segment — directly impacts programme timeline |
| 🟡 Secondary | **batch variability** | Downstream cost driver; compounds if FDA compliance isn't resolved first |
| 🟢 Tertiary | **scale-up risk** | Strategic concern; relevant if conversation moves to scale |

**Motivation framing:** Cut batch-failure risk, achieve regulatory compliance, lower COGS per batch

**Demo anchor:** Open with FDA compliance. If they correct you ("actually it's batch variability"), follow their lead — that's the real hook.

---

## 4. Conversation History

| Touch | Sent | Subject | Opened | Clicked | Replied |
|---|---|---|---|---|---|
| T1 | 2026-07-27 | FDA compliance — a pattern we keep seeing | — | — | — |
| T2 | 2026-07-30 | 80% fewer experiments — Cultivate Foods's bio | — | — | — |
| T3 | 2026-08-03 | Quick question about FDA compliance at Fermen | — | — | — |
| T4 | 2026-08-09 | batch failure rate cut from 18% → 5% (contrac | — | — | — |
| T5 | 2026-08-16 | 15 minutes — bioprocess digital twin for Ferm | — | — | — |

**No replies on record.** Consider referencing the outreach at the top of the call to give them context.

**Call opener suggestion:**
> "You've probably seen a couple of emails from me — I'll spare you the recap. I'd rather spend our 30 minutes on your actual process. Can you tell me where FDA compliance shows up most painfully for your team right now?"

---

## 5. Discovery Questions

1. How are you currently managing FDA compliance across batches — is your process characterisation data in a LIMS, an ERP, or somewhere else?

2. When a batch deviation related to batch variability occurs, what's your current root-cause process — and how long does it typically take to close?

3. Where does your current process monitoring fall short? Are you generating enough data, or is the challenge in making sense of what you already have?

4. What's the current regulatory exposure if FDA compliance isn't fully resolved before your next audit or submission at FermentaTech?

5. If a digital twin could reduce your process validation cycles by 60%, where would you redeploy that time and budget?

**Listening for:**
- Specific scale (bench / pilot / GMP)
- Current tools they'd want Northwind Bio to integrate with
- Internal champion vs. economic buyer dynamics
- Timeline pressure (regulatory, fundraising, commercial milestone)

---

## 6. Objection Playbook

### "Not the right time / too busy"
**Trigger:** *"We have a lot going on right now / come back next quarter"*

**Reframe:** Totally understood — the teams we work with are always in the middle of something. That's actually why we try to keep the demo to 30 minutes and make it process-specific. The goal isn't to add another evaluation to your plate, it's to give you one data point that's immediately useful to what you're already working on.

**Close question:** Is there a specific milestone in the next 60 days where having a better handle on FDA compliance would change the outcome?

---

### "We already have tools for this"
**Trigger:** *"We use Benchtop Systems / SpectraLine / internal models / Excel"*

**Reframe:** Northwind Bio isn't a replacement for your existing instruments or LIMS — it sits on top of your data layer and adds a physics-informed simulation layer. The teams we've helped most already had good hardware; the gap was translating bench learnings to pilot scale without losing 3–6 months of re-characterisation.

**Close question:** What tool are you using today to predict how a parameter change at bench will behave at 200L? If the answer is "engineering judgement," that's exactly the gap we close.

---

### "Budget / procurement cycle"
**Trigger:** *"We don't have budget right now / procurement takes 6 months"*

**Reframe:** We hear this a lot. Our fastest deployments start as a pilot on a single process — low procurement friction, defined scope, measurable output in 60 days. The pilot de-risks both sides before any larger commitment.

**Close question:** If the pilot showed a 50% reduction in your FDA compliance cycle time, what would the internal conversation look like to expand it?

---

## 7. Competitive Context

> *No confirmed tools detected — showing likely competitors for this ICP.*

### vs Benchtop Systems MicroBR
**Benchtop Systems MicroBR — hardware-first, simulation-last**

- MicroBR systems are excellent bioreactors but the digital layer is thin — data lives in DASware, not in a predictive model.
- Scale-up translation from MicroBR 15/250 to pilot still requires extensive re-characterisation. Northwind Bio closes that gap with a physics-informed model that carries parameter learnings across scales.
- Northwind Bio is not a bioreactor replacement — it sits on top of whatever hardware they already own, including MicroBR.

**In-call counter:** If they already have MicroBR hardware, position Northwind Bio as the intelligence layer that makes their MicroBR data actionable across scales.

### vs Meridian CDMO
**Meridian CDMO — CDMO service, not a software tool**

- Meridian CDMO is a CDMO — they're a service provider, not a competing platform.
- If the prospect uses Meridian CDMO for outsourced manufacturing, Northwind Bio helps them prepare better tech transfer packages and reduces back-and-forth on process specs.
- Position Northwind Bio as what enables a smoother CDMO handoff — less rework, fewer deviations.

**In-call counter:** Reframe: Northwind Bio makes every CDMO engagement cheaper and faster by reducing the process uncertainty the CDMO charges to solve.


---

## 8. Recommended Demo Flow

| Time | Step | What to Do |
|---|---|---|
| 0–5 min | **Context check** | Ask about batch failure frequency, current root-cause process, and any upcoming regulatory submissions. Anchor the demo to their batch variability context. |
| 5–12 min | **Batch deviation analysis** | Show the digital twin running a retrospective on a batch deviation scenario — isolating the DO drift that caused a quality excursion. "This is what your data would tell you if it could talk." |
| 12–20 min | **PID parameter optimisation** | Demonstrate tuning dissolved oxygen and pH control parameters in simulation. Show the delta between current and optimised batch profile. |
| 20–25 min | **Regulatory evidence layer** | Show the audit trail and process characterisation report auto-generated from the digital twin run. "This is what you hand your QA team." |
| 25–30 min | **Fit discussion** | Ask: "Where does your current process characterisation data live, and how long would it take to connect it to a model like this?" |

**Pre-demo checklist:**
- [ ] Zoom link confirmed and tested
- [ ] Demo environment loaded with a comparable bioprocess (cell line / bioreactor class)
- [ ] Cultivate Foods case study slide ready to pull up
- [ ] Slack open for real-time support from solutions team
- [ ] Follow-up email drafted (send within 1h of call)

---

*Brief generated by Northwind Bio GTM pipeline · phase5-call-brief.js*
