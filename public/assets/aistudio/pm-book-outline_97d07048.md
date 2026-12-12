# PM Book Outline: waffle-os — The AI-Native Project Manager's Companion

**Deliverable:** Marketing content piece  
**Target:** Product Managers and Project Managers  
**Status:** Draft for CEO review  
**Date:** 2026-07-05  
**Lens:** Positioning vs features, ICP alignment, Channel-native format

---

## Executive Summary

This book transforms how PMs think about AI in project management. It moves beyond "AI as a tool" to "AI as a governed project manager" — showing how waffle-os creates a proactive, audit-ready execution layer that works where you already work.

**Core positioning:** waffle-os isn't another dashboard — it's the invisible orchestration layer that turns Slack, Teams, or Claude into a governed PM operating system.

---

## Table of Contents

### Chapter 1: The PM Execution Gap
1.1 Why traditional PM tools fail in the AI age  
1.2 The hidden cost of context-switching  
1.3 Compliance vs. velocity — why choose?  
1.4 The promise of AI agents without governance  

### Chapter 2: Meet waffle-os — Your AI-Native Project Manager
2.1 What is waffle-os? (architecture demystified)  
2.2 The two-tier model: adopt at your pace  
2.3 Where waffle-os lives (Slack, Teams, Paperclip, Claude Cowork)  
2.4 Why file-based memory matters (no database lock-in)  

### Chapter 3: The Governance Engine — Safe AI for Production PM
3.1 Deterministic rules before LLM actions  
3.2 Human-in-the-loop approval gates  
3.3 EventBus: every decision, auditable and replayable  
3.4 Risk detection and proactive watchfulness  

### Chapter 4: The PM Skills Library — 21 Skills, Instantly Available
4.1 Industry-standard project and service management alignment explained
4.2 Charter, WBS, critical path — automated
4.3 Risk registers that stay fresh
4.4 Stakeholder analysis and RACI — auto-generated
4.5 Earned value reporting — without the math

### Chapter 5: Scenario 1 — Project Initiation at Speed
5.1 The brief → charter workflow (5 minutes, not 5 hours)  
5.2 Automated stakeholder mapping  
5.3 Early risk detection from company memory  
5.4 Sponsor approval via Slack buttons  

### Chapter 6: Scenario 2 — Health Reviews Without Meetings
5.1 Proactive watchers surface risks before your standup  
5.2 Auto-generated status updates from memory  
5.3 Critical path alerts when schedule slips  
5.4 Exception reports that don't require manual digging  

### Chapter 7: Scenario 3 — Compliance Audits in Minutes
7.1 Search the event log: "show me all approvals for Q3"  
7.2 Replay decisions: "why did we approve this change request?"  
7.3 Export decision artifacts for auditors  
7.4 Change enablement review in one command  

### Chapter 8: Scenario 4 — Incident Triage for PMs
8.1 Best-practice triage in Slack  
8.2 Problem analysis with historical context  
8.3 Service level reviews automatically scheduled  
8.4 Post-incident lessons learned, captured and indexed  

### Chapter 9: The Two-Tier Adoption Path
9.1 Tier 1: Skills-only — drop the library into any agent  
9.2 Tier 2: Full governance — orchestration, watchers, approval gates  
9.3 Upgrade when you're ready — no migration needed  
9.4 When to stay Tier 1 vs. move to Tier 2  

### Chapter 10: Integrating waffle-os Into Your Workflow
10.1 Slack: mention @os, get a charter draft  
10.2 Teams: Adaptive Card approvals in your channel  
10.3 Paperclip: bring-your-own agent for managed companies  
10.4 Claude Cowork: delegate PM tasks via MCP tools  

### Chapter 11: The PM of the Future — What Changes?
11.1 From admin to strategy — waffle-os handles the rote work  
11.2 From reactive to proactive — watchers flag risks early  
11.3 From information hoarding to shared knowledge  
11.4 From compliance burden to audit-ready by default  

### Chapter 12: Measuring Success
12.1 Metrics: PM overhead reduction, audit prep time, decision velocity  
12.2 Qualitative wins: team trust, stakeholder confidence  
12.3 ROI calculation framework for waffle-os adoption  

### Chapter 13: Getting Started
13.1 5-minute install wizard  
13.2 Installing skills-only (Tier 1)  
13.3 Installing full governance (Tier 2)  
13.4 No install wizard needed: waffle from any MCP client that supports local stdio servers (Claude Desktop, Cursor)  
13.5 Your first workflow: draft a charter  
13.6 Validation and troubleshooting  

### Appendix A: Skill Reference
A.1 All 21 skills listed by framework (project and service management)
A.2 Keyword-triggered skills explained
A.3 Skill risk levels and approval gates

### Appendix B: Integration Guide
B.1 Slack app setup (step-by-step)  
B.2 Teams bot configuration  
B.3 Paperclip webhook verification  
B.4 Claude Cowork MCP registration  

### Appendix C: Governance Configuration
C.1 Rules file: org-wide policies in Markdown  
C.2 Approval gates: when humans must intervene  
C.3 Watcher and scheduler examples  

---

## Why a PM Should Use waffle-os (Chapter 2 & 3 Core Messaging)

**Positioning statement:** waffle-os is the only AI-native PM system that combines senior PM expertise (21 skills) with production-ready governance — and it works where you already work, not in another dashboard.

### The PM's Daily Reality

- **Email overload:** Stakeholder requests buried in threads
- **Meeting fatigue:** Status updates that could be automated
- **Compliance anxiety:** "Can we prove we approved this?"
- **Tool sprawl:** Jira for tracking, Confluence for docs, Slack for chat — and none talk to each other
- **Reactive fire-fighting:** Risks surface only when they're burning

### What waffle-os Solves

| Pain | waffle-os Solution |
|------|-------------------|
| Context-switching | Lives in Slack/Teams — you mention, it acts |
| Admin overhead | Charters, status updates, risk registers auto-generated |
| Compliance gaps | EventBus records every decision, replayable anytime |
| Reactive risks | Watchers flag schedule slips and emerging risks proactively |
| Tool fragmentation | File-based memory + integrations = single source of truth |

### The "Why Now" Lens

- **AI agents are everywhere** — but without governance, they're not production-ready
- **Compliance expectations are rising** — AI Act, SOX, ISO 27001 all demand audit trails
- **PM talent is scarce** — senior PMs are expensive; waffle-os scales expertise
- **Remote/hybrid is permanent** — async, transparent workflows are essential

---

## Scenarios (Chapters 5-8)

### Scenario 1: Project Initiation at Speed

**Before:** You receive a half-baked brief over email. You spend 4 hours extracting requirements, mapping stakeholders, identifying risks, and drafting a charter. You chase the sponsor for sign-off. Days pass before you can move forward.

**With waffle-os:** You paste the brief into Slack: "@os draft a charter for the CRM migration." In 30 seconds, you receive:
- A charter draft with objectives, scope, milestones, risks, assumptions, stakeholders
- Open questions for missing information (sponsor, budget)
- Risk flags from company memory ("last migration failed due to data quality")
- A Slack approval button for the sponsor

**Outcome:** Charter ready in 5 minutes, not 4 hours. Sponsor approves in Slack, not via forwarded emails.

---

### Scenario 2: Health Reviews Without Meetings

**Before:** You schedule a weekly health review meeting. People prepare slides (or don't). You spend 30 minutes in sync. Risks surface late. Action items are lost in chat.

**With waffle-os:** Watchers run automatically:
- Schedule watcher detects critical path slipping → sends alert to Slack
- Risk watcher scans memory for new risks → updates risk register
- Status watcher auto-generates weekly update from event log → posts to channel
- No meeting needed unless stakeholder requests clarification

**Outcome:** Proactive risk flagging before problems become fires. Status visibility without meeting overhead.

---

### Scenario 3: Compliance Audits in Minutes

**Before:** Auditor requests: "Show me all change requests approved in Q3, with rationale." You dig through Jira, Confluence, email threads, and forwarded approvals. You spend 2 days reconstructing the trail.

**With waffle-os:** You run: "@os search change approvals Q3". You receive:
- Complete event log of all change requests and approvals
- Rationale for each decision (LLM-generated, human-approved)
- Export-ready decision artifacts
- Replay of the approval workflow for any item

**Outcome:** Audit prep time cut from days to minutes. Audit trail is always ready.

---

### Scenario 4: Incident Triage for PMs

**Before:** Production incident occurs. You scramble to understand impact, prioritize response, and notify stakeholders. You forget to document the post-incident review. The same issue recurs 6 months later.

**With waffle-os:** service-management-aligned workflow:
- "@os triage incident #1234" → 自动分类 (severity, impact, urgency)
- Problem analysis with historical context ("this pattern occurred in March")
- Service level review automatically scheduled post-resolution
- Lessons learned captured in memory and indexed for future searches

**Outcome:** Faster triage, better stakeholder comms, institutional knowledge retained.

---

## Learning Outcomes (By Chapter)

### After reading this book, PMs will be able to:

#### Chapter 1-3: Understanding the Shift
- **Distinguish** between AI tools and AI orchestration layers
- **Explain** why governance is non-negotiable for production PM AI
- **Describe** the two-tier model and choose their adoption path
- **Identify** where waffle-os fits in their existing tool stack

#### Chapter 4: Leveraging the PM Skills Library
- **Map** 21 skills to their framework (project and service management)
- **Use** keyword-triggered skills to automate routine PM workflows
- **Customize** skill outputs to their org's templates
- **Extend** the library with domain-specific skills

#### Chapter 5-8: Applying Scenarios
- **Execute** project initiation in minutes, not hours
- **Configure** watchers for proactive risk detection
- **Search** the event log for compliance and audit support
- **Run** service-management-aligned incident triage and problem analysis

#### Chapter 9-10: Adoption and Integration
- **Install** waffle-os (Tier 1 or Tier 2) via the guided wizard
- **Wire** waffle-os to Slack, Teams, Paperclip, or Claude Cowork
- **Write** deterministic rules for org-wide policies
- **Design** approval gates for high-impact actions

#### Chapter 11-12: Strategic Impact
- **Quantify** ROI from waffle-os adoption (time saved, audit readiness)
- **Reallocate** PM time from admin to strategy
- **Build** a culture of shared knowledge and transparent decisions
- **Scale** senior PM expertise without hiring more headcount

#### Chapter 13: Getting Started
- **Complete** a first waffle-os workflow end-to-end
- **Validate** their installation and configuration
- **Troubleshoot** common issues (permissions, LLM responses, memory access)
- **Plan** a team rollout path

---

## Marketing Lens Citations

| Lens | Application |
|------|-------------|
| **Positioning vs features** | Every chapter emphasizes outcomes (faster charters, audit-ready) not features (8-phase lifecycle) |
| **ICP alignment** | Targets PMs in engineering-heavy companies (20-200 employees) using Slack/Teams and investing in AI |
| **Compliance awareness** | Scenarios 3 and 4 highlight audit trails, service-management alignment, and regulatory readiness |
| **Call to action clarity** | Chapter 13 provides concrete next steps; every scenario ends with measurable outcomes |
| **Channel-native format** | Scenarios show waffle-os in Slack, Teams, and Claude — not abstract dashboards |
| **Voice consistency** | Professional, direct, benefit-forward tone throughout |
| **Scannability** | Table of contents, scenario tables, outcome summaries |
| **SEO surface** | Key terms ("AI-native PM", "governed AI workflows", "PM skills library") appear naturally |
| **Social proof gap** | Acknowledged — future editions to add customer testimonials and case studies |

---

## Next Steps

1. **CEO Review:** Approve this outline and positioning direction
2. **Draft Chapter 1:** PM execution gap — hook the reader
3. **Create sample scenario screenshots:** Show waffle-os in action (Slack, Teams)
4. **Validate with ICP calls:** Test positioning with 5-10 PMs in target companies
5. **Finalize for publication:** Choose format (ebook, website guide, LinkedIn series)

---

*Document Version:* 1.0  
*Status:* Draft for CEO review  
*Location:* `docs/marketing/pm-book-outline.md`