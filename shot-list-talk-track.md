# Software License Management — Demo Recording

**Audience:** Beckman Coulter (Danaher) · in active eval with BCG, currently looking at Flexera
**Goal:** Show that Elementum is a workflow/orchestration platform, not just analytics — so they realize they need us, not Flexera
**Length target:** ~5–7 minutes. No transitions. Quick and dirty.
**Deliverable date:** EOD Monday

---

## The positioning line

> "Flexera will give you analytics. But to actually remove a software license, you need a workflow that goes out, talks to users, and collects entitlements — running continuously. You don't need another dashboard. You need orchestration. Today I'll show you three different entry points into the same software license management workflow in Elementum, all built on one horizontal platform."

That framing carries the whole video. Each scene is "another entry point into the same workflow."

---

## Scene 1 — Access Request (the front door)

**Persona:** Priya Patel, Product Analyst, needs Tableau access for an upcoming QBR
**What this proves:** Elementum's request workflow auto-provisions where it can, routes for approval where it must, and writes everything back to a license inventory

### Shot list
1. Open John's agentic access request demo (his environment, the one he's been using for the golden demo). Type or speak: *"I need access to Tableau"*
2. Agent responds — confirms it's Priya Patel, finds the Tableau title, shows 22 Viewer licenses available
3. Priya supplies a justification ("Need to view product analytics dashboards…")
4. Agent auto-approves because Viewer tier is under the threshold — no human approval needed
5. Cut to **`email-1-tableau-provisioned.html`** — show the email that just went to Sara Lin, the Tableau administrator, with the request details, license counts remaining, and the audit trail
6. Brief glance at John's license assignments table — point to the new row for Priya + Tableau

### Talk track
> "The starting point is a self-service request. Priya needs Tableau. Notice we're not just creating a ticket — Elementum is checking license availability against a live inventory of what's already been purchased, applying the approval policy for this title and this tier, and provisioning the user automatically when the policy says auto-approve. Tableau seats are reserved, the user is added to the right Entra ID group, the Tableau administrator gets notified, and a record is written so we have a full audit trail of who got what and why."

**Reuse from John's E&Y demo:** the agentic request experience, the license assignment table.
**New asset:** `email-1-tableau-provisioned.html`

---

## Scene 2 — HR-Triggered Offboarding (Workday → Elementum)

**Persona:** Emily Rodriguez is leaving the company. HR processes the termination in Workday. Elementum reclaims every license she has.
**What this proves:** Elementum doesn't just listen to single sign-on — it listens to HR data. The moment someone is offboarded in Workday, the license cleanup is automatic and complete.

### Shot list
1. Open **`workday-myteam.html`** — Curt's "My Team" view in Workday, with Emily listed among his direct reports
2. Click Emily's row (or her "Terminate" action button) → navigates to **`workday-terminate.html`**
3. The termination form is pre-filled — termination date, type (Voluntary), reason (Career Opportunity), notes referencing knowledge transfer
4. Click **Submit Termination** → confirmation modal → confirm → success state appears with a "webhook fired to Elementum" indicator
5. Cut to Elementum: pull up the offboarding record that just got created for Emily (John has this in his environment)
6. Show all the apps Emily had access to (Slack, Tableau, Jira, GitHub, etc.) and the automations running on the right-hand panel
7. Flash to Microsoft Entra: Emily's account, show her 3 app assignments, hit refresh — now empty
8. Back to the Elementum revocation record — show the audit trail of every step

### Talk track
> "Now consider a different entry point. HR is processing a termination in Workday. The moment they hit submit, Elementum knows. We don't just listen to single sign-on or Zscaler logs — we have access to HR data as well. So the second Emily is marked inactive in Workday, this workflow fires. Elementum reads her license assignments, kicks off the revocation flow for each title, and removes her from the underlying systems — Entra, the SaaS apps themselves. Watch — three apps in Entra, refresh — gone. And every step is auditable. This is the difference between a SAM dashboard that tells you Emily still has licenses, and a workflow that actually goes and takes them back."

**Reuse from John's E&Y demo:** the offboarding record in Elementum, the Entra flash, the audit trail.
**New asset:** `workday-myteam.html`, `workday-terminate.html`
**Webhook talk:** "The signal can come through a webhook from Workday, through change data capture in Snowflake — whatever shape your HR system supports. We monitor for that change and the workflow takes over."

---

## Scene 3 — Activity-Based Revocation (the data mine)

**Persona:** Marcus Kim, Product Manager. Has Tableau. Hasn't logged in for 30 days, then 60 days.
**What this proves:** Even without an HR trigger, Elementum continuously watches usage and reclaims dormant licenses on its own.

### Shot list
1. Briefly show John's `app_activity` table — explain it aggregates Okta sign-ins and Zscaler logs to determine last activity per user per software
2. Show the data mine configuration — two thresholds: 30 days (warning), 60 days (revoke)
3. Cut to **`email-2-day30-warning.html`** — Marcus's warning email at day 30 with the countdown card and the "Sign in or release" CTAs
4. Skip forward — Marcus didn't sign in
5. Cut to **`email-3-day60-revoked.html`** — Marcus's revocation email, with the timeline showing each step that fired, and the savings callout ($420 reclaimed, $184k YTD across the org)
6. Cut back to Elementum's revocation dashboard — Marcus's record visible, alongside the running counters for in-progress and completed reclamations

### Talk track
> "Third entry point. Nobody requested anything. Nobody got terminated. Elementum is continuously watching activity data — Okta sign-ins, Zscaler logs, aggregated into a single view of when each user last touched each piece of software. When a license crosses an inactivity threshold, we kick off the same workflow we just saw. We can set this up however you want — a warning email at day 30, full revocation at day 60. Or auto-revoke with no warning. Or notify the app owner first and require approval. The configuration is yours; the workflow is the same."

> "And what this means at scale — this is the part that matters for BCG's mandate — is that license reclamation stops being a quarterly project. It's a continuous process that pays for itself. We've seen customers reclaim hundreds of thousands of dollars a year in licenses that simply went unused."

**Reuse from John's E&Y demo:** the app_activity table, the data mine, the revocation dashboard.
**New asset:** `email-2-day30-warning.html`, `email-3-day60-revoked.html`
**Talk-track substitution from Karen:** the original talk track said "proprietary ML model." Replace with "continuously aggregating activity data" — no ML language anywhere in this scene.

---

## Close — The Leadership View

Cut to the **app utilization dashboard** John built for E&Y. Total titles, annual spend, % utilization, licenses expiring, waste by department, breakdown by service line.

### Talk track
> "And every signal we've just walked through — the access request, the offboarding, the activity-based reclamation — feeds into a single view your leadership team can use to understand where the spend is, where the waste is, and what to negotiate at renewal. This isn't three products. It's one platform with one workflow engine, three entry points, and a leadership view sitting on top."

---

## Asset checklist

| Scene | Asset | Status | Location |
|---|---|---|---|
| 1 | John's agentic access request demo | existing | John's environment |
| 1 | License assignment table | existing | John's environment |
| 1 | Tableau admin "user provisioned" email | new | `email-1-tableau-provisioned.html` |
| 2 | Workday "My Team" landing page | new | `workday-myteam.html` |
| 2 | Workday termination form | new | `workday-terminate.html` |
| 2 | Elementum offboarding record + Entra flash | existing | John's environment |
| 3 | app_activity table + data mine | existing | John's environment |
| 3 | Day-30 inactivity warning email | new | `email-2-day30-warning.html` |
| 3 | Day-60 license revoked email | new | `email-3-day60-revoked.html` |
| 3 | App revocation dashboard | existing | John's environment |
| Close | App utilization dashboard | existing | John's environment |

---

## Things to remember while recording

- **No ML language anywhere.** Karen's call. Say "activity data" or "usage data" instead. The capability is the same; the framing changes.
- **Don't say "SaaS management."** Sheldon's point — the demo should imply we go beyond pure-SaaS. John's E&Y cut already had Microsoft Entra in frame. Keep that visible.
- **Hammer the workflow vs. analytics distinction.** Every scene should reinforce: Flexera shows you the problem, Elementum fixes it.
- **The webhook from Workday to Elementum is the differentiator.** Sheldon specifically wanted HR data as a trigger, because most competitors can only react to SSO logs. Lean into it.
- **Keep it short.** Sheldon said quick and dirty, no transitions. Aim for 5–7 minutes total.

---

## What's still TBD

- **Webhook plumbing.** The Workday mock has a stubbed `fetch()` call in the JS, commented out. For the recording, the success-state UI shows the webhook firing — that's enough story. Wiring it to a real Elementum automation is "phase 2" if it ever happens.
- **The leadership dashboard close.** John already built this for E&Y. We're just reusing it. No changes needed unless Sheldon wants Beckman-specific KPIs swapped in.
- **John's golden demo emails.** John has emails from the old demo we may want to grab and use alongside these new ones (per the call: "dragging a couple of the emails out from the old demo").
