# OmegaX Program Architecture & 4-Tier Pricing Proposal

**Role perspective:** EdTech Entrepreneur · Product Architect · Pricing & Unit-Economics Analyst  
**Target market:** Small-town Indian students (Classes 8–12, CBSE & BSEB) & parents — 100% virtual mentorship  
**Infrastructure constraint:** ₹0/month free-tier stack (Supabase Free, Vercel Free, Jitsi Meet, manual UPI, WhatsApp)  
**Current team benchmark:** 5 real mentors (PCMB, Arts, AI/ML, Data Engineering, Software Engineering)

---

## 1. Executive Summary

OmegaX currently shows **only the 1-Month (4-Week) Cycle** in the Program section while selling **3 durations** (`1-Mo ₹599`, `3-Mo ₹1,499`, `6-Mo ₹2,499`). Parents evaluating a 6-month or **new 1-year** commitment need to see **what actually happens beyond Week 4** — otherwise longer plans look like "the same 4 weeks repeated."

This document:
1. Designs a **4-tier Program & Pricing structure** (`1-Month`, `3-Month`, `6-Month`, **`1-Year`**) plus the free **Discovery Week** funnel.
2. Runs **real unit-economics & mentor-capacity math** against our current 5-mentor team.
3. **Stress-tests 6 realistic failure scenarios** (churn, cannibalization, multi-subject teacher burnout, family cashflow, exam months, trust/refunds).
4. Solves every challenge and delivers the **Final v2 Proposal** ready for implementation once approved.

---

## 2. Draft v1 Proposal — Pricing, Validity & Facilities

### A. Initial 4-Tier Matrix (Before Stress-Testing)

| Feature / Rule | Discovery Week *(Funnel)* | 1-Month Starter | 3-Month Growth Pass *(Popular)* | 6-Month Transformation | 1-Year Mastery Pass *(NEW)* |
|---|---|---|---|---|---|
| **Price** | **₹0** | **₹599** | **₹1,499** | **₹2,499** | **₹4,499** *(candidate)* |
| **Validity** | 7 days | 30 days | 90 days | 180 days | 365 days |
| **Effective / mo** | ₹0 | **₹599/mo** | **₹500/mo** | **₹417/mo** | **₹375/mo** |
| **Savings vs 1-Mo** | — | — | **17%** | **30%** | **37%** |
| **Best for** | Trying OmegaX risk-free | Testing habit loop | 1 school term / unit | Pre-board / half-year jump | Full academic year (Apr–Mar) |
| **Primary Mentor** | Shared kickoff | ✅ 1 Primary | ✅ 1 Primary | ✅ 1 Primary | ✅ 1 Primary |
| **Subject Teachers** *(Board track)* | ❌ | 1 subject only | Up to 2 subjects | Up to 3 subjects | Up to 4 subjects |
| **1-on-1 Calls** | 1 × 10-min clarity | 2 / mo | 2 / mo | 2 / mo + Quarterly Review | 2 / mo + Quarterly Review + Career Audit |
| **Peer Cohort Group** | Read-only preview | ✅ | ✅ | ✅ | ✅ + Priority Seat |
| **Parent Updates** | 1 WhatsApp summary | On request | Monthly summary | Monthly summary + 1 parent call | Bi-monthly parent check-in call |
| **Task Review SLA** | Standard (24h) | 8–12h | 8h | Priority (6–8h) | Priority (6h) |
| **Pause / Exam Buffer** | None | None | 7 days | 15 days | 30 days |
| **Outcome Artifact** | Clarity Summary | Habit Report | Term Growth Card | Mid-Year Roadmap | Annual Portfolio + Signed Certificate |

> **Why ₹4,499 for 1-Year (tested against ₹3,999 and ₹4,999):**
> - **₹3,999 (`₹333/mo`):** Too cheap — saves `₹999` vs two 6-Mo passes (`₹4,998`), cuts mentor payout pool sharply, and makes 6-Month look overpriced.
> - **₹4,999 (`₹417/mo`):** Zero savings vs two 6-Mo passes (`₹4,998`) — nobody has a financial reason to pay 1 year upfront!
> - **₹4,499 (`₹375/mo`):** Saves **₹499** over two 6-Mo passes, sits psychologically below `₹4,500`, delivers **37% savings vs monthly**, and keeps unit margins healthy.

---

## 3. Unit Economics & Mentor Capacity Analysis

### A. Time Cost per Active Student (Monthly)

| Activity | Primary Mentor *(mins/mo)* | Subject Teacher *(mins/mo, Board track)* |
|---|---|---|
| Week 2: 1-on-1 Deep Dive | 20 min | — *(Primary owns 1-on-1s)* |
| Week 4: 1-on-1 Progress Review | 15 min | — |
| Task Reviews (4 tasks × 4 min) | 16 min | 10 min *(1 subject)* |
| Async Chat & Weekly Check-In | 15 min | 8 min *(subject doubts)* |
| Group / Global Calls *(amortized ÷ 12)* | 6 min | 4 min *(monthly subject workshop)* |
| Quarterly Deep Dive *(15 min ÷ 3)* | 5 min *(6-Mo / 1-Yr)* | — |
| Parent Summary Note | 5 min *(3-Mo+)* | — |
| **Total / Student / Month** | **~72–82 min (~1.3 hrs)** | **~22 min (~0.37 hrs)** |

### B. Safe Capacity Limits (Part-Time Mentors Working 15 hrs/wk = 60 hrs/mo)
- Reserve **25% buffer** (exam spikes, sick days, onboarding) → **45 billable hrs/mentor/month**.
- **Max primary students per mentor:** `45 ÷ 1.35 ≈ 33` → **Hard cap: 30 primary students/mentor** (healthy, zero burnout).
- **Current 5-mentor team total primary capacity:** `5 × 30 =` **150 active paying students** before hiring Mentor #6.

### C. Revenue, Mentor Pool & Net Margin Projections
*Assumptions: Blended ARPU = **₹450/student/month** (mix of ₹599 / ₹500 / ₹417 / ₹375); Free stack infra = **₹0/mo** up to ~300 students; Mentor payout target = **45% of revenue** (~₹202/student/mo).*

| Active Students | Monthly Revenue *(₹)* | Mentor Pool (45%) | Founder / Growth / Ops (55%) | Infra Cost | Est. Mentors Needed |
|---|---|---|---|---|---|
| **20** *(Pilot)* | ₹9,000 | ₹4,050 | ₹4,950 | ₹0 | 1–2 |
| **50** *(Traction)* | ₹22,500 | ₹10,125 | ₹12,375 | ₹0 | 2–3 |
| **100** *(Growth)* | ₹45,000 | ₹20,250 | ₹24,750 | ₹0 | 4–5 |
| **150** *(5-Mentor Cap)* | ₹67,500 | ₹30,375 | ₹37,125 | ₹0 | 5 |
| **250** *(Scale)* | ₹1,12,500 | ₹50,625 | ₹61,875 | ~₹2,100 *(Supabase Pro)* | 9 |

> **Key Insight:** A part-time mentor handling 25–30 students earns **₹5,000–₹6,060/mo** for ~8–10 hrs/week of remote mentorship — strong, sustainable compensation for young engineers and local educators in Tier-2/3 India without burning founder cash.

---

## 4. Cross-Testing & Stress-Test Audit (6 Real Challenges)

### Test 1 — Multi-Subject Cost Explosion *(CRITICAL)*
- **Challenge:** In Draft v1, a 1-Year student on the `Board Excellence` track gets **up to 4 teachers**. If all 4 teachers do 1-on-1 calls + full tracking, mentor cost jumps from `₹202/mo` → **`₹600+/mo`** while revenue is only **`₹375/mo`** → **instant loss of ₹225+/student/month!**
- **Fix (Locked Rule):**
  - Every student has **1 Primary Mentor** who owns the 2 monthly 1-on-1 calls, habit loop, and parent summary.
  - Extra **Subject Teachers** (e.g., Maths, Science, English, Arts) are delivered via **cohort-level subject workshops + async subject doubt chat + 1 subject task/week** — NOT duplicate 1-on-1 calls!
  - **Tier caps tightened:**
    - `1-Month`: 1 Primary Mentor
    - `3-Month`: 1 Primary + **1 Subject Mentor** *(shared chat/doubts)*
    - `6-Month`: 1 Primary + **2 Subject Mentors** *(shared chat/doubts)*
    - `1-Year`: 1 Primary + **3 Subject Mentors** *(shared chat/doubts)*
  - **Optional Paid Add-On:** Extra private 1-on-1 subject coaching → **+₹199/mo per extra subject**.

### Test 2 — Parent Cashflow Objection on `₹4,499` Annual Plan
- **Challenge:** Many small-town Indian families earn monthly salaries / farming cycles and hesitate to pay `₹4,499` in a single UPI transfer to a new online brand.
- **Fix:** Offer a **2-Part Split UPI Option** exclusively for the 1-Year plan:
  - **One-time UPI:** **₹4,499** (`₹375/mo` — Best Value)
  - **2-Part Split UPI:** **₹2,350 at Day 0 + ₹2,349 at Day 60 = ₹4,699 total** (`₹392/mo`; small `₹200` convenience spread so full payment stays rewarded!).
  - Plus **7-Day Satisfaction Switch/Refund**: Full refund or mentor switch within 7 days of first paid session (builds massive parent trust!).

### Test 3 — "Discovery Week" Window-Shopper Overload
- **Challenge:** Free 1-on-1 clarity calls don't scale — 100 Instagram leads = 17+ mentor hours wasted on non-serious leads!
- **Fix:** Restructure Discovery Week to **₹0 Group-First Funnel**:
  - Live **weekly group orientation** (1 call handles 30 leads at once!).
  - Student completes **1 short intake task** (self-intro / career goal).
  - **Only students who finish the intake task** unlock the free **10-min 1-on-1 Clarity Call**! (Filters out 60–70% casual clicks and doubles conversion rate of calls that happen.)

### Test 4 — Exam-Month Spike & Summer Vacation Drop-Off
- **Challenge:** In Feb–Mar (CBSE/BSEB Boards), students pause habit tasks and flood mentors with exam panic; in May–Jun (summer), students stop logging in and think "my plan was wasted."
- **Fix (Built-In Academic Modes):**
  - **Exam Sprint Mode (Free for all active plans):** Temporarily replaces career/skill tasks with **lightweight revision check-ins + stress-management call**.
  - **Structured Pause Window:**
    - `3-Mo`: 1 pause up to **7 days**
    - `6-Mo`: up to **15 days**
    - `1-Yr`: up to **30 days** (can split into two 15-day blocks, e.g., Boards + Family/Summer)
  - Pause extends `end_date` automatically — zero wasted days!

### Test 5 — Price Cannibalization & Unclear Value Between Tiers
- **Challenge:** If every plan says "Weekly tasks + 1-on-1 mentor + live calls," parents just buy the cheapest (`₹599`) or leave after 1 month.
- **Fix:** Show **clear, cumulative journey milestones** across durations instead of a boring feature checklist:
  - **1-Month:** *Foundation & Clarity* (Reset habits, diagnose roadblocks, build 30-min daily routine)
  - **3-Month:** *Consistency & Direction* (Career/track lock-in, communication boost, 1 full term report)
  - **6-Month:** *Performance & Portfolio* (Board/exam discipline, mini-project/skill output, parent mid-year review)
  - **1-Year:** *Complete Transformation* (Full academic year mastery, Exam Sprint mode, multi-subject mentor panel, annual student portfolio + completion certificate)

### Test 6 — SLA Promise Risk (`6h` vs `8h` Nighttime Messages)
- **Challenge:** If a student submits at 11:30 PM, a "6-hour SLA" expires at 5:30 AM — mentors can't realistically guarantee that!
- **Fix:** Define SLA honestly in **Active Hours (8 AM – 10 PM IST)**:
  - `1-Mo`: Within **12 active hrs**
  - `3-Mo`: Within **8 active hrs**
  - `6-Mo` & `1-Yr`: **Priority Queue** (target **6 active hrs**, guaranteed within 8 active hrs)

---

## 5. Final Stress-Tested Proposal (v2 — Ready to Adopt)

### A. Final 4-Tier Plan Table

| Plan | Price *(UPI)* | Validity | Eff. / mo | Savings | Mentors Included | Pause Buffer | Review SLA *(8AM–10PM)* | Best For |
|---|---|---|---|---|---|---|---|---|
| **Discovery Week** | **₹0** | 7 days | ₹0 | — | Group kickoff + conditional 10-min call | — | 24 hrs | First-time students |
| **1-Month Starter** | **₹599** | 30 days | ₹599/mo | — | 1 Primary | — | 12 active hrs | Try structured habit loop |
| **3-Month Growth** ⭐ | **₹1,499** | 90 days | ₹500/mo | **17%** | 1 Primary + 1 Subject* | 7 days | 8 active hrs | 1 full school term |
| **6-Month Transform** | **₹2,499** | 180 days | ₹417/mo | **30%** | 1 Primary + 2 Subject* | 15 days | Priority (~6–8h) | Pre-board / 2-term jump |
| **1-Year Mastery** 👑 | **₹4,499** *(or ₹2,350 × 2)* | 365 days | **₹375/mo** | **37%** | 1 Primary + 3 Subject* | 30 days *(split OK)* | Priority (~6h) | Full academic year |

*\*Subject mentors provide async subject doubt chat + shared subject workshops + subject tasks (optional private 1-on-1 subject add-on: +₹199/mo).*

### B. Full Journey Architecture (What Happens Beyond Month 1)

```mermaid
flowchart LR
  D["Discovery Week (₹0)\n7 Days • Intake + Orientation"] --> M1["Month 1 (₹599)\nHabit Reset & Baseline"]
  M1 --> M3["Months 2–3 (₹1,499)\nTrack Clarity & Consistency"]
  M3 --> M6["Months 4–6 (₹2,499)\nSkill / Exam Depth & Review"]
  M6 --> M12["Months 7–12 (₹4,499)\nMastery, Exam Sprint & Portfolio"]
```

- **Month 1 — Foundation (`1-Month Starter`):**
  - W1: Global orientation + baseline assessment
  - W2: 1-on-1 Deep Dive (goal setting + distraction audit)
  - W3: Cohort Focus Workshop (peer introductions + speaking practice)
  - W4: 1-on-1 Review + Habit Scorecard
- **Months 2–3 — Direction (`3-Month Growth Pass`):**
  - Lock career track (`Engineering`, `Medical`, `Board Excellence`, `General Comp`, `Defence`, `Commerce`, or `Explorer`)
  - Communication & English speaking confidence loop
  - Subject mentor added for doubt support + **Term Growth Report** shared with parents
- **Months 4–6 — Acceleration (`6-Month Transformation`):**
  - Hands-on mini-project / exam mock cycle (track-specific)
  - 2nd subject mentor added for Board/exam readiness
  - Mid-Year **1-on-1 Parent + Student Roadmap Call**
- **Months 7–12 — Mastery (`1-Year Mastery Pass`):**
  - Full academic-year rhythm with **Exam Sprint Mode** during finals/Boards
  - Up to 3 subject mentors + **Quarterly Deep-Dive Career Audits** (4/year)
  - Final **OmegaX Growth Portfolio + Verified Completion Certificate** + next-year transition plan

### C. Fair-Use Policies (Parent-Friendly & Margin-Safe)
1. **Upgrade Credit Rule:** Any student on `1-Month` or `3-Month` can upgrade within **14 days** and pay only the **price difference** (e.g., `1-Mo ₹599` → `3-Mo ₹1,499` = pay `₹900`!).
2. **7-Day Trust Guarantee:** Full refund OR free mentor switch within 7 days of the first paid 1-on-1 call if not satisfied.
3. **Renewal Reward:** Renewing a `6-Mo` or `1-Yr` plan before expiry unlocks **₹200 loyalty credit** (beats chasing cold ads!).
4. **Scholarship Seat Pool (Social Impact + PR):** Reserve **5% of active seats** (e.g., 2 seats per 40 students) at 50%–100% waiver for verified meritorious students from low-income families.
5. **Sibling Discount:** `10% off` for the 2nd child in the same family.

### D. Recommended UI Blueprint for the Website (Mobile-First, Zero Clutter)

#### 1. **Program Section (`#journey`)**
Keep your interactive 4-Week Cycle visualizer, and add a **compact 4-tab Duration Switcher** right above it:
- **`1 Month`** *(Default — shows existing interactive W1–W4 visualizer)*
- **`3 Months`** *(3-step horizontal/vertical milestone cards: M1 Foundation → M2 Track Lock-In → M3 Growth Report)*
- **`6 Months`** *(Phased roadmap: Foundation → Skill/Exam Depth → Mock Cycle → Parent Review)*
- **`1 Year`** *(Full-year timeline with **Exam Sprint**, **30-Day Pause**, **3 Subject Mentors**, **Annual Certificate**)*

#### 2. **Pricing Section (`#pricing`)**
- Desktop: **4 balanced cards** (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) — compact, scannable, max **5 concise bullets per card**.
- Highlight **`3-Month Growth`** (`POPULAR`) and give **`1-Year Mastery`** a crisp **`BEST VALUE • ₹375/mo`** label + tiny note underneath: *"or 2 split UPI payments of ₹2,350"*.
- Add one compact expandable link below pricing: **`Compare all plans & pause rules`** (opens clean comparison drawer/table instead of cluttering mobile scroll!).

---

## 6. Codebase Alignment & Implementation Roadmap

Most of this works **right now with zero schema rewrite**:
- ✅ **Already live:** `subscriptions` table (`plan_name`, `amount_inr`, `start_date`, `end_date`, `status`, `upi_ref`), multi-subject `mentor_assignments.subject`, 7 `career_track` cohorts, Jitsi video rooms, Weekly Check-Ins, Notifications.
- **Minimal code updates needed (only once you approve this proposal):**
  1. Add `1-Year Mastery (₹4,499)` & `1-Year Split — Part 1/2 (₹2,350)` to `PLAN_PRESETS` in `AdminDashboardClient.tsx`.
  2. Add the **4th Pricing card (`1-Year Mastery — ₹4,499`)** and compact **Duration Switcher (`1 Mo | 3 Mo | 6 Mo | 1 Yr`)** in `src/app/page.tsx`.
  3. Optional Phase 2 DB migration (`0007_plan_features.sql`): add `paused_days_used`, `max_pause_days`, `installment_group`, `is_paused`, and `exam_sprint_mode` on `subscriptions` so pause extensions and split UPI reminders track automatically in Admin.

---

## 7. Quick Pre-Launch Checklist for You (Founder Decisions)
Before implementing into code, confirm these 4 choices:
- [ ] Approve **`₹4,499`** for **1-Year Mastery** *(and optional `₹2,350 × 2` split UPI)*?
- [ ] Approve **multi-subject tier rule** (Primary owns 1-on-1 calls; Subject mentors own async doubts + workshops)?
- [ ] Approve **14-day Upgrade Credit** + **7-day Trust Guarantee**?
- [ ] Approve **Group-first Discovery Week** (10-min clarity call unlocked after 1 intake task)?
