# Gym Management Platform — V1 scope freeze

**Linear:** [ARA-66](https://linear.app/aravindpc/issue/ARA-66/freeze-v1-scope-roles-and-user-journeys)
**Status:** Frozen for V1
**Target:** 1 February 2027
**Market:** Independent gyms and multi-branch gym companies in India
**Surfaces:** Web app + Android app (Expo)

This document is the release boundary. Later tickets implement what is written here. They do not add adjacent products, extra roles, extra payment providers, or extra attendance hardware.

---

## 1. Product

An all-in-one, multi-tenant gym operations and fitness platform.

Gym owners and admins run the business: organisation and branches, staff, members, memberships, payments, attendance, and basic reports.

Trainers and members use the same platform for workouts, nutrition, and progress.

Two money streams stay separate:

| Stream | Who pays | V1 |
| --- | --- | --- |
| Member payments | Member → gym | In scope (Razorpay + offline) |
| Platform SaaS subscription | Gym → us | Schema-separated only. Gyms are not billed in V1. |

---

## 2. Organisation model

```
Platform
 └── Organisation (gym company)
      ├── Branch (physical location)
      ├── Staff memberships (owner / admin / trainer)
      ├── Members (including PT members)
      ├── Membership plans + contracts
      ├── Payments + invoices + ledger
      ├── Attendance
      └── Fitness catalogue + workouts + nutrition + progress
```

### 2.1 Organisation

A gym company. One legal/business entity.

- Has a legal/business name, display name, contact details, address, timezone, currency, and operational status.
- Owns one or more branches.
- Owns all members, plans, payments, invoices, and fitness data.
- Status: `active`, `suspended`, `inactive`.
- Currency is **INR**. Amounts are stored as **integer paise**.
- Default timezone is `Asia/Kolkata`. A branch may override it.

### 2.2 Branch

A physical gym location. It belongs to exactly one organisation.

- Has address, contact details, timezone, opening hours, and `active` / `inactive` status.
- Staff are assigned to one or more branches.
- Members have a home branch. A membership plan may apply to one branch, several branches, or the whole organisation.
- Inactive branches stay in history. They cannot take new sales or check-ins.

### 2.3 User vs gym relationship

A **user** is a global identity (phone and/or email). It is not a gym member by itself.

A user can belong to more than one organisation, with a different role in each. Example: member at Gym A, trainer at Gym B.

Per organisation a user has:

- one organisation membership and role
- optional branch assignments (staff)
- optional member profile (members / PT members)

### 2.4 Request context

See [tenancy.md](./tenancy.md) for tables and `x-organisation-id` / `x-branch-id`.

Every authenticated request resolves:

1. `userId`
2. `organisationId` (required for gym data)
3. `branchId` (required when the action is branch-scoped)

Platform super admin requests have no gym organisation context unless they are acting on a named organisation record (create / suspend / reactivate only).

Server-side rules, not the UI, enforce tenant isolation. Cross-organisation reads and writes are forbidden.

---

## 3. Roles

V1 has exactly six roles. No extra roles.

| Role | Scope | Typical person |
| --- | --- | --- |
| Platform super admin | Whole platform | Us |
| Gym owner | One organisation, all branches | Gym proprietor |
| Gym admin | Assigned branches in one organisation | Front desk / manager |
| Trainer | Assigned branches, authorised members | Coach |
| Member | Own data in one organisation | Regular member |
| PT member | Member + assigned trainer | Personal-training client |

PT member is a **member entitlement**, not a second login type. Same user, same member profile, with an active PT contract and an assigned trainer.

### 3.1 Platform super admin

- Create, view, update, suspend, and reactivate organisations.
- Cannot open member PII, workouts, payments, or attendance of a gym in V1.
- Cannot sell memberships or take gym payments.

### 3.2 Gym owner

- Full organisation control, including all branches.
- Create and manage branches.
- Assign gym admins and trainers, including branch assignments.
- Membership plans, sales, renewals, freezes, cancellations, refunds, invoices, reconciliation.
- Reports for the organisation.
- Everything a gym admin can do, at org scope.

### 3.3 Gym admin

- Operate assigned branches only.
- Members, invitations, registration approval.
- Sell / renew / freeze / cancel memberships on those branches.
- Record offline payments and view payment history.
- Attendance workspace (QR + manual correction).
- Trainer records for assigned branches.
- Cannot suspend the organisation, change legal identity, or manage unassigned branches.

### 3.4 Trainer

- See and manage only members they are authorised for.
- Build workout plans, assign workouts, view assigned-member progress and attendance summary.
- Create gym-custom exercises.
- Cannot take payments, change membership contracts, approve registrations, or correct attendance.

### 3.5 Member

- Own profile, membership, invoices, and payment history.
- QR check-in.
- Assigned workouts, own workout logging, basic diet/food log, own progress.
- Cannot see other members.

### 3.6 PT member

- All member capabilities.
- Must have an assigned trainer while the PT entitlement is active.
- Receives trainer-assigned PT workouts as the primary plan.

### 3.7 Permission matrix

| Capability | Super admin | Owner | Admin | Trainer | Member | PT member |
| --- | --- | --- | --- | --- | --- | --- |
| Create / suspend organisation | Yes | No | No | No | No | No |
| Manage org settings | No | Yes | No | No | No | No |
| Manage branches | No | Yes | Assigned | No | No | No |
| Invite staff | No | Yes | Assigned branches | No | No | No |
| Invite / approve members | No | Yes | Assigned branches | No | No | No |
| Manage membership plans | No | Yes | Assigned branches | No | No | No |
| Sell / renew / freeze membership | No | Yes | Assigned branches | No | No | No |
| Online / offline payments | No | Yes | Assigned branches | No | Pay own | Pay own |
| Refunds / invoices / reconciliation | No | Yes | Assigned branches | No | View own invoices | View own invoices |
| QR check-in | No | Monitor | Workspace | No | Self | Self |
| Manual attendance correction | No | Yes | Assigned branches | No | No | No |
| Exercise library (gym custom) | No | Yes | Yes | Yes | No | No |
| Assign workouts | No | Yes | Yes | Authorised members | Own workouts only | Own + trainer-assigned |
| Nutrition / progress | No | Org reports | Branch reports | Authorised members | Own | Own |
| Business reports | No | Org | Assigned branches | No | No | No |

Users cannot grant themselves a higher role. Role changes are audited.

---

## 4. V1 in scope

### Foundation

- Monorepo: Next.js web, Expo Android app, NestJS API
- PostgreSQL + Prisma, Redis
- Auth and sessions
- RBAC and tenant isolation on the server
- API docs, CI, staging

### Gym operations

- Organisation and branch APIs
- User profiles and role assignment
- Member management (member number, status, home branch, emergency contact, notes)
- Trainer management (status, specialisations, branches, availability, bio/photo)
- Invitations (single-use, expiring, bound to email/phone + org + role)
- Self-registration pending gym approval
- Onboarding journey across two gyms to prove isolation

Member statuses: `pending`, `active`, `inactive`, `blocked`.
Membership contracts are separate from the member profile.

### Membership and payments

- Plans: duration, price, branch applicability, tax, sellable flag, PT included, freeze allowed
- Assign, renew, freeze, cancel, reactivate
- Archived plans stay on history and cannot be sold
- Razorpay order + checkout
- Verified, idempotent payment webhooks
- Offline payment recording (cash / UPI marked by staff)
- Payment history
- Full and partial refunds with reason and approval rules
- Sequential organisation invoices (gym identity, member, line items, tax, discount, totals, payment refs)
- Immutable ledger events
- Reconciliation view for provider vs internal mismatches

### Attendance

- Time-bound, gym-bound QR tokens
- Check-in API and attendance records
- Manual entry and correction
- History and summary APIs

### Fitness

- Global exercise catalogue + gym-custom exercises
- Controlled taxonomy (muscle group, equipment, pattern, difficulty)
- Exercise CRUD, search, media in object storage (not in the database)
- Workout plan builder
- Trainer assignment and delivery to members
- Member-created workouts and logging
- Basic diet plans and food tracking
- Progress tracking APIs (metrics / photos via object storage)

### Web

- Owner / admin dashboard
- Member workspace
- Trainer workspace
- Membership, payments/invoices, attendance + QR scanner, fitness screens

### Android

- Expo app foundation and navigation
- Member: dashboard, workouts, membership/payment/attendance, nutrition, progress
- Trainer: dashboard, workout assignment

### Notifications, reports, launch

- Firebase Cloud Messaging
- Notification templates and queue
- Membership expiry and payment reminders
- Basic business reports (members, revenue, attendance, expiry)
- Loading / empty / error UI states
- Automated critical journeys, including two-tenant isolation
- Security, compatibility, performance checks
- Production infra, smoke tests, one pilot gym, V1 launch monitoring

---

## 5. Out of scope (V2 backlog)

Do not build these in V1 tickets.

- Gym paying us (SaaS subscription checkout, plans, dunning)
- iOS production release (code may be Expo; ship Android first)
- Extra roles (dietitian, receptionist, accountant, branch manager as a distinct role)
- Extra payment providers (PayU, Cashfree, Stripe)
- WhatsApp / SMS marketing. V1 notifications are push + in-app. Email is optional for invoices/receipts only.
- Group class timetable, studio bookings, waitlists
- Biometric / turnstile / NFC hardware
- POS, retail, locker, cafe
- Trainer payroll, commission, PT session packs as a separate product
- Lead CRM / walk-in sales pipeline beyond member registration
- Wearables, Apple Health, Google Fit
- Live video PT
- Multi-language UI (English first)
- Multi-currency
- Tally / Zoho Books / GST filing export
- Franchise dashboards across unrelated organisations
- Custom role builder / per-permission editor
- Social feed, challenges, public marketplace of trainers

---

## 6. Critical user journeys

Each journey below is V1. Automate these before launch (ARA-120).

### J1 — Create organisation and branch

1. Super admin creates the organisation (`active`).
2. Gym owner is attached as the first owner.
3. Owner creates at least one `active` branch with address, hours, timezone.
4. Owner can switch branch context.

Failure: duplicate org identity is rejected; a branch cannot be created without an organisation.

### J2 — Invite and approve users

**Staff invite**

1. Owner/admin invites email or phone with role + branches.
2. Invite is single-use and expires.
3. User accepts, account is created or linked, role is applied.
4. Trainer/admin only sees assigned branches.

**Member invite**

1. Admin invites a member to a branch.
2. Member accepts and a member profile is created (`active`).

**Self-registration**

1. Person registers against a gym (org/branch code or link).
2. Request sits in `pending`.
3. Admin approves → member `active`, or rejects → closed.
4. Pending users cannot check in or buy a plan.

Failure: expired/reused invite is rejected; invite email/phone mismatch is rejected; users cannot self-promote.

### J3 — Sell, renew, freeze membership

1. Admin picks a sellable plan for a member (branch-applicable).
2. Contract is created (`pending_payment` or `active` if offline + recorded).
3. Renew extends or starts a follow-on contract; history is kept.
4. Freeze pauses access for a allowed period; end date shifts by freeze length.
5. Cancel stops access; remaining time is not silently reused.
6. Reactivate is explicit.

Failure: archived plans cannot be sold; freeze is rejected if the plan disallows it; a blocked member cannot be sold a new plan.

### J4 — Collect payment

**Online**

1. Admin or member starts checkout for a contract.
2. API creates a Razorpay order.
3. Client completes checkout.
4. Webhook is signature-verified and idempotent.
5. Ledger event + invoice are written once.
6. Contract becomes `active`.

**Offline**

1. Admin records cash/UPI with amount, method, reference, time.
2. Same ledger + invoice path as online.

**Refund**

1. Owner/admin requests full or partial refund with reason.
2. Provider or offline handling is applied.
3. Invoice/credit note is linked.

Failure: duplicate webhooks do not double-activate; unverified webhooks are ignored; amount mismatches go to reconciliation, not silent success.

### J5 — Check in

1. Branch displays a rotating QR token bound to org + branch + short TTL.
2. Member scans in the Android (or web) app.
3. Server validates token, member status, contract, and branch applicability.
4. Attendance record is written (`checked_in`).
5. Staff can add or correct attendance with a reason.

Failure: expired QR, wrong branch, frozen/expired/blocked member, or duplicate same-window check-in is rejected.

### J6 — Assign workout

1. Trainer (or owner/admin) selects an authorised member.
2. Builds or reuses a plan from the exercise library.
3. Assigns a start date and days.
4. Member sees it as the active assigned plan.
5. PT members receive the assigned PT plan as primary.

Failure: trainer cannot assign to members they are not authorised for; exercises from another gym’s custom catalogue cannot leak.

### J7 — Log workout, nutrition, and progress

1. Member opens today’s workout, logs sets/reps/weight/notes.
2. Member logs food against a basic diet plan.
3. Member logs progress metrics and optional photos.
4. Assigned trainer can view that member’s logs.

Failure: a member cannot write another member’s logs; media is stored in object storage with access checks.

### J8 — Reminders and reports

1. Jobs enqueue membership-expiry and payment-due reminders.
2. Push is sent via FCM; in-app notification is stored.
3. Owner/admin opens reports: active members, revenue, attendance, upcoming expiries.

Reports are organisation-scoped (owner) or branch-scoped (admin). No cross-tenant aggregation except for super-admin org counts.

---

## 7. Apps and access

| Surface | Who | V1 |
| --- | --- | --- |
| Web | Super admin, owner, admin, trainer, member | Full operations + member/trainer workspaces |
| Android (Expo) | Member, PT member, trainer | Daily use: check-in, workouts, payments view, nutrition, progress, trainer assignment |
| API | All | NestJS, versioned, documented |

Owner/admin day-to-day management is web-first. Members and trainers can complete daily fitness and attendance work on Android.

---

## 8. Security and data rules (non-negotiable)

- Authorisation is enforced in the API. Hiding a button is not access control.
- Every organisation-owned query is scoped by `organisationId` from the session, never from an unchecked client argument alone.
- IDOR: load the target record, then prove the caller may access it.
- Payment webhook signatures are verified. Processing is idempotent.
- QR tokens are unguessable, short-lived, and branch-bound.
- Uploaded media is validated and stored in object storage.
- Money is integer paise. No floats.
- Financial events are append-only.
- Audit org mutations, role changes, refunds, and attendance corrections.

---

## 9. Acceptance criteria for this freeze

- [x] Organisation = company, branch = location, user ≠ member is written down.
- [x] Six V1 roles and the permission matrix are written down.
- [x] Eight critical journeys are mapped, including failure cases.
- [x] V1 in-scope list matches Linear ARA-67–ARA-125.
- [x] Deferred work is recorded in the V2 backlog above.
- [x] Tenant isolation, INR/paise, Razorpay, and Android-first are explicit.

---

## 10. Source of truth

| Decision | Document |
| --- | --- |
| What V1 is | This file |
| How the repo is laid out | ARA-67 |
| Schema and APIs | Later tickets; they must not contradict this file |

If a ticket disagrees with this freeze, stop and update this file first.
