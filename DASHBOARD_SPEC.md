# AI Agent Platform — Company Dashboard
## Complete Design Specification
**Produced by Ghadeer — Creative Director / UI-UX**
**Status: Implementation-ready. Reem implements directly from this spec.**
**Date: 2026-03-28**

---

## 0. Global Design Decisions

### 0.1 Light Mode vs. Dark Mode — Ghadeer's Decision

**Decision: Light mode only.**

**Justification:** The brand identity is a light-mode-first system. The marketing site is entirely light mode. Midnight (`#0E0E0E`) is a text color, not a background. The gold (`#C19B4D`) is a warm accent that reads as premium against white and off-white — it loses its identity weight on dark backgrounds where it risks looking like an ordinary yellow. A dark dashboard would require a completely separate token system that diverges from the established brand. The dashboard must feel like a continuation of the marketing site, not a separate product. Light mode preserves that continuity.

The dashboard does not need dark mode for functional reasons either: this is a business admin tool used during business hours on desktops, not a late-night consumer app.

---

### 0.2 Mode: Dashboard App (not a marketing page)

The dashboard is an application, not a content site. The section-alternating rhythm of the marketing site does not apply here. Instead, the dashboard uses:

- **Background:** `#FAFAF8` (Off-White) — persistent app shell background
- **Content surfaces:** `#FFFFFF` (White) — cards, panels, modals
- **Sidebar:** `#FFFFFF` with `border-right: 1px solid #E8E4DE`
- **Top bar (header):** `#FFFFFF` with `border-bottom: 1px solid #E8E4DE`
- No alternating section backgrounds inside the app shell

---

### 0.3 Typography in Dashboard Context

The dashboard scales are tighter than the marketing site — this is dense information UI.

| Use Case | Size | Weight | Letter Spacing |
|----------|------|--------|----------------|
| Page title | 22px | 700 | -0.02em |
| Section heading | 16px | 700 | -0.01em |
| Card title | 15px | 700 | -0.01em |
| Metric number (large) | 28px | 800 | -0.03em |
| Metric number (small) | 20px | 700 | -0.02em |
| Body / description | 14px | 400 | — |
| Label / caption | 12px | 600 | 0.02em |
| Table cell | 14px | 400 | — |
| Table header | 11px | 700 | 0.06em (UPPERCASE) |
| Sidebar nav link | 14px | 500 | — |
| Button (standard) | 13px | 600 | — |
| Input | 14px | 400 | — |
| Badge / chip | 11px | 600 | 0.02em |

English: Plus Jakarta Sans. Arabic: Tajawal. No exceptions.

---

### 0.4 Spacing in Dashboard Context

Base unit: 4px. All values are multiples of 4.

| Context | Value |
|---------|-------|
| Sidebar width | 240px (collapsed: 0px off-canvas) |
| Top bar height | 60px |
| Page content padding (sides) | 32px (mobile: 16px) |
| Page content padding (top) | 28px |
| Card padding | 24px |
| Table row height | 52px |
| Card gap (grid) | 16px |
| Input padding | 10px 14px |
| Sidebar nav item padding | 10px 16px |
| Sidebar section gap | 24px |
| Metric card min-width | 200px |

---

### 0.5 RTL Rules for Dashboard

- `dir="rtl"` on `<html>` when language is Arabic
- Sidebar moves to right edge. Main content fills left.
- All flex rows reverse. Border sides swap.
- Icons that indicate direction (arrows, chevrons) mirror via `transform: scaleX(-1)` — do NOT use separate icon assets
- Table columns read right-to-left
- Sidebar active border accent moves from `border-left` to `border-right`

---

### 0.6 Color Tokens (unchanged from brand, re-stated for dashboard context)

```
Background shell:   #FAFAF8
Surface (cards):    #FFFFFF
Border:             #E8E4DE
Border light:       #F0EDE8
Text primary:       #0E0E0E
Text muted:         #6B6B6B
Text light:         #9A9A9A
Gold accent:        #C19B4D
Gold dark:          #A07E37
Gold tint:          #F7F0E2
Gold tint deep:     #F0E8D4
Success green:      #2A9E6A
Success green BG:   #EAF7F1
Warning amber:      #E8A020
Warning amber BG:   #FEF4E2
Error red:          #D94F4F
```

---

### 0.7 Shared Component Spec (Used Across All Screens)

#### Status Badge
- Border-radius: 9999px (pill)
- Font: 11px, weight 600, letter-spacing 0.02em
- Padding: 3px 10px
- **Active:** background `#EAF7F1`, text `#2A9E6A`, dot `#2A9E6A`
- **Inactive:** background `#F5F3EE`, text `#9A9A9A`, dot `#9A9A9A`
- **Idle:** background `#FEF4E2`, text `#E8A020`, dot `#E8A020`
- Dot: 6px circle, left of text (right in RTL), margin 6px

**EN copy:** Active / Inactive / Idle
**AR copy:** نشط / غير نشط / خامل

#### Empty State
- Centered in container. Padding: 64px 24px.
- Icon: 40px × 40px, color `#E8E4DE`
- Title: 15px, weight 700, `#0E0E0E`
- Sub: 13px, weight 400, `#6B6B6B`

#### Confirmation Modal
- Overlay: `rgba(14,14,14,0.45)` full-screen
- Card: white, `--radius-2xl` (24px), padding 32px, max-width 400px, shadow-xl
- Title: 16px, weight 700
- Body: 14px, weight 400, Text Muted
- Buttons: destructive action uses `background: #D94F4F` + white text (pill), cancel uses ghost
- Gap between buttons: 8px

**EN:** "Are you sure?" / "This cannot be undone." / "Cancel" / "Delete"
**AR:** "متأكد؟" / "ما تقدر ترجعها." / "إلغاء" / "احذف"

#### Toast Notifications
- Position: bottom-right (bottom-left in RTL)
- Width: 320px
- Background: white
- Border-left: 4px solid (green for success, `#D94F4F` for error, gold for info) — border-right in RTL
- Border-radius: `--radius-lg` (12px)
- Shadow: `--shadow-lg`
- Font: 13px, weight 500
- Auto-dismiss: 4 seconds

**EN success:** "Saved successfully."
**EN error:** "Something went wrong. Try again."
**AR success:** "تم الحفظ."
**AR error:** "صار خطأ. حاول مرة ثانية."

#### Page Header (reused on every screen)
- Height: 60px
- Contains: page title (left/right in RTL) + primary action button (right/left in RTL)
- Border-bottom: `1px solid #E8E4DE`
- Background: `#FFFFFF`
- Padding: 0 32px (mobile: 0 16px)

---

## 1. App Shell Layout

### 1.1 Structure

```
┌─────────────────────────────────────────────┐
│  SIDEBAR (240px)   │   MAIN CONTENT AREA    │
│                    │                         │
│  [Logo]            │  [Top Bar 60px]         │
│  [Nav Items]       │  [Page Content]         │
│                    │                         │
│  [bottom section]  │                         │
└─────────────────────────────────────────────┘
```

On mobile (< 768px): Sidebar is off-canvas (transforms `translateX(-100%)` in LTR, `translateX(100%)` in RTL). Hamburger button appears in top bar. Overlay covers main content when sidebar is open.

### 1.2 Sidebar Spec

**Dimensions:** 240px wide, full viewport height, fixed position, z-index 100
**Background:** `#FFFFFF`
**Border:** `border-right: 1px solid #E8E4DE` (becomes `border-left` in RTL)
**Shadow (mobile only):** `--shadow-xl`

**Sidebar Header (top 68px):**
- Logo mark: 28×28 SVG (gold rounded square with white M-path)
- Wordmark: 15px, weight 700, `#0E0E0E`, letter-spacing -0.01em
- Gap between mark and wordmark: 10px
- Padding: 0 20px
- Border-bottom: `1px solid #E8E4DE`

**Navigation Section:**
Padding-top: 16px. Padding: 0 12px.

Nav item base:
- Height: 40px
- Border-radius: `--radius-md` (8px)
- Padding: 10px 16px
- Font: 14px, weight 500
- Color: `#6B6B6B` (inactive)
- Gap between icon and label: 10px
- Transition: `background 0.15s ease, color 0.15s ease`
- Hover: background `#F5F3EE`, color `#0E0E0E`

Nav item active:
- Background: `#F7F0E2` (Gold Tint)
- Color: `#C19B4D` (Kuwait Gold)
- Border-left: 3px solid `#C19B4D` (border-right in RTL) — this cuts into the padding so the content stays aligned
- Font-weight: 600
- Shadow: `--shadow-sm`

Nav icon: 18px × 18px, stroke-based, color inherits from nav item

**Nav items (in order):**

| Icon | EN Label | AR Label | Route |
|------|----------|----------|-------|
| Grid/squares | Dashboard | الرئيسية | /dashboard |
| Bot/robot | Agents | الوكلاء | /dashboard/agents |
| MessageSquare | Conversations | المحادثات | /dashboard/conversations |
| Brain | Memory | الذاكرة | /dashboard/memory |
| Settings | Settings | الإعدادات | /dashboard/settings |

**Sidebar Footer (bottom 72px):**
- Border-top: `1px solid #E8E4DE`
- Padding: 16px 20px
- Company name: 13px, weight 600, `#0E0E0E` — truncate with ellipsis
- Sub-line: 11px, weight 400, `#9A9A9A`
  - EN: "Company Admin"
  - AR: "مدير الشركة"
- Sign out link: 12px, weight 500, `#D94F4F`, hover underline
  - EN: "Sign out"
  - AR: "خروج"

**Mobile Hamburger Button:**
- Position: fixed, top 14px, left 16px (right 16px in RTL)
- 32×32px, border-radius `--radius-md`
- Background: transparent, hover: `#F5F3EE`
- Icon: three horizontal lines (Lucide Menu icon), 20px, color `#0E0E0E`

---

## 2. Screen 1 — Login Page

### 2.1 Layout

Full viewport. Centered card. Background: `#FAFAF8`.
Optional subtle pattern: 1px dot grid, 24px spacing, color `rgba(193,155,77,0.06)` — same as hero grid on marketing site.

Card:
- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-2xl` (24px)
- Padding: 40px
- Width: 420px (mobile: calc(100% - 32px), max 420px)
- Shadow: `--shadow-lg`
- Centered: `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%)`

### 2.2 Card Structure (top to bottom)

**1. Logo lockup**
- Logo mark (32×32, gold rounded square with white M-path)
- Wordmark: 17px, weight 700, `#0E0E0E`
- Gap: 10px
- Centered horizontally
- Margin-bottom: 28px

**2. Heading**
- EN: "Welcome back."
- AR: "أهلاً وسهلاً."
- Size: 22px, weight 700, `#0E0E0E`, letter-spacing -0.02em
- Centered
- Margin-bottom: 6px

**3. Subheading**
- EN: "Sign in to your company dashboard."
- AR: "سجّل دخولك لـ Dashboard شركتك."
- Size: 14px, weight 400, `#6B6B6B`
- Centered
- Margin-bottom: 32px

**4. Email field**
- Label: EN "Email address" / AR "البريد الإلكتروني"
- Label: 13px, weight 600, `#0E0E0E`, margin-bottom 6px
- Input: full-width, padding 10px 14px, border `1.5px solid #E8E4DE`, border-radius 12px, font 14px
- Placeholder EN: "you@company.kw"
- Placeholder AR: "بريدك@شركتك.kw"
- Focus: border `#C19B4D`, ring `rgba(193,155,77,0.12)` 3px
- Margin-bottom: 16px

**5. Password field**
- Label: EN "Password" / AR "كلمة المرور"
- Input: same spec as email
- Type: password with show/hide toggle (eye icon, 18px, `#9A9A9A`, right-aligned inside input — left-aligned in RTL)
- Margin-bottom: 8px

**6. Forgot password link**
- Aligned right (left in RTL)
- EN: "Forgot password?"
- AR: "نسيت كلمة المرور؟"
- Font: 13px, weight 500, `#C19B4D`
- Hover: `#A07E37`, underline
- Margin-bottom: 24px

**7. Sign In button**
- `.btn--full` — full width, border-radius 12px (overrides pill as per brand rules for form CTAs)
- Background: `#C19B4D`, text white, font 14px weight 600
- Height: 44px
- EN: "Sign In"
- AR: "تسجيل الدخول"
- Hover: `#A07E37`, lifts `translateY(-1px)`, gold shadow `0 4px 16px rgba(193,155,77,.35)`
- Loading state: replace text with animated 20px spinner (3 dots pulsing), button stays same width, disabled

**8. Error message (conditional)**
- Appears below button when credentials are wrong
- Background: `rgba(217,79,79,0.06)`
- Border: `1px solid rgba(217,79,79,0.3)`
- Border-radius: `--radius-md` (8px)
- Padding: 10px 14px
- Font: 13px, weight 500, `#D94F4F`
- EN: "Incorrect email or password. Try again."
- AR: "البريد أو كلمة المرور غلط. حاول مرة ثانية."
- Margin-top: 12px

**9. Footer note**
- EN: "This dashboard is for authorized company admins only."
- AR: "هذا الـ Dashboard للمدراء المصرّح لهم بس."
- Font: 12px, weight 400, `#9A9A9A`
- Centered
- Margin-top: 28px

### 2.3 Accessibility

- Tab order: Email → Password → Show/Hide toggle → Forgot password → Sign In
- `aria-label` on show/hide toggle: EN "Show password" / AR "أظهر كلمة المرور"
- Error message: `role="alert"` so it is announced by screen readers

---

## 3. Screen 2 — Main Dashboard (Overview)

### 3.1 Page Header

- Title EN: "Dashboard"
- Title AR: "الرئيسية"
- No primary action button on this screen

### 3.2 Layout (top to bottom)

```
[Section Label]     OVERVIEW / نظرة عامة
[Metric Cards Row]
[Two-column: Agent Status Cards | Recent Conversations]
[Token Usage Bar]
```

### 3.3 Section Label

- Pattern: gold line 20px × 1.5px + label text
- EN: "OVERVIEW"
- AR: "نظرة عامة"
- 12px, weight 700, letter-spacing 0.1em, uppercase, `#C19B4D`
- Margin-bottom: 20px

### 3.4 Metric Cards Row

Grid: 4 columns, 16px gap. Mobile: 2 columns. (Mobile < 480px: 1 column)

Each metric card:
- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-xl` (16px)
- Padding: 24px
- Hover: border becomes `rgba(193,155,77,0.4)`, lifts `translateY(-2px)`, `--shadow-md`

**Card 1 — Messages Today**
- Icon: MessageSquare, 20px, `#C19B4D`, inside 36×36 container with background `#F7F0E2`, border-radius 8px
- Label EN: "Messages Today" | AR: "الرسائل اليوم"
- Number: 28px, weight 800, `#0E0E0E`, letter-spacing -0.03em
- Sub-label EN: "vs. {N} yesterday" | AR: "مقارنة بـ {N} أمس"
- Sub-label: 12px, weight 500, `#6B6B6B`
- If positive delta: add `+{N}%` in `#2A9E6A` after the sub-label | If negative: `{N}%` in `#D94F4F`

**Card 2 — Resolution Rate**
- Icon: CheckCircle, 20px, `#C19B4D`
- Label EN: "Resolution Rate" | AR: "نسبة الحل"
- Number: `{N}%` — same spec as Card 1
- Sub-label EN: "Conversations resolved without escalation" | AR: "محادثات اتحلّت بدون تصعيد"

**Card 3 — Avg. Response Time**
- Icon: Zap, 20px, `#C19B4D`
- Label EN: "Avg. Response Time" | AR: "متوسط وقت الرد"
- Number: `{N}s` or `{N}ms`
- Sub-label EN: "Per message" | AR: "لكل رسالة"

**Card 4 — Active Agents**
- Icon: Bot, 20px, `#C19B4D`
- Label EN: "Active Agents" | AR: "الوكلاء النشطين"
- Number: `{N} / {total}` — total in Text Muted, smaller (18px)
- Sub-label EN: "Online right now" | AR: "شغّالين الحين"

### 3.5 Two-Column Section

Grid: `1fr 1.4fr`, gap 16px. Tablet (< 900px): 1 column, stacked. Card heights equalize via `align-items: stretch`.

#### Left Column — Agent Status Cards

Container:
- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-xl`
- Padding: 24px
- Title EN: "Agent Status" | AR: "حالة الوكلاء"
- Title: 15px, weight 700, `#0E0E0E`
- "View all" link (top-right / top-left in RTL): 13px, weight 500, `#C19B4D` → underline on hover

Each agent row:
- Height: 52px
- Border-bottom: `1px solid #F0EDE8` (last row: no border)
- Flex row: [status dot + name] ... [channel chip] ... [message count]
- Status dot: 8px circle, color matches badge (green/amber/grey)
- Agent name: 14px, weight 600, `#0E0E0E`
- Channel chip: `.tag` pattern — 11px, pill, `#F5F3EE` background, `#6B6B6B` text
- Message count: 13px, weight 500, `#6B6B6B`
- Hover: background `#FAFAF8`

Empty state (no agents yet):
- Icon: Bot, 32px, `#E8E4DE`
- EN: "No agents yet." | AR: "ما في وكلاء الحين."
- EN sub: "Create your first agent to get started." | AR: "أنشئ أول وكيل لك وابدأ."
- CTA link: EN "Create Agent" / AR "أنشئ وكيل" — gold text, 13px, weight 600

#### Right Column — Recent Conversations

Container: same base card spec as left column
- Title EN: "Recent Conversations" | AR: "أحدث المحادثات"
- "View all" link: same spec as above

Each conversation row:
- Height: 56px
- Border-bottom: `1px solid #F0EDE8`
- Contains: [avatar circle] [conversation ID + agent name] ... [channel chip] ... [time stamp]
- Avatar: 32×32, border-radius `--radius-full`, background `#F0E8D4`, initials 12px weight 700 `#C19B4D` (from agent name first letter)
- Conversation ID: 13px, weight 600, `#0E0E0E` — format `#CONV-0001`
- Agent name below ID: 11px, weight 400, `#9A9A9A`
- Channel chip: `.tag` spec
- Timestamp: 11px, weight 500, `#9A9A9A` — relative: "2m ago" / "منذ دقيقتين"
- Hover: background `#FAFAF8`, cursor pointer → navigate to conversation detail

Empty state:
- EN: "No conversations yet." | AR: "ما في محادثات الحين."

### 3.6 Token Usage Bar

Full-width card below two-column section. Margin-top: 16px.

- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-xl`
- Padding: 24px
- Flex row: [left labels] ... [right: reset date]

Left:
- Title EN: "Token Budget" | AR: "ميزانية الـ Tokens"
- 15px, weight 700, `#0E0E0E`
- Sub: EN "{N} tokens used of {total}" | AR: "استخدمت {N} token من أصل {total}"
- 13px, weight 400, `#6B6B6B`

Right:
- EN: "Resets {date}" | AR: "يتجدد {date}"
- 12px, weight 500, `#9A9A9A`

Progress bar:
- Track: `#F5F3EE`, height 8px, border-radius 9999px, margin-top 16px
- Fill: `#C19B4D` by default
  - If > 80% used: fill becomes `#E8A020` (amber)
  - If > 95% used: fill becomes `#D94F4F` (red)
- Animated fill on load: width transitions from 0 to final value over 0.6s ease

Percentage label: right-aligned (left in RTL). 13px, weight 700, `#0E0E0E`. EN: "{N}% used" | AR: "{N}% مستخدم"

---

## 4. Screen 3 — Agents Page

### 4.1 Page Header

- Title EN: "Agents" | AR: "الوكلاء"
- Primary action button (top-right / top-left in RTL):
  - EN: "+ New Agent" | AR: "+ وكيل جديد"
  - `.btn--primary` pill, padding 10px 20px, 13px weight 600

### 4.2 Layout

Section label below page header:
- EN: "YOUR AGENTS" | AR: "وكلاؤك"

Agent cards grid:
- 3 columns, 16px gap
- Tablet (< 900px): 2 columns
- Mobile (< 600px): 1 column

### 4.3 Agent Card Spec

- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-xl` (16px)
- Padding: 24px
- Hover: border `rgba(193,155,77,0.4)`, lifts `translateY(-2px)`, `--shadow-md`
- Cursor: pointer — clicking card navigates to Agent Detail

**Card structure (top to bottom):**

**Row 1 (flex, space-between):**
- Left: Agent avatar circle — 40×40, border-radius `--radius-full`, background `#F0E8D4`, agent name initial, 16px weight 700 `#C19B4D`
- Right: Status badge (Active/Inactive/Idle spec from §0.7)
- Plus a kebab (three dots) icon button — 28×28, border-radius `--radius-md`, hover background `#F5F3EE`
  - Kebab dropdown: Edit / Deactivate / Delete
  - EN: "Edit" / "Deactivate" / "Delete" | AR: "تعديل" / "تعطيل" / "احذف"

**Row 2:** Agent name
- 16px, weight 700, `#0E0E0E`
- Margin-top: 12px

**Row 3:** Description (if any)
- 13px, weight 400, `#6B6B6B`
- Max 2 lines, overflow: ellipsis
- Margin-top: 4px

**Row 4:** Channel chip
- `.tag` spec
- Icon inside chip: 10px stroke icon matching channel type
- EN channel names: Web Chat / WhatsApp / API — keep in English for both languages

**Divider:** `1px solid #F0EDE8`, margin: 16px 0

**Stats row (flex, gap 24px):**
- **Messages:** icon MessageSquare 14px `#9A9A9A` + count 13px weight 600 `#0E0E0E`
  - Label: EN "messages" | AR "رسالة"
- **Last active:** icon Clock 14px `#9A9A9A` + relative time
  - EN: "Active 2h ago" | AR: "آخر نشاط منذ ساعتين"
  - If never active: EN "Never activated" | AR "ما نشط بعد"

### 4.4 Empty State (no agents)

Centered in grid area. Padding 80px 24px.
- Icon: Bot, 48px, `#E8E4DE`
- Title EN: "No agents yet." | AR: "ما أنشأت أي وكيل بعد."
- Sub EN: "Create your first agent and connect it to a channel." | AR: "أنشئ أول وكيل وربطه بـ Channel."
- CTA: `.btn--primary` pill — EN "+ Create Your First Agent" | AR "+ أنشئ أول وكيل"

---

## 5. Screen 4 — Agent Detail / Edit Page

### 5.1 Page Header

- Back button (left side / right side in RTL): ChevronLeft icon + EN "Agents" | AR "الوكلاء" — 13px, weight 500, `#6B6B6B`, hover `#0E0E0E`
- Title: agent name (editable inline — click to edit, shows text input on click)
- Primary action: EN "Save Changes" | AR "حفظ التغييرات" — `.btn--primary`
- Secondary action: EN "Cancel" | AR "إلغاء" — `.btn--ghost` — both appear only when there are unsaved changes

### 5.2 Layout

Two-column layout: `1fr 340px`, gap 16px. Tablet/mobile (< 900px): 1 column, right column moves below.

**Left column:** Main config (Name, Description, Instructions, Rules, Memory)
**Right column:** Sidebar config (Channel, Model, Danger Zone)

### 5.3 Left Column

#### Card 1 — Basic Info

- Background: white, border, `--radius-xl`, padding 24px
- Card title EN: "Basic Information" | AR: "المعلومات الأساسية"
- Card title: 15px, weight 700, `#0E0E0E`, margin-bottom 20px
- Border-bottom: `1px solid #F0EDE8`, padding-bottom 16px

Fields:

**Agent Name**
- Label EN: "Name" | AR: "الاسم"
- Input spec from §0.7 global form inputs
- Placeholder EN: "e.g. Support Agent" | AR: "مثال: وكيل الدعم"

**Description**
- Label EN: "Description" | AR: "الوصف"
- Textarea — same border/radius/focus spec as input — height 80px, resize: vertical
- Placeholder EN: "What does this agent do?" | AR: "شنو يسوّي هذا الوكيل؟"

**Personality / System Instructions**
- Label EN: "Personality & Instructions" | AR: "الشخصية والتعليمات"
- Sub-label EN: "This is the system prompt base. The rules engine adds to it automatically." | AR: "هذا هو الـ System Prompt الأساسي. الـ Rules تنضاف له تلقائياً."
- Sub-label: 12px, weight 400, `#9A9A9A`, margin-bottom 8px
- Textarea — height 140px, monospace font inside? No — keep brand font. Line-height 1.7.
- Placeholder EN: "You are a helpful assistant for {Company Name}. You respond in a professional tone..." | AR: "أنت وكيل مساعد لـ {اسم الشركة}. تردّ بأسلوب محترم..."

#### Card 2 — Rules

- Background: white, border, `--radius-xl`, padding 24px
- Card title EN: "Rules" | AR: "القواعد"
- Add rule button (top-right / top-left RTL): EN "+ Add Rule" | AR "+ أضف قاعدة" — ghost button, 12px

Rule type tabs (filter strip):
- Pill-style tab strip. All | BEHAVIOR | RESTRICTION | PERSONA | ESCALATION
- EN tab labels: All / Behavior / Restriction / Persona / Escalation
- AR tab labels: الكل / سلوك / قيود / شخصية / تصعيد
- Active tab: `#F7F0E2` background, `#C19B4D` text, `1px solid rgba(193,155,77,0.4)` border
- Inactive: `#F5F3EE` background, `#6B6B6B` text
- Font: 11px, weight 600, letter-spacing 0.04em
- Padding: 5px 12px, border-radius 9999px

Each rule row:
- Flex row: [type badge] [rule content] ... [edit icon] [delete icon]
- Border-bottom: `1px solid #F0EDE8`
- Padding: 12px 0

Type badge colors:
- BEHAVIOR: background `#EAF7F1`, text `#2A9E6A`
- RESTRICTION: background `rgba(217,79,79,0.08)`, text `#D94F4F`
- PERSONA: background `#F7F0E2`, text `#A07E37`
- ESCALATION: background `#FEF4E2`, text `#E8A020`
- Badge: 9px weight 700 letter-spacing 0.06em uppercase, padding 3px 8px, pill

Rule content:
- 14px, weight 400, `#0E0E0E`
- Truncate at 1 line, expand on click

Edit icon: Pencil, 16px, `#9A9A9A`, hover `#C19B4D`
Delete icon: Trash2, 16px, `#9A9A9A`, hover `#D94F4F`

**Add/Edit Rule — inline form (expands below the tabs when "+ Add Rule" is clicked):**
- Inline card: background `#FAFAF8`, border `1px solid #E8E4DE`, border-radius `--radius-lg`, padding 16px, margin-top 12px
- Type selector: dropdown — options: Behavior / Restriction / Persona / Escalation (EN) | سلوك / قيود / شخصية / تصعيد (AR)
- Content field: textarea, 80px height
- Placeholder EN: "Write the rule content..." | AR: "اكتب محتوى القاعدة..."
- Save button: `.btn--primary` sm — EN "Add Rule" / AR "أضف القاعدة"
- Cancel: ghost sm — EN "Cancel" / AR "إلغاء"

Empty state (no rules):
- Icon: Shield, 32px, `#E8E4DE`
- EN: "No rules yet." | AR: "ما في قواعد بعد."
- EN sub: "Add rules to shape this agent's behavior." | AR: "أضف قواعد تحدّد شلون يتصرف الوكيل."

#### Card 3 — Memory Entries (agent-scoped)

- Same card base spec
- Card title EN: "Agent Memory" | AR: "ذاكرة الوكيل"
- Add entry: EN "+ Add Entry" | AR "+ أضف إدخال" — ghost button
- See Memory Page spec (§8) for row and form spec — identical pattern, but scoped to this agent

### 5.4 Right Column

#### Card — Channel Assignment

- Card title EN: "Channel" | AR: "القناة"
- Dropdown / segmented selector: Web Chat / WhatsApp / API
- Keep channel names in English in both languages
- Sub-label EN: "Where will this agent receive messages?" | AR: "من وين يستقبل الوكيل الرسائل؟"
- 12px, `#9A9A9A`

#### Card — Model Selection

- Card title EN: "AI Model" | AR: "نموذج الـ AI"
- Dropdown — options pulled from backend
- Each option row in dropdown:
  - Model name: 14px, weight 600
  - Provider badge: `.tag` spec, 10px
  - Context window note: 11px, `#9A9A9A`
- Sub-label EN: "The model that powers this agent's responses." | AR: "النموذج اللي يشغّل ردود الوكيل."

#### Card — Status

- Card title EN: "Status" | AR: "الحالة"
- Toggle switch: active/inactive
- Toggle: 44px × 24px pill. Thumb: 18×18 white circle. Track when ON: `#C19B4D`. Track when OFF: `#E8E4DE`. Transition 0.2s.
- Label EN (active): "Agent is active and accepting messages" | AR: "الوكيل نشط ويقبل الرسائل"
- Label EN (inactive): "Agent is inactive" | AR: "الوكيل غير نشط"
- 13px, weight 400, `#6B6B6B`

#### Card — Danger Zone

- Card title EN: "Danger Zone" | AR: "منطقة الخطر"
- Card border: `1px solid rgba(217,79,79,0.3)`
- Card background: `rgba(217,79,79,0.02)`
- Delete button: ghost, border `#D94F4F`, text `#D94F4F`, full width
  - EN: "Delete This Agent" | AR: "احذف هذا الوكيل"
  - Hover: background `rgba(217,79,79,0.06)`
  - On click: opens confirmation modal (§0.7)

---

## 6. Screen 5 — Conversations Page

### 6.1 Page Header

- Title EN: "Conversations" | AR: "المحادثات"
- No primary CTA (read-only screen)

### 6.2 Filter Bar

Below page header, above table. Flex row, gap 12px, padding 16px 0.

**Filter 1 — Agent dropdown**
- Label EN: "Agent" | AR: "الوكيل"
- Default: EN "All Agents" | AR: "كل الوكلاء"

**Filter 2 — Channel dropdown**
- Label EN: "Channel" | AR: "القناة"
- Options: All / Web Chat / WhatsApp / API

**Filter 3 — Date range picker**
- Label EN: "Date" | AR: "التاريخ"
- Simple: two date inputs (From/To) — EN: "From" / "To" | AR: "من" / "إلى"
- Input border/radius/focus: same as form inputs spec

**Filter 4 — Search input**
- Placeholder EN: "Search by conversation ID..." | AR: "ابحث بـ ID المحادثة..."
- MagnifyingGlass icon, 16px, inside input left side (right in RTL)

**Reset filters link:**
- EN: "Clear filters" | AR: "امسح الفلاتر"
- 13px, weight 500, `#C19B4D`, appears only when any filter is active

All filter controls: standard input spec (border, radius, focus). Height: 38px.

### 6.3 Table

Background: `#FFFFFF`, border: `1px solid #E8E4DE`, border-radius: `--radius-xl`, overflow: hidden.

**Table header:**
- Background: `#FAFAF8`
- Border-bottom: `1px solid #E8E4DE`
- Height: 40px
- Font: 11px, weight 700, letter-spacing 0.06em, uppercase, `#6B6B6B`
- Padding: 0 24px
- Columns:

| EN Header | AR Header | Width | Notes |
|-----------|-----------|-------|-------|
| ID | المعرّف | 120px | |
| Agent | الوكيل | 160px | |
| Channel | القناة | 120px | |
| Messages | الرسائل | 100px | |
| Last Message | آخر رسالة | 140px | |
| Status | الحالة | 120px | |

**Table row:**
- Height: 52px
- Border-bottom: `1px solid #F0EDE8` (last row: no border)
- Padding: 0 24px
- Hover: background `#FAFAF8`, cursor pointer
- On click: navigate to Conversation Detail

**Column content:**
- ID: `#CONV-0001` format — 13px, weight 600, `#0E0E0E`
- Agent: avatar circle 24×24 + name — 14px, weight 500, `#0E0E0E`
- Channel: `.tag` chip
- Messages: 14px, weight 500, `#0E0E0E`
- Last Message: relative time — 13px, weight 400, `#9A9A9A` — EN "3 min ago" | AR "منذ 3 دقائق"
- Status: status badge (§0.7)

**Pagination:**
Below table. Flex row, center-aligned. Gap 4px. Margin-top 16px.
- Prev/Next: ghost icon buttons, ChevronLeft/Right, 32×32, `--radius-md`
- Page numbers: 32×32 buttons, `--radius-md`, active: `#F7F0E2` background `#C19B4D` text
- Font: 13px, weight 600
- EN: "Showing {n}–{m} of {total}" | AR: "عرض {n}–{m} من {total}"
- 13px, weight 400, `#6B6B6B`, margin-right 16px (margin-left in RTL)

**Empty state:**
- Centered in table area
- Icon: MessageSquare, 40px, `#E8E4DE`
- EN: "No conversations found." | AR: "ما لقينا أي محادثة."
- EN sub: "Try adjusting your filters." | AR: "جرّب تغيّر الفلاتر."

---

## 7. Screen 6 — Conversation Detail Page

### 7.1 Page Header

- Back button: ChevronLeft + EN "Conversations" | AR "المحادثات"
- Title: EN "Conversation {ID}" | AR: "محادثة {ID}"
- Right area: metadata chips (Agent name chip + Channel chip) — `.tag` spec

### 7.2 Layout

Two-column: `1fr 280px`, gap 16px. Tablet/mobile (< 900px): 1 column, right panel moves below thread.

### 7.3 Left Column — Message Thread

Container:
- Background: `#FFFFFF`
- Border: `1px solid #E8E4DE`
- Border-radius: `--radius-xl`
- Overflow: hidden
- Display: flex, flex-direction: column

**Thread Header:**
- Height: 52px
- Padding: 0 24px
- Border-bottom: `1px solid #E8E4DE`
- Left: EN "Message Thread" | AR: "سلسلة الرسائل" — 14px, weight 700
- Right: message count — EN "{N} messages" | AR: "{N} رسائل"

**Thread Body:**
- Padding: 24px
- Overflow-y: auto
- Messages flow top-to-bottom (chronological)
- Gap between messages: 12px

**User Message Bubble:**
- Aligned: right (left in RTL)
- Max-width: 70%
- Background: `#F0E8D4` (Gold Tint Deep)
- Border-radius: 16px 16px 4px 16px (16px 16px 16px 4px in RTL)
- Padding: 12px 16px
- Font: 14px, weight 400, `#0E0E0E`
- Timestamp below bubble: 11px, `#9A9A9A`, aligned same direction as bubble
- Role label above bubble: EN "User" | AR: "المستخدم" — 11px, weight 600, `#9A9A9A`

**Agent Message Bubble:**
- Aligned: left (right in RTL)
- Max-width: 70%
- Background: `#FFFFFF`, border: `1px solid #E8E4DE`
- Border-radius: 16px 16px 16px 4px (4px 16px 16px 16px in RTL)
- Padding: 12px 16px
- Font: 14px, weight 400, `#0E0E0E`
- Timestamp: same spec as user
- Role label: agent name — 11px, weight 600, `#C19B4D`

**System / Escalation Message:**
- Centered, no bubble
- Background: `#FEF4E2`, border: `1px solid rgba(232,160,32,0.3)`, border-radius `--radius-md`, padding 8px 16px
- Font: 12px, weight 500, `#E8A020`
- EN: "[Escalated to human agent]" | AR: "[تم التصعيد لموظف بشري]"

### 7.4 Right Column — Conversation Metadata

#### Card 1 — Details

- Card title EN: "Details" | AR: "التفاصيل"
- Rows (key-value pairs):
  - EN "Conversation ID" | AR: "رقم المحادثة" → `#CONV-0001`
  - EN "Agent" | AR: "الوكيل" → agent name
  - EN "Channel" | AR: "القناة" → channel name
  - EN "Started" | AR: "بدأت" → date + time
  - EN "Last message" | AR: "آخر رسالة" → relative time
  - EN "Status" | AR: "الحالة" → status badge
- Key: 12px, weight 600, `#9A9A9A`, uppercase
- Value: 14px, weight 500, `#0E0E0E`
- Row padding: 10px 0, border-bottom `1px solid #F0EDE8`

#### Card 2 — Token Usage

- Card title EN: "Token Usage" | AR: "استخدام الـ Tokens"
- Rows:
  - EN "Input tokens" | AR: "Tokens المدخلة" → `{N}`
  - EN "Output tokens" | AR: "Tokens المخرجة" → `{N}`
  - EN "Total" | AR: "الإجمالي" → `{N}` — weight 700 `#0E0E0E`
- Same key-value row spec

#### Card 3 — Active Rules & Memory

- Card title EN: "Active Context" | AR: "السياق النشط"
- Sub-label EN: "Rules and memory entries that were active during this conversation." | AR: "القواعد والذاكرة اللي كانت نشطة خلال هذي المحادثة."
- 12px, `#9A9A9A`

Rules applied:
- List of rule type badges (§5.3 spec) with truncated rule content
- EN section label: "Rules" | AR: "القواعد"

Memory applied:
- List: [key chip] [value truncated]
- EN section label: "Memory" | AR: "الذاكرة"

If no data: EN "Context data unavailable for this conversation." | AR: "بيانات السياق مو متاحة لهذي المحادثة."

---

## 8. Screen 7 — Memory Page

### 8.1 Page Header

- Title EN: "Memory" | AR: "الذاكرة"
- Primary CTA: EN "+ Add Entry" | AR: "+ أضف إدخال" — `.btn--primary`

### 8.2 Section Label

EN: "COMPANY MEMORY" | AR: "ذاكرة الشركة"

### 8.3 Scope Filter Tabs

- All | Company-level | Agent-level
- EN: "All" / "Company" / "Agent"
- AR: "الكل" / "مستوى الشركة" / "مستوى الوكيل"
- Tab spec: same pill-tab pattern as Rule type tabs in §5.3

### 8.4 Table

Same table container spec as Conversations table.

**Table header columns:**

| EN Header | AR Header | Width | Notes |
|-----------|-----------|-------|-------|
| Key | المفتاح | 200px | |
| Value | القيمة | — (flex-grow) | |
| Scope | النطاق | 140px | |
| Agent | الوكيل | 140px | Shows agent name if scope=agent, dash if scope=company |
| Created | تاريخ الإضافة | 140px | |
| Actions | الإجراءات | 80px | |

**Row content:**
- Key: 14px, weight 600, `#0E0E0E`, monospace-style (font stays Tajawal/Plus Jakarta Sans but pad/background distinguishes it): background `#F5F3EE`, padding 2px 8px, border-radius `--radius-sm` (4px)
- Value: 14px, weight 400, `#0E0E0E`, truncate 1 line, expand on hover (tooltip with full value)
- Scope badge:
  - Company: background `#F7F0E2`, text `#A07E37` — EN "Company" | AR "الشركة"
  - Agent: background `#EAF7F1`, text `#2A9E6A` — EN "Agent" | AR "الوكيل"
  - Same badge spec: 11px, weight 600, pill
- Agent: 13px, weight 400, `#6B6B6B` — shows agent name or `—`
- Created: 13px, weight 400, `#9A9A9A` — date formatted DD MMM YYYY
- Actions: two icon buttons — Pencil (edit) + Trash2 (delete) — same hover spec as §5.3 rules

### 8.5 Add / Edit Entry Form (inline panel or modal)

Opens as a slide-in panel from the right (left in RTL). Width: 400px. Full height. Background white. Border-left `1px solid #E8E4DE` (border-right in RTL). Shadow `--shadow-xl`.

Panel header:
- EN "Add Memory Entry" / "Edit Memory Entry" | AR "أضف إدخال في الذاكرة" / "عدّل الإدخال"
- 16px, weight 700
- Close button: X icon, top-right (top-left in RTL)
- Border-bottom: `1px solid #E8E4DE`, padding: 20px 24px

Panel body (padding 24px, flex col, gap 20px):

**Key field:**
- Label EN: "Key" | AR: "المفتاح"
- Input — placeholder EN: "e.g. company_name" | AR: "مثال: اسم_الشركة"
- Helper text EN: "A short identifier. No spaces. Use underscores." | AR: "معرّف قصير. بدون مسافات. استخدم _"
- Helper: 12px, weight 400, `#9A9A9A`

**Value field:**
- Label EN: "Value" | AR: "القيمة"
- Textarea — 100px height
- Placeholder EN: "The information to remember..." | AR: "المعلومات اللي تبي الوكيل يتذكرها..."

**Scope selector:**
- Label EN: "Scope" | AR: "النطاق"
- Two radio-style cards: Company / Agent
- Each: border `1px solid #E8E4DE`, border-radius `--radius-lg`, padding 12px 16px
- Selected: border `#C19B4D`, background `#F7F0E2`
- EN "Company-level" sub: "Available to all agents" | AR: "متاح لكل الوكلاء"
- EN "Agent-level" sub: "Only for the selected agent" | AR: "لوكيل محدد بس"

**Agent selector (conditional — shows only when scope=Agent):**
- Label EN: "Agent" | AR: "الوكيل"
- Dropdown — list of company agents
- Default: EN "Select an agent" | AR: "اختار وكيل"

Panel footer (border-top `1px solid #E8E4DE`, padding 20px 24px, flex row gap 8px):
- Save: `.btn--primary` — EN "Save Entry" | AR: "احفظ الإدخال"
- Cancel: `.btn--ghost` — EN "Cancel" | AR: "إلغاء"

**Empty state:**
- Icon: Brain, 40px, `#E8E4DE`
- EN: "No memory entries yet." | AR: "ما في إدخالات في الذاكرة بعد."
- EN sub: "Add context your agents should always know." | AR: "أضف معلومات تبي وكلاؤك يعرفونها دايماً."

---

## 9. Screen 8 — Settings Page

### 9.1 Page Header

- Title EN: "Settings" | AR: "الإعدادات"
- Primary CTA: EN "Save Changes" | AR: "حفظ التغييرات" — disabled until changes are made

### 9.2 Layout

Single column, max-width 680px (centered within main content area — margin: 0 auto).

Cards stacked vertically, gap 16px.

### 9.3 Card 1 — Company Profile

- Card title EN: "Company Profile" | AR: "ملف الشركة"
- Section label EN: "PROFILE" | AR: "الملف الشخصي"

**Company Name field:**
- Label EN: "Company Name" | AR: "اسم الشركة"
- Input — placeholder EN: "Your company name" | AR: "اسم شركتك"

**Company ID (read-only):**
- Label EN: "Company ID" | AR: "معرّف الشركة"
- Input with `readonly` attr, background `#F5F3EE`, cursor default
- Helper EN: "This is your unique identifier and cannot be changed." | AR: "هذا معرّفك الفريد وما يتغيّر."

### 9.4 Card 2 — API Key Management

- Card title EN: "API Key" | AR: "مفتاح الـ API"

**Display row:**
- Label EN: "Your API Key" | AR: "مفتاح الـ API الخاص فيك"
- Masked input: value shows as `sk-••••••••••••••••••••••••` — 14px, monospace feel
- Show/hide toggle: Eye icon — same pattern as login password field
- Copy button (right side / left in RTL): Copy icon 16px + EN "Copy" | AR: "انسخ" — ghost sm button
  - On copy: icon turns to CheckCircle, text changes to EN "Copied!" | AR: "انتسخ!" — reverts after 2 seconds

**Regenerate section:**
- Divider `1px solid #F0EDE8`, margin: 16px 0
- Warning text EN: "Regenerating your API key will immediately revoke the current key. All integrations using it will stop working." | AR: "إذا جدّدت المفتاح، المفتاح الحالي يتوقف فوراً. كل الاتصالات اللي تستخدمه تنقطع."
- Text: 13px, weight 400, `#6B6B6B`
- Regenerate button: ghost, border `#D94F4F`, text `#D94F4F`, pill
  - EN "Regenerate API Key" | AR: "جدّد مفتاح الـ API"
  - On click: confirmation modal first (§0.7) — modal copy:
    - EN title: "Regenerate API Key?" | AR: "تجدّد مفتاح الـ API؟"
    - EN body: "This will immediately revoke your current key. This cannot be undone." | AR: "المفتاح الحالي يتوقف فوراً. ما تقدر ترجعه."
    - Confirm EN: "Yes, Regenerate" | AR: "اها، جدّد"
    - Cancel EN: "Cancel" | AR: "إلغاء"

**After regeneration — new key reveal:**
- Inline banner: background `#EAF7F1`, border `1px solid rgba(42,158,106,0.3)`, border-radius `--radius-lg`, padding 16px
- Icon: CheckCircle 18px `#2A9E6A`
- EN: "New API key generated. Copy it now — it won't be shown again." | AR: "انولد مفتاح جديد. انسخه الحين — ما يظهر مرة ثانية."
- Full key shown in monospace, selectable
- Copy button: `.btn--primary` sm — EN "Copy Key" | AR: "انسخ المفتاح"
- Warning: 12px, weight 600, `#E8A020` — EN "Keep this key secret. Never share it publicly." | AR: "خلّ المفتاح سري. ما تشاركه مع أحد."

### 9.5 Card 3 — Token Budget

- Card title EN: "Token Budget" | AR: "ميزانية الـ Tokens"

**Display rows (read-only data):**
- EN "Monthly budget" | AR: "الميزانية الشهرية" → `{N} tokens`
- EN "Used this month" | AR: "المستخدم هذا الشهر" → `{N} tokens`
- EN "Remaining" | AR: "المتبقي" → `{N} tokens` — color `#2A9E6A` if > 20% remaining, `#E8A020` if < 20%, `#D94F4F` if < 5%
- EN "Resets on" | AR: "يتجدد في" → date

Progress bar: same spec as Dashboard overview token bar (§3.6).

Contact upgrade note:
- EN: "Need more tokens? Contact us to upgrade your plan." | AR: "تبي tokens أكثر؟ تواصل معنا لترقية الخطة."
- 13px, weight 400, `#6B6B6B`
- "Contact us" / "تواصل معنا": gold link, underline on hover

### 9.6 Card 4 — Language Preference

- Card title EN: "Language" | AR: "اللغة"

Toggle between English and Arabic (Kuwaiti):
- Two large radio-style cards, side by side (1fr 1fr grid, 12px gap)
- Each card: border `1px solid #E8E4DE`, border-radius `--radius-lg`, padding 16px, cursor pointer
- Selected: border `#C19B4D`, background `#F7F0E2`
- Card 1: Language symbol "EN" (large, 24px weight 700) + label "English" (14px, weight 500) below
- Card 2: Language symbol "ع" (large, 24px weight 700, Tajawal) + label "العربي" (14px, weight 500, Tajawal)
- Note EN: "Changing the language will apply immediately to the dashboard interface." | AR: "تغيير اللغة يطبّق على الـ Dashboard فوراً."
- 12px, `#9A9A9A`

---

## 10. Responsive Breakpoints

| Breakpoint | Value | Changes |
|------------|-------|---------|
| Desktop | > 1024px | Full sidebar visible, all multi-column layouts active |
| Tablet | 768px – 1024px | Sidebar still visible, 2-col layouts collapse to 1-col |
| Mobile | < 768px | Sidebar off-canvas, hamburger visible, all grids 1-col, table horizontally scrollable |

**Table on mobile:**
- Horizontal scroll on the table container
- `min-width: 600px` on table itself
- Wrapper: `overflow-x: auto`, `-webkit-overflow-scrolling: touch`

**Page header on mobile:**
- Title + action button stack if action label is long — action button becomes icon-only (+ icon) with tooltip

---

## 11. Animation & Transition System

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Card hover lift | `translateY(-2px)` + shadow-md | 0.2s | ease |
| Button hover lift | `translateY(-1px)` + shadow | 0.18s | ease |
| Nav item hover | background + color | 0.15s | ease |
| Sidebar open (mobile) | `translateX` | 0.25s | ease-out |
| Overlay open | `opacity 0 → 0.45` | 0.2s | ease |
| Toggle switch thumb | `transform` | 0.2s | ease |
| Token bar fill | `width` | 0.6s | ease (on mount) |
| Toast in/out | `opacity + translateY(-8px)` | 0.2s | ease |
| Slide-in panel | `translateX` | 0.25s | ease-out |
| Modal | `opacity + scale(0.97 → 1)` | 0.18s | ease |
| Metric number count-up | `0 → final value` | 0.8s | ease-out (on mount) |

No animation should exceed 0.6s. No animation on text content unless it is a number count-up. Respect `prefers-reduced-motion`: all transitions to `0.01s` when this media query is active.

---

## 12. Iconography

Library: **Lucide React** (stroke-based, consistent weight). All icons 18px unless specified otherwise. Stroke width: 1.75px default.

| Screen Element | Icon Name |
|----------------|-----------|
| Dashboard nav | LayoutDashboard |
| Agents nav | Bot |
| Conversations nav | MessageSquare |
| Memory nav | Brain |
| Settings nav | Settings |
| Messages metric | MessageSquare |
| Resolution rate | CheckCircle |
| Response time | Zap |
| Active agents | Bot |
| Add / New | Plus |
| Edit | Pencil |
| Delete | Trash2 |
| Copy | Copy |
| Copied (success) | CheckCircle |
| Show password | Eye |
| Hide password | EyeOff |
| Close panel | X |
| Back / previous | ChevronLeft |
| Forward / next | ChevronRight |
| Hamburger menu | Menu |
| Sign out | LogOut |
| Search | Search |
| API Key | Key |
| Token budget | Coins |
| Regenerate | RefreshCw |
| Agent status dot | (CSS only, no icon) |
| Warning | AlertTriangle |
| Danger | ShieldAlert |

Icons in nav items and metric card containers inherit color from parent. All icons are `aria-hidden="true"` with adjacent text labels for accessibility.

---

## 13. Copy Reference — All Screens

### 13.1 Navigation (Sidebar)

| Element | EN | AR |
|---------|----|----|
| Nav: Dashboard | Dashboard | الرئيسية |
| Nav: Agents | Agents | الوكلاء |
| Nav: Conversations | Conversations | المحادثات |
| Nav: Memory | Memory | الذاكرة |
| Nav: Settings | Settings | الإعدادات |
| Footer: role | Company Admin | مدير الشركة |
| Footer: sign out | Sign out | خروج |

### 13.2 Login

| Element | EN | AR |
|---------|----|----|
| Heading | Welcome back. | أهلاً وسهلاً. |
| Subheading | Sign in to your company dashboard. | سجّل دخولك لـ Dashboard شركتك. |
| Email label | Email address | البريد الإلكتروني |
| Password label | Password | كلمة المرور |
| Forgot password | Forgot password? | نسيت كلمة المرور؟ |
| CTA | Sign In | تسجيل الدخول |
| Error | Incorrect email or password. Try again. | البريد أو كلمة المرور غلط. حاول مرة ثانية. |
| Footer note | This dashboard is for authorized company admins only. | هذا الـ Dashboard للمدراء المصرّح لهم بس. |

### 13.3 Dashboard Overview

| Element | EN | AR |
|---------|----|----|
| Section label | OVERVIEW | نظرة عامة |
| Metric: messages today | Messages Today | الرسائل اليوم |
| Metric: resolution rate | Resolution Rate | نسبة الحل |
| Metric: avg response time | Avg. Response Time | متوسط وقت الرد |
| Metric: active agents | Active Agents | الوكلاء النشطين |
| Agents card title | Agent Status | حالة الوكلاء |
| Conversations card title | Recent Conversations | أحدث المحادثات |
| View all link | View all | شوف الكل |
| Token budget title | Token Budget | ميزانية الـ Tokens |
| Token budget used | {N} tokens used of {total} | استخدمت {N} token من أصل {total} |
| Token resets | Resets {date} | يتجدد {date} |
| Token percent | {N}% used | {N}% مستخدم |
| No agents | No agents yet. | ما في وكلاء الحين. |
| No agents sub | Create your first agent to get started. | أنشئ أول وكيل لك وابدأ. |
| No conversations | No conversations yet. | ما في محادثات الحين. |

### 13.4 Agents

| Element | EN | AR |
|---------|----|----|
| Section label | YOUR AGENTS | وكلاؤك |
| CTA | + New Agent | + وكيل جديد |
| Card: messages label | messages | رسالة |
| Card: last active | Active {time} ago | آخر نشاط منذ {time} |
| Card: never active | Never activated | ما نشط بعد |
| Kebab: edit | Edit | تعديل |
| Kebab: deactivate | Deactivate | تعطيل |
| Kebab: delete | Delete | احذف |
| Empty title | No agents yet. | ما أنشأت أي وكيل بعد. |
| Empty sub | Create your first agent and connect it to a channel. | أنشئ أول وكيل وربطه بـ Channel. |
| Empty CTA | + Create Your First Agent | + أنشئ أول وكيل |

### 13.5 Agent Detail

| Element | EN | AR |
|---------|----|----|
| Back link | Agents | الوكلاء |
| Save | Save Changes | حفظ التغييرات |
| Cancel | Cancel | إلغاء |
| Card: basic info | Basic Information | المعلومات الأساسية |
| Name field | Name | الاسم |
| Name placeholder | e.g. Support Agent | مثال: وكيل الدعم |
| Description field | Description | الوصف |
| Description placeholder | What does this agent do? | شنو يسوّي هذا الوكيل؟ |
| Instructions label | Personality & Instructions | الشخصية والتعليمات |
| Instructions sub | This is the system prompt base. The rules engine adds to it automatically. | هذا هو الـ System Prompt الأساسي. الـ Rules تنضاف له تلقائياً. |
| Rules card title | Rules | القواعد |
| Add rule | + Add Rule | + أضف قاعدة |
| Rules tabs | All / Behavior / Restriction / Persona / Escalation | الكل / سلوك / قيود / شخصية / تصعيد |
| Rule: add button | Add Rule | أضف القاعدة |
| Rule: content placeholder | Write the rule content... | اكتب محتوى القاعدة... |
| Rules empty title | No rules yet. | ما في قواعد بعد. |
| Rules empty sub | Add rules to shape this agent's behavior. | أضف قواعد تحدّد شلون يتصرف الوكيل. |
| Memory card title | Agent Memory | ذاكرة الوكيل |
| Channel card title | Channel | القناة |
| Channel sub | Where will this agent receive messages? | من وين يستقبل الوكيل الرسائل؟ |
| Model card title | AI Model | نموذج الـ AI |
| Model sub | The model that powers this agent's responses. | النموذج اللي يشغّل ردود الوكيل. |
| Status card title | Status | الحالة |
| Status active label | Agent is active and accepting messages | الوكيل نشط ويقبل الرسائل |
| Status inactive label | Agent is inactive | الوكيل غير نشط |
| Danger zone title | Danger Zone | منطقة الخطر |
| Delete agent | Delete This Agent | احذف هذا الوكيل |

### 13.6 Conversations

| Element | EN | AR |
|---------|----|----|
| Filter: agent | Agent | الوكيل |
| Filter: all agents | All Agents | كل الوكلاء |
| Filter: channel | Channel | القناة |
| Filter: date | Date | التاريخ |
| Filter: from/to | From / To | من / إلى |
| Filter: search placeholder | Search by conversation ID... | ابحث بـ ID المحادثة... |
| Clear filters | Clear filters | امسح الفلاتر |
| Table: ID | ID | المعرّف |
| Table: Agent | Agent | الوكيل |
| Table: Channel | Channel | القناة |
| Table: Messages | Messages | الرسائل |
| Table: Last Message | Last Message | آخر رسالة |
| Table: Status | Status | الحالة |
| Pagination | Showing {n}–{m} of {total} | عرض {n}–{m} من {total} |
| Empty title | No conversations found. | ما لقينا أي محادثة. |
| Empty sub | Try adjusting your filters. | جرّب تغيّر الفلاتر. |

### 13.7 Conversation Detail

| Element | EN | AR |
|---------|----|----|
| Back link | Conversations | المحادثات |
| Thread title | Message Thread | سلسلة الرسائل |
| Message count | {N} messages | {N} رسائل |
| Role: user | User | المستخدم |
| Escalation msg | [Escalated to human agent] | [تم التصعيد لموظف بشري] |
| Detail: ID | Conversation ID | رقم المحادثة |
| Detail: agent | Agent | الوكيل |
| Detail: channel | Channel | القناة |
| Detail: started | Started | بدأت |
| Detail: last message | Last message | آخر رسالة |
| Detail: status | Status | الحالة |
| Token card title | Token Usage | استخدام الـ Tokens |
| Token: input | Input tokens | Tokens المدخلة |
| Token: output | Output tokens | Tokens المخرجة |
| Token: total | Total | الإجمالي |
| Context card title | Active Context | السياق النشط |
| Context sub | Rules and memory entries that were active during this conversation. | القواعد والذاكرة اللي كانت نشطة خلال هذي المحادثة. |
| Context empty | Context data unavailable for this conversation. | بيانات السياق مو متاحة لهذي المحادثة. |

### 13.8 Memory

| Element | EN | AR |
|---------|----|----|
| Section label | COMPANY MEMORY | ذاكرة الشركة |
| CTA | + Add Entry | + أضف إدخال |
| Scope tabs | All / Company / Agent | الكل / مستوى الشركة / مستوى الوكيل |
| Table: Key | Key | المفتاح |
| Table: Value | Value | القيمة |
| Table: Scope | Scope | النطاق |
| Table: Agent | Agent | الوكيل |
| Table: Created | Created | تاريخ الإضافة |
| Table: Actions | Actions | الإجراءات |
| Scope badge: company | Company | الشركة |
| Scope badge: agent | Agent | الوكيل |
| Panel: add title | Add Memory Entry | أضف إدخال في الذاكرة |
| Panel: edit title | Edit Memory Entry | عدّل الإدخال |
| Key label | Key | المفتاح |
| Key placeholder | e.g. company_name | مثال: اسم_الشركة |
| Key helper | A short identifier. No spaces. Use underscores. | معرّف قصير. بدون مسافات. استخدم _ |
| Value label | Value | القيمة |
| Value placeholder | The information to remember... | المعلومات اللي تبي الوكيل يتذكرها... |
| Scope label | Scope | النطاق |
| Scope: company label | Company-level | مستوى الشركة |
| Scope: company sub | Available to all agents | متاح لكل الوكلاء |
| Scope: agent label | Agent-level | لوكيل محدد |
| Scope: agent sub | Only for the selected agent | لوكيل محدد بس |
| Agent selector | Agent | الوكيل |
| Agent placeholder | Select an agent | اختار وكيل |
| Save | Save Entry | احفظ الإدخال |
| Empty title | No memory entries yet. | ما في إدخالات في الذاكرة بعد. |
| Empty sub | Add context your agents should always know. | أضف معلومات تبي وكلاؤك يعرفونها دايماً. |

### 13.9 Settings

| Element | EN | AR |
|---------|----|----|
| Save CTA | Save Changes | حفظ التغييرات |
| Profile card | Company Profile | ملف الشركة |
| Company name | Company Name | اسم الشركة |
| Company name placeholder | Your company name | اسم شركتك |
| Company ID label | Company ID | معرّف الشركة |
| Company ID helper | This is your unique identifier and cannot be changed. | هذا معرّفك الفريد وما يتغيّر. |
| API key card | API Key | مفتاح الـ API |
| API key label | Your API Key | مفتاح الـ API الخاص فيك |
| Copy | Copy | انسخ |
| Copied | Copied! | انتسخ! |
| Regen warning | Regenerating your API key will immediately revoke the current key. All integrations using it will stop working. | إذا جدّدت المفتاح، المفتاح الحالي يتوقف فوراً. كل الاتصالات اللي تستخدمه تنقطع. |
| Regen button | Regenerate API Key | جدّد مفتاح الـ API |
| Regen modal title | Regenerate API Key? | تجدّد مفتاح الـ API؟ |
| Regen modal body | This will immediately revoke your current key. This cannot be undone. | المفتاح الحالي يتوقف فوراً. ما تقدر ترجعه. |
| Regen confirm | Yes, Regenerate | اها، جدّد |
| New key revealed | New API key generated. Copy it now — it won't be shown again. | انولد مفتاح جديد. انسخه الحين — ما يظهر مرة ثانية. |
| Key secret warning | Keep this key secret. Never share it publicly. | خلّ المفتاح سري. ما تشاركه مع أحد. |
| Copy key | Copy Key | انسخ المفتاح |
| Token card | Token Budget | ميزانية الـ Tokens |
| Monthly budget | Monthly budget | الميزانية الشهرية |
| Used this month | Used this month | المستخدم هذا الشهر |
| Remaining | Remaining | المتبقي |
| Resets on | Resets on | يتجدد في |
| Upgrade note | Need more tokens? Contact us to upgrade your plan. | تبي tokens أكثر؟ تواصل معنا لترقية الخطة. |
| Contact us | Contact us | تواصل معنا |
| Language card | Language | اللغة |
| Language note | Changing the language will apply immediately to the dashboard interface. | تغيير اللغة يطبّق على الـ Dashboard فوراً. |

---

## 14. Design Decisions Log

| Decision | Rationale |
|----------|-----------|
| Light mode only | Brand is a light-mode system. Gold reads premium against white/off-white. Dark mode would require a full parallel token system inconsistent with the brand. |
| Sidebar width 240px | Wide enough for legible labels with icons. Narrow enough that the content area is not cramped on 1024px viewports (784px remaining). |
| Table layout for Conversations + Memory | These are data-dense screens with sortable columns. Card grids would obscure comparative scanning. Tables are appropriate here. |
| Card layout for Agents | Agents are entities with distinct identities, not rows of data. Cards communicate individuality and make status scannable at a glance. |
| Slide-in panel for Memory add/edit | Keeps user in context (they can see the table behind the panel). Modal would block context. Form is complex enough to need persistent space. |
| Rule type tabs inline (not modal) | Rules are frequently added/edited. An inline form reduces friction vs opening a modal for each rule. |
| Metric number count-up animation | Adds energy to the dashboard load moment without being gratuitous. Stays within 0.8s. |
| No dark backgrounds in any screen | Consistent with brand rules: the only intentional dark surface is the announcement bar, which does not exist inside the app shell. |
| Channel names always in English in both languages | "Web Chat", "WhatsApp", "API" are proper nouns / brand names. They are not translated in the Kuwaiti market. |
| Monospace-style key rendering in Memory table | Visual distinction makes it immediately clear which column is the identifier vs. the value. Achieved via background chip, not a different font family — brand typography unchanged. |

---

*This specification was authored by Ghadeer. Every value is explicit. No clarification is needed before implementation. Reem: implement directly.*
