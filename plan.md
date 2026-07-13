SubHive — On-Demand Teacher Staffing Platform

A MERN platform where verified school/college Principals/HODs post short-term teaching
requirements (1 day → several weeks), and verified teachers/educators apply — paid or
volunteer — to fill them.

2. Color Palette — "Academic Trust"

Design goal: institutions need to feel this is credible and official (navy/ink), while
teachers need to feel it's warm and human (amber/gold), with a clear verified signal (green).

css:root {
  /* Primary — Trust / Institution */
  --ink-900: #0F1C3F;   /* headers, nav, principal dashboard accents */
  --ink-700: #1E2F5C;
  --ink-500: #2E4374;

  /* Secondary — Warmth / Education */
  --amber-500: #E8A93A; /* primary CTA, "apply now", highlights */
  --amber-600: #C98A1F;
  --amber-100: #FCEFD8;

  /* Trust signal */
  --verified-500: #1E8E6E; /* verified badge, success states */
  --verified-100: #DFF4EC;

  /* Alert / urgent posting (e.g. "needed tomorrow") */
  --urgent-500: #D9534F;
  --urgent-100: #FBE7E6;

  /* Neutrals */
  --paper-0: #FAF9F6;   /* app background — warm off-white, not clinical white */
  --paper-100: #F1EFEA;
  --ink-100: #E7E9F0;   /* borders */
  --slate-600: #5B6478; /* secondary text */
  --slate-900: #1A1D26; /* primary text */
}

Typography: Sora or Manrope for headings (modern, institutional but not stiff),
Inter for body. Avoid pure black/pure white — use slate-900 on paper-0.

Tailwind config snippet:

jstheme: {
  extend: {
    colors: {
      ink: { 900:'#0F1C3F',700:'#1E2F5C',500:'#2E4374',100:'#E7E9F0' },
      amber: { 600:'#C98A1F',500:'#E8A93A',100:'#FCEFD8' },
      verified: { 500:'#1E8E6E',100:'#DFF4EC' },
      urgent: { 500:'#D9534F',100:'#FBE7E6' },
      paper: { 0:'#FAF9F6',100:'#F1EFEA' },
    },
    fontFamily: {
      heading: ['Sora','sans-serif'],
      body: ['Inter','sans-serif'],
    }
  }
}


3. Roles & Access Control

RoleVerification requiredCan doSuper AdminN/A (internal)Approve/reject institution & teacher verification, resolve disputes, view platform analytics, suspend accountsInstitution Admin (Principal/HOD/Registrar)Upload institution ID (UDISE/AISHE code, registration cert) → Admin reviewPost requirements (subject, grade/level, dates, paid/free, pay rate), review applicants, shortlist, message, rate teacher post-engagementEducator / Substitute TeacherUpload govt ID + degree/certification + optional past experience letters → Admin reviewBrowse/filter postings, set availability calendar, apply, chat, accept/decline offers, rate institutionCoordinator (optional, Phase 2)Assigned by Institution AdminSub-role scoped to one department, can post/review but not manage institution profile

Enforced rule: No user can log in and access role-based routes until verificationStatus === "approved".
Until then they land on a "Pending Verification" holding page. This is the backbone of trust for the whole marketplace — don't relax it even for MVP.

Auth stack: JWT (access + refresh token rotation), Argon2id password hashing, role
stored in JWT claims + re-checked server-side on every protected route (never trust the client role).
Optional: Google OAuth for faster institution onboarding.


4. Core Features

MVP (Phase 1–2)


Auth: register/login, role selection, document upload → pending → admin approval
Institution: create posting (subject, level, start date, end date/single-day toggle, paid/free, amount if paid, urgency flag)
Educator: browse postings (filter by subject, location, date, paid/free), apply
Institution: view applicants, shortlist, accept → auto-notify
Basic in-app notification (bell icon + email via Nodemailer)
Cloudinary: profile photo, ID docs, certificates (signed upload preset, folder-per-user)


Advanced (Phase 3+)


Availability calendar for teachers (so postings only surface to free-on-that-date teachers)
Real-time chat (Socket.io) between institution and shortlisted applicant
Ratings & reviews both directions post-engagement (builds the trust graph)
Map-based discovery (Mapbox/Google Maps) — "postings near me"
Payments (Razorpay for India) — escrow-style: institution funds on acceptance, released on completion confirmation
Verified badge tiers — e.g., "ID Verified," "Experience Verified," "Background Checked"
Smart matching score — rank applicants by subject match + proximity + rating + availability
Analytics dashboard for institutions (fill-rate, avg time-to-fill, spend)
Multi-language UI (regional language toggle — high value for school-segment in India)
PWA so teachers get a phone-like experience without an app store submission



5. Tech Stack


Frontend: React (Vite), Tailwind CSS, React Query, React Router, Zustand/Redux for auth state
Backend: Node.js + Express, MongoDB + Mongoose
Auth: JWT + refresh rotation, Argon2id, optional Google OAuth
Media: Cloudinary (signed uploads, folder structure subhive/{userId}/{docType})
Realtime: Socket.io for chat + live notifications
Payments: Razorpay (India-first) with webhook-based status sync
Maps: Mapbox GL JS (generous free tier) or Google Maps Places API
Deployment: Vercel (frontend), Render (backend), MongoDB Atlas (free tier), all free-tier friendly like your Insyght stack



6. Core Data Models (high level)

User          { name, email, passwordHash, role, verificationStatus, docs[], rating, createdAt }
Institution   { userId, institutionName, type(school|college), regNumber, address, geo, verifiedBadges[] }
Educator      { userId, subjects[], qualifications[], experienceYears, availability[], geo, verifiedBadges[] }
Posting       { institutionId, subject, level, startDate, endDate, isSingleDay, paid, amount, urgency, status }
Application   { postingId, educatorId, status(pending|shortlisted|accepted|rejected), message }
Engagement    { postingId, educatorId, institutionId, status(active|completed|disputed), paymentStatus }
Review        { engagementId, fromRole, toUserId, rating, comment }
Message       { conversationId, senderId, text, createdAt }


7. Master Build Prompt (for Cline / your MCP coding agent)

Paste this as the seed prompt for your agent — it mirrors the phased-roadmap style you used for Insyght, so Cline can execute sequentially without you having to re-explain architecture at each phase.

You are building "SubHive" — a full-stack MERN platform that connects verified school/college
administrators (Institutions) with verified educators (Teachers/Substitutes) for short-term
teaching assignments ranging from a single day to several weeks, either paid or volunteer.

STACK: React (Vite) + Tailwind CSS (frontend), Node.js + Express + MongoDB/Mongoose (backend),
Cloudinary (all media/document uploads), JWT auth with refresh token rotation, Argon2id password
hashing, Socket.io (chat + live notifications), Razorpay (payments, India-first), Mapbox GL JS
(location-based discovery). Use a pnpm monorepo: /apps/client, /apps/server, /packages/shared-types.

DESIGN SYSTEM: "Academic Trust" — navy/ink (#0F1C3F family) for institutional trust, warm amber
(#E8A93A family) for CTAs and warmth, green (#1E8E6E) exclusively for verified/success states,
red (#D9534F) reserved for urgent postings and destructive actions. Background is warm off-white
(#FAF9F6), never pure white. Headings in Sora, body in Inter. Generous whitespace, rounded-xl
cards, soft shadows — should feel like a credible institutional product, not a generic gig app.

CORE RULE — VERIFICATION GATE: Every user registers with a role (Institution Admin or Educator)
and must upload identity/credential documents to Cloudinary. verificationStatus starts as
"pending" and the user CANNOT access any role-scoped route until a Super Admin approves them.
Enforce this server-side on every protected endpoint, not just client-side routing.

ROLES: super_admin, institution_admin, educator (add coordinator as a stretch role scoped under
institution_admin). Role + verificationStatus are embedded in the JWT and re-validated per request.

BUILD IN THESE PHASES, ONE AT A TIME, WAITING FOR MY CONFIRMATION BEFORE MOVING TO THE NEXT:

PHASE 1 — Foundation: monorepo scaffold, Tailwind config with the design tokens above, MongoDB
connection, User/Institution/Educator schemas, JWT auth (register/login/refresh/logout), Argon2id
hashing, role-based route guards, Cloudinary signed-upload endpoint + document upload flow,
pending-verification holding page, Super Admin approve/reject dashboard.

PHASE 2 — Core Marketplace: Posting model + CRUD (institution_admin only), public posting feed
with filters (subject, level, date range, paid/free, location radius), Application model + apply
flow (educator only), institution applicant review screen (shortlist/accept/reject), status-driven
notifications (email via Nodemailer + in-app bell).

PHASE 3 — Trust & Matching: Educator availability calendar, matching score algorithm (subject
match + proximity + rating + availability overlap), Engagement lifecycle (active → completed),
two-way Review/Rating system unlocked only after engagement completion, verified badge tiers.

PHASE 4 — Realtime & Payments: Socket.io chat between institution and shortlisted/accepted
educator, live notification delivery, Razorpay integration for paid postings (fund-on-accept,
release-on-completion-confirmation, webhook-based status sync), payment history for both roles.

PHASE 5 — Discovery & Polish: Mapbox-based "postings near me" view, institution analytics
dashboard (fill rate, avg time-to-fill, spend), PWA manifest + service worker, multi-language
toggle (start with English + Hindi), accessibility pass, empty/loading/error states everywhere.

For each phase: scaffold the code, explain what you built, list any env vars I need to add, and
stop for my review before continuing. Do not skip the verification-gate logic anywhere — it is
the core trust mechanism of the entire platform.

SubHive — UI Design System & Component Spec

Grounding the design

The subject is a staffroom, not a generic marketplace. Real schools run on physical
artifacts: the staffroom noticeboard where urgent cover requests get pinned, the index card,
the rubber ink stamp on a verified document, the timetable grid, the roll-call register. That
vernacular is where this design pulls from — not a generic SaaS dashboard look.

Signature element: a rubber-stamp "VERIFIED" mark that visibly stamps down (a quick
scale+rotate+ink-bleed animation) wherever trust is being established — institution badges,
teacher credential cards, the trust section of the landing page. It's the one place the design
spends its boldness. Everything else stays quiet and disciplined around it.

(Deliberately avoided: cream-background+serif+terracotta, near-black+neon-accent, and
zero-radius broadsheet layouts — these are the current AI-generic defaults, and none of them
suit a warm, credibility-first education product anyway.)


1. Token System

Color (6 named values):

--ink-900:      #0F1C3F   /* headers, nav, primary text on light */
--amber-500:    #E8A93A   /* primary CTA, pins, highlights */
--verified-600: #1E8E6E   /* the stamp, badges, success */
--urgent-500:   #D9534F   /* urgent-cover tags only — never decorative */
--paper-0:      #FAF9F6   /* base background — index-card cream, not pure white */
--cork-700:     #7A5432   /* noticeboard texture, card borders, pin shadows */

Type (3 roles):


Display — Fraunces (serif, has real character, variable optical size). Used only for
the hero headline and section titles — feels like the top of a report card or official
letterhead, not a tech startup.
Body — Inter. All paragraph and UI text. Neutral, highly legible at small sizes.
Utility/Stamp — Space Mono. Reserved for badges, dates, "VERIFIED" stamps, posting IDs,
urgency tags. Its typewriter quality is what sells the noticeboard/index-card feeling —
don't use it for body copy or it'll feel gimmicky.


Radius & elevation: cards use rounded-lg (not fully square — index cards have soft
corners) with a soft double-shadow (paper lift + pin shadow), never a harsh drop shadow.

Spacing: generous — treat whitespace as the "desk" the cards sit on. Base unit 8px,
section padding minimum 96px on desktop.


2. Landing Page — Section by Section

┌─────────────────────────────────────────────────────────┐
│  NAV: SubHive logo (stamp mark) · Find Cover · Post a    │
│  Requirement · Log in · [Get Verified] (amber CTA)       │
├─────────────────────────────────────────────────────────┤
│  HERO — cork-textured panel, paper-0 elsewhere           │
│                                                           │
│  "Someone called in sick.                                │
│   Third period still needs a teacher."   ← Fraunces, ink │
│                                                           │
│  [3 postings pinned as rotated index cards, -4°/+2°/-1°, │
│   each straightens + lifts on hover]                     │
│   Card: subject · grade · date · paid/free · urgent tag  │
│                                                           │
│  [ Post a requirement ]  [ Browse open postings ]        │
└─────────────────────────────────────────────────────────┘
│  TRUST STRIP — "Every profile is stamped, not just       │
│  signed up." → 3 verification stamp icons animate in on  │
│  scroll (ID Verified / Credential Verified / Rated by     │
│  Institutions) — THIS is the signature moment.           │
├─────────────────────────────────────────────────────────┤
│  HOW IT WORKS — real sequence, numbering justified here: │
│  01 Register & get verified → 02 Post or browse →        │
│  03 Match & confirm → 04 Teach, get paid, get rated       │
│  (rendered like a timetable/period strip, not generic     │
│   numbered circles)                                       │
├─────────────────────────────────────────────────────────┤
│  LIVE POSTING FEED PREVIEW — 4-5 real-looking cards in a │
│  loose grid (slightly staggered, not a rigid table) —     │
│  proves the marketplace has real activity                 │
├─────────────────────────────────────────────────────────┤
│  FOR INSTITUTIONS  /  FOR EDUCATORS — two-column split,    │
│  each with its own short pitch + single CTA                │
├─────────────────────────────────────────────────────────┤
│  FOOTER — ink-900 background, paper-0 text, minimal        │
└─────────────────────────────────────────────────────────┘

Motion: page-load does one orchestrated sequence — the three hero cards drop/pin in
sequence (150ms stagger), nothing else animates on load. Scroll-triggered: the trust stamps
"stamp down" once, on first view only. Respect prefers-reduced-motion — swap stamp animation
for a simple fade.


3. Component Library

ComponentDesign notesPosting CardIndex-card shape, subtle rotation in feed/grid contexts (flattens in list view), urgency tag top-right in urgent-500 only if genuinely urgent (<48hrs), paid/free shown as a small amber or slate pill, never both bold.Verified BadgeCircular stamp shape, verified-600, Space Mono label, slight rotation (−3°) to look hand-stamped, not a flat Material-style checkmark.Primary Buttonamber-500 fill, ink-900 text (not white — better contrast, warmer), rounded-md, no gradient.Secondary Buttonink-900 outline, transparent fill.Urgent Tagurgent-100 bg, urgent-500 text, Space Mono, small, used sparingly — if everything is urgent nothing is.Availability Calendar (educator)Grid styled like a school timetable, not a generic date-picker — days as columns, "free/booked/tentative" as row states with color, not icons.Applicant Review List (institution)Each applicant as a compact card: photo, verified stamp, subject-match %, rating stars, one-line availability confirmation, Accept/Decline as clear text buttons not icon-only.Chat WidgetSlide-up panel, paper-0 bg, messages in rounded bubbles — institution bubbles ink-900/white text, educator bubbles paper-100/ink-900 text, timestamps in Space Mono small caps.Notification BellAmber dot badge only when unread — no numeric count clutter unless >1, in which case show count.Empty StatesWritten in the interface's voice, action-oriented: "No postings yet. When a school near you needs cover, it'll show up here." + a single CTA. Never a generic "No data found."ToastsConfirm exact action taken: "Posting published," "Application sent," "Payment released" — matches the button label that triggered it.Rating Starsamber-500 fill, outline cork-700 when empty — avoid the default yellow-on-white look.


4. Accessibility & Quality Floor


All interactive elements have a visible focus ring in amber-500 at 2px offset
Color is never the only signal — urgent tags carry a label, not just red
Minimum 4.5:1 contrast for body text (ink-900 on paper-0 = 14.8:1, plenty of headroom)
Fully responsive down to 360px width — hero cards stack vertically and lose rotation on mobile (rotation reads as clutter at small sizes)
Stamp/pin animations respect prefers-reduced-motion: reduce



5. UI Build Prompt (paste into Cline / your MCP agent, after Phase 1 backend is scaffolded)

Build the SubHive frontend UI using React (Vite) + Tailwind CSS, following this exact design
direction — do not default to a generic SaaS look.

CONCEPT: The visual language is a school staffroom noticeboard, not a generic dashboard.
Postings are styled as pinned index cards (rounded-lg, soft double shadow, slight rotation
in grid/feed views that straightens on hover). Verification is represented by a rubber-stamp
motif — a circular badge in verified-600 with a slight counter-rotation, using Space Mono for
its label, that visibly "stamps down" (scale-in + slight rotate + settle, ~250ms) the first time
it scrolls into view. This stamp animation is the single signature moment of the product —
do not add competing animations elsewhere; keep everything else quiet and disciplined.

TOKENS:
Colors: ink-900 #0F1C3F, amber-500 #E8A93A, verified-600 #1E8E6E, urgent-500 #D9534F,
paper-0 #FAF9F6, cork-700 #7A5432. Background is paper-0, never pure white.
Type: Fraunces for the hero headline and section titles only, Inter for all body/UI text,
Space Mono for badges, dates, urgency tags, and posting IDs only — never for body copy.
Radius: rounded-lg on cards, rounded-md on buttons. Spacing: generous, 96px+ section padding
on desktop, 8px base unit.

BUILD THE LANDING PAGE with these sections in order: (1) Nav with logo, primary nav links,
and an amber "Get Verified" CTA. (2) Hero: Fraunces headline about last-minute cover need,
three pinned/rotated posting-card previews that drop in with a 150ms stagger on load, two CTAs
("Post a requirement" / "Browse open postings"). (3) Trust strip: three verification stamp
icons that animate in (stamp-down effect) on scroll, first-view only. (4) How it works: four
real sequential steps (Register & get verified → Post or browse → Match & confirm → Teach, get
paid, get rated) styled like a timetable/period strip, not generic numbered circles. (5) Live
posting feed preview: 4-5 posting cards in a loosely staggered grid. (6) Two-column split "For
Institutions" / "For Educators" each with a short pitch and one CTA. (7) Footer in ink-900 with
paper-0 text, minimal links.

THEN BUILD these reusable components as a shared component library: PostingCard (with
urgent/paid-or-free variants), VerifiedBadge (the stamp), PrimaryButton, SecondaryButton,
UrgentTag, AvailabilityCalendar (styled as a timetable grid, not a generic date picker),
ApplicantReviewCard, ChatWidget (slide-up panel), NotificationBell (dot badge, count only when
>1), EmptyState (voice-driven copy + single CTA, no generic "no data found"), Toast (confirms
the exact action taken, matching the triggering button's label), RatingStars (amber fill,
cork-700 outline when empty).

ACCESSIBILITY: visible amber focus rings at 2px offset on every interactive element, never rely
on color alone (urgent tags always carry a text label), minimum 4.5:1 text contrast, responsive
down to 360px (hero cards stack and lose rotation on mobile — rotation should read as clutter at
small sizes, not charm), and respect prefers-reduced-motion by swapping the stamp animation for
a plain fade.

Build the landing page first, take a screenshot, and check it against this brief before moving
to the shared component library.