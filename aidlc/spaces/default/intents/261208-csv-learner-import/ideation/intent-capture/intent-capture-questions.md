# Intent Capture Questions

## Sources

- [desc] Initial description: "A tenant admin wants to import learner lists from CSV into the LMS, several thousand at a time"
- [scope] Workflow-selected scope: `feature`.

## Q1. [Product] What problem does the CSV import solve?

Why it matters: the intent statement's problem statement comes from this answer.

A. Tenant admins today add learners one at a time (or through support requests), which is too slow for lists of thousands
B. Tenants migrate learners in from another system and need a one-time bulk load
C. Tenants receive learner rosters regularly (for example per term or per cohort) and need repeatable bulk loads
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Product] Who is the customer and what pain do they feel today?

Why it matters: this names the target customer in the intent statement.

A. Tenant admins at training organisations (external customers) who manage their own learners
B. Internal LMS support or operations staff who load learners on behalf of tenants
C. Both tenant admins and internal support staff
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Product] What does success look like?

Why it matters: success metrics must be measurable. Pick all that apply (select all that apply).

A. An admin can load a list of several thousand learners in one action, without splitting the file
B. Admins see clearly which rows failed and why, and can fix and re-upload only those rows
C. Import time for a typical list stays within a target the team sets later (for example a few minutes)
D. Fewer support tickets for manual learner loading
E. Not yet defined
X. Other (please specify)

[Answer]: A, B

## Q4. [Product] What triggers this initiative now?

Why it matters: it records why this work is happening now.

A. Customer requests or sales blockers (tenants ask for bulk onboarding)
B. Tenant growth, so one-by-one entry no longer scales
C. Support cost of manual loading
D. Competitive pressure or contract requirement
E. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Product] Who are the key stakeholders and what does each care about?

Why it matters: it fills the stakeholder map. Pick all that apply (select all that apply).

A. Tenant admins (speed, clear errors)
B. Learners being imported (correct accounts, not duplicated, privacy of their data)
C. Internal support and operations (fewer manual requests, supportable failures)
D. Platform security or compliance owners (personal data in uploaded files)
E. Not yet identified
X. Other (please specify)

[Answer]: A, B, C

## Q6. [Product] Who decides scope and priority for this work, and who only influences it?

Why it matters: the stakeholder map separates decision-makers from influencers.

A. A single product owner decides; tenants and support influence
B. Product and engineering leads decide jointly
C. A customer or sponsor decides; the product team influences
D. Not yet identified
X. Other (please specify)

[Answer]: A

## Q7. [Product] Are there communication requirements or a reporting cadence for this initiative?

Why it matters: the stakeholder map records who needs updates and how often.

A. Regular status updates to the product owner (for example weekly)
B. Updates only at approval gates
C. Updates to affected tenants or customer success when it ships
D. None
X. Other (please specify)

[Answer]: B

## Q8. [Product] What should this first version leave out?

Why it matters: it sets the product boundary (the workflow scope `feature` is already chosen). Pick all that apply (select all that apply).

A. Other import formats (Excel, JSON, direct integrations with HR or SIS systems)
B. Importing anything other than learners (courses, enrollments, instructors)
C. Updating or deleting existing learners through CSV (create-only first)
D. Scheduled or automated recurring imports
E. Not yet defined
X. Other (please specify)

[Answer]: A, B, C

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
