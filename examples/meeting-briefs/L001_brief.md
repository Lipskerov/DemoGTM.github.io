# Pre-Call Brief — Sarah Chen
**Lead ID:** L001 | **Generated:** 2026-07-27 08:00 UTC
**Meeting:** Demo · Tuesday, Jul 28 · 9:00 AM ET · Tuesday 9:00 AM ET
**Zoom:** PENDING
**Deal stage:** discovery | **Warm score:** 100/100 | **ICP:** icp1 (Cell Cultivators)

---

## 1. Company Snapshot — CellarBio

| Field | Value |
|---|---|
| Company | CellarBio |
| Domain | cellarbio.example |
| Headcount | 45 |
| Vertical | cultivated meat |
| Location | Boston, USA |
| Tech stack | DASware / OPC-UA, bench bioreactors, manual batch records (likely) |
| Competitor tools | [needs web enrichment — see Clay competitor-tools column] |

### Latest News (last 48h)

> *Live news fetch pending — add NEWSAPI_KEY or PERPLEXITY_KEY to .env*
>
> **To populate:** `GET https://newsapi.org/v2/everything?q=CellarBio&sortBy=publishedAt&apiKey=${NEWSAPI_KEY}`
>
> **Suggested searches:** "CellarBio funding", "CellarBio scale-up", "CellarBio partnership", "CellarBio hiring"

---

## 2. Person Profile — Sarah Chen

| Field | Value |
|---|---|
| Name | Sarah Chen |
| Title | Head of R&D |
| Company | CellarBio |
| Location | Boston, USA |
| Email | s.chen@cellarbio.example |
| LinkedIn | linkedin.example/in/schen |
| Persona type | researcher |
| Preferred channel | email |
| Best send time | Tuesday 9:00 AM ET |

**Motivations:** Reduce experiment cycles, advance scientific rigor, publish findings faster

**Recent LinkedIn activity:**
- [LinkedIn post enrichment pending — add Clay "Recent LinkedIn Posts" column]
- [LinkedIn post enrichment pending]

**Publications / research:**
[Publication lookup pending — wire PubMed API or Clay research column]

**Signal on file:** Yes — Series A $8M (2024-10-15)

---

## 3. Pain Point Map

| Priority | Pain Point | Why It Matters to Sarah |
|---|---|---|
| 🔴 Primary | **scale-up failure** | Core constraint for Cell Cultivators segment — directly impacts programme timeline |
| 🟡 Secondary | **trial-and-error cost** | Downstream cost driver; compounds if scale-up failure isn't resolved first |
| 🟢 Tertiary | **slow dev cycles** | Strategic concern; relevant if conversation moves to scale |

**Motivation framing:** Reduce experiment cycles, advance scientific rigor, publish findings faster

**Demo anchor:** Open with scale-up failure. If they correct you ("actually it's trial-and-error cost"), follow their lead — that's the real hook.

---

## 4. Conversation History

| Touch | Sent | Subject | Opened | Clicked | Replied |
|---|---|---|---|---|---|
| T1 | 2026-07-27 | scale-up failure — a pattern we keep seeing | — | — | — |
| T2 | 2026-07-30 | 80% fewer experiments — Cultivate Foods's bio | — | — | — |
| T3 | 2026-08-03 | Quick question about scale-up failure at Cell | — | — | — |
| T4 | 2026-08-09 | media optimisation time from 8 weeks → 11 day | — | — | — |
| T5 | 2026-08-16 | 15 minutes — bioprocess digital twin for Cell | — | — | — |

**No replies on record.** Consider referencing the outreach at the top of the call to give them context.

**Call opener suggestion:**
> "You've probably seen a couple of emails from me — I'll spare you the recap. I'd rather spend our 30 minutes on your actual process. Can you tell me where scale-up failure shows up most painfully for your team right now?"

---

## 5. Discovery Questions

1. What does your current experiment design process look like for scale-up failure — how many cycles are you typically running before you get a usable result?

2. When trial-and-error cost happens at scale, how do you currently diagnose the root cause — is it a data problem or a modelling problem?

3. How long does it take your team to go from a new process parameter hypothesis to a validated bench result? And how does that translate to your scale-up timeline?

4. What does the handoff look like between your R&D team and whoever owns process characterisation at CellarBio — is there a structured tech-transfer workflow?

5. If you could compress one phase of your current development cycle by 50%, which phase would have the biggest impact on your programme timeline?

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

**Close question:** Is there a specific milestone in the next 60 days where having a better handle on scale-up failure would change the outcome?

---

### "We already have tools for this"
**Trigger:** *"We use Benchtop Systems / SpectraLine / internal models / Excel"*

**Reframe:** Northwind Bio isn't a replacement for your existing instruments or LIMS — it sits on top of your data layer and adds a physics-informed simulation layer. The teams we've helped most already had good hardware; the gap was translating bench learnings to pilot scale without losing 3–6 months of re-characterisation.

**Close question:** What tool are you using today to predict how a parameter change at bench will behave at 200L? If the answer is "engineering judgement," that's exactly the gap we close.

---

### "Budget / procurement cycle"
**Trigger:** *"We don't have budget right now / procurement takes 6 months"*

**Reframe:** We hear this a lot. Our fastest deployments start as a pilot on a single process — low procurement friction, defined scope, measurable output in 60 days. The pilot de-risks both sides before any larger commitment.

**Close question:** If the pilot showed a 50% reduction in your scale-up failure cycle time, what would the internal conversation look like to expand it?

---

## 7. Competitive Context

> *No confirmed tools detected — showing likely competitors for this ICP.*

### vs Benchtop Systems MicroBR
**Benchtop Systems MicroBR — hardware-first, simulation-last**

- MicroBR systems are excellent bioreactors but the digital layer is thin — data lives in DASware, not in a predictive model.
- Scale-up translation from MicroBR 15/250 to pilot still requires extensive re-characterisation. Northwind Bio closes that gap with a physics-informed model that carries parameter learnings across scales.
- Northwind Bio is not a bioreactor replacement — it sits on top of whatever hardware they already own, including MicroBR.

**In-call counter:** If they already have MicroBR hardware, position Northwind Bio as the intelligence layer that makes their MicroBR data actionable across scales.


---

## 8. Recommended Demo Flow

| Time | Step | What to Do |
|---|---|---|
| 0–5 min | **Context check** | Ask 1–2 questions about their current process stage and where scale-up failure is hitting hardest. Anchor the demo to their specific answer. |
| 5–12 min | **Parameter space visualisation** | Show the digital twin modelling a bioreactor parameter sweep (DO, pH, feed rate). Emphasise: "This would normally be 12 bench runs — we ran it in 4 minutes." |
| 12–20 min | **Scale translation** | Demonstrate how learnings from a 2L model transfer to a 200L prediction. Show the confidence interval narrowing as more data is fed in. |
| 20–25 min | **Case study overlay** | Pull up Cultivate Foods result: 80% fewer experiments, 70% faster scale-up. Map their process stage to the equivalent Cultivate Foods milestone. |
| 25–30 min | **Fit discussion** | Ask: "Based on what you've seen, where would this land in your current workflow?" Let them place it — don't oversell. |

**Pre-demo checklist:**
- [ ] Zoom link confirmed and tested
- [ ] Demo environment loaded with a comparable bioprocess (cell line / bioreactor class)
- [ ] Cultivate Foods case study slide ready to pull up
- [ ] Slack open for real-time support from solutions team
- [ ] Follow-up email drafted (send within 1h of call)

---

*Brief generated by Northwind Bio GTM pipeline · phase5-call-brief.js*
