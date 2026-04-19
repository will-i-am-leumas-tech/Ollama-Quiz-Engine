# frontend-upgrade-prompt.md

## Project
Leumas Quiz Engine — Frontend Upgrade

## Objective
Upgrade the existing lightweight local quiz app into a **multi-page, premium-feeling, highly consistent frontend** that is still lightweight, fast, readable, and easy to maintain.

The backend, SDK, quiz schema, grading queue, and local Ollama pipeline already exist or are scaffolded.  
This task is focused primarily on the **frontend architecture, styling system, routing/page split, and clean integration with existing backend routes**.

The new frontend must feel:

- modern
- minimal
- polished
- premium
- consistent
- professional
- visually attractive
- easy to iframe into other applications
- embeddable by URL
- DRY and reusable

This should still be an MVP-friendly implementation, but with a much stronger and more structured UI.

---

# High-Level Goal
Split the application into clearly defined pages while preserving a shared visual system and reusable components.

The frontend should support these pages:

1. **Explorer**
2. **Create & Edit**
3. **Test Taking & Grading**
4. **Grade History**

The result should feel like one coherent product, not four disconnected screens.

---

# Critical Requirements

## 1) Multi-page frontend
The current one-page UI should be upgraded into separate pages/views.

Preferred structure:

```txt
/public
  index.html
  explorer.html
  create.html
  quiz.html
  history.html
  styles.css
  theme.css
  app.js
  js/
    api.js
    router.js
    state.js
    ui.js
    explorer.js
    create.js
    quiz.js
    history.js
    components.js
```

If a different but equally clean structure is better, that is acceptable, but the final result must still be simple and easy to read.

---

## 2) Strong visual consistency
Every page must share the same:

- spacing rules
- border radius system
- typography hierarchy
- panel/card styling
- button styling
- input styling
- navigation style
- color palette
- shadows/glows
- transitions/hover effects

The UI should look like one branded system.

---

## 3) Stunning but lightweight
We want the frontend to look impressive without becoming bloated.

### Preferred aesthetic
- clean dark theme
- subtle futuristic / premium SaaS feel
- glassmorphism used lightly, not excessively
- elegant gradients
- polished cards/panels
- strong contrast
- readable text
- tasteful glow effects
- smooth transitions
- premium dashboard feel

### Avoid
- clutter
- cartoonish design
- giant headers everywhere
- flashy random colors
- inconsistent spacing
- heavy animation libraries
- over-engineered UI frameworks unless truly needed

---

## 4) Embeddable / iframe-friendly
The app should be easily embeddable into other projects.

### Required behavior
- allow the frontend to function correctly when loaded inside an iframe
- avoid JS assumptions that break when framed
- avoid restrictive frontend behavior like frame busting
- avoid unnecessary CSP headers in frontend examples
- backend should not introduce CORS restrictions for this project
- support permissive CORS for local/dev use and broad integration

### Backend expectation
Update backend as needed so routes behave well with:
- iframe embedding
- cross-origin requests
- use from other local or remote apps

For MVP, permissive CORS is acceptable.

---

## 5) No CORS restrictions
This app should be easy to call from other JS applications.

For MVP/development:
- enable permissive CORS on the backend
- allow all origins
- allow common methods
- allow JSON requests
- keep implementation simple and explicit

This is intentional for the current phase.

---

## 6) Reuse existing backend/SDK
Do not rewrite the app architecture unnecessarily.

Use the current backend and SDK concepts:
- quiz library
- fetch quiz
- add quiz
- edit quiz
- generate quiz
- submit quiz
- queue grading
- poll submission status
- localStorage history

Frontend should integrate cleanly with these existing routes.

---

# Frontend Architecture Requirements

## Shared layout system
Create a common shell used by all pages.

### Shared layout pieces
- top nav or side nav
- app brand/title
- small subheading or status area
- page content container
- reusable panel/card sections
- consistent footer or bottom utility strip if useful

### Navigation should include
- Explorer
- Create & Edit
- Take Quiz
- Grade History

Optional:
- Queue Status
- API Health
- Model Status

---

## Shared component system
Build lightweight reusable UI helpers/components in vanilla JS.

At minimum create reusable patterns for:

- page shell
- nav
- panel/card
- section title
- button
- pill/tag
- status badge
- form group
- input
- textarea
- select
- checkbox group
- radio group
- quiz question block
- result summary block
- loading state
- empty state
- toast/inline status message

These do not need to be framework components.  
Simple JS template helpers are fine.

---

# Page-by-Page Requirements

---

## Page 1 — Explorer
### Purpose
Browse the quiz library cleanly.

### Route/file
- `explorer.html`
- or route-based equivalent if a router is used

### Features
- list all quizzes
- filter by topic/language
- optionally filter by difficulty
- search by title/topic/tag
- show concise quiz cards
- click a quiz to open test-taking page
- preview metadata

### Quiz card should show
- title
- topic
- difficulty
- question count
- passing score
- estimated time
- tags if available
- action button like `Open Quiz`

### Layout suggestion
- left sidebar with filters
- main area with responsive card grid/list
- top row with search and quick stats

### Style goal
Should feel like a polished content library/dashboard.

---

## Page 2 — Create & Edit
### Purpose
Allow users to generate new quizzes with Ollama and manually create/edit quiz JSON in a friendly UI.

### Route/file
- `create.html`

### Features
#### Generation panel
- topic
- language/topic bucket
- difficulty
- question count
- question types
- passing score
- strictness
- partial credit toggle
- semantic matching toggle
- save after generation toggle

#### Manual create/edit panel
- quiz metadata form
- add/remove/reorder questions
- define question type
- define options
- define correct answers / sample answers
- define points
- define grading hints
- save quiz

#### Existing quiz edit support
- load an existing quiz into the form
- edit and save back

### Layout suggestion
Two-column desktop layout:
- left: quiz generation and metadata
- right: question editor and preview

Or
Tabbed internal layout:
- Generate
- Manual Create
- Edit Existing
- Preview JSON

### Important
This must remain lightweight.  
Do not build a giant enterprise CMS.  
Just make a clean structured creator/editor.

### Style goal
Feels like a premium builder panel.

---

## Page 3 — Test Taking & Grading
### Purpose
This is the quiz player and grading experience.

### Route/file
- `quiz.html`

### Features
- load a quiz by topic/id or query params
- render all supported question types
- preserve answer state while taking quiz
- submit quiz
- show queue status
- show grading status
- poll backend until grading finishes
- render score and per-question feedback
- save graded result to localStorage

### Supported question types
At minimum:
- multiple choice
- multi select
- free response
- short code

Optional support if schema already allows:
- true/false
- ordering
- matching

### UX expectations
- beautiful question cards
- clear numbering
- readable spacing
- sticky progress sidebar or progress bar
- submit button clearly visible
- disabled/loading state during submission
- show grading progress elegantly
- clear final result block

### Final result view should include
- score
- percentage
- pass/fail
- passing threshold
- summary
- per-question feedback
- button to store/view history
- button to retake
- button to go back to explorer

### Style goal
Feels focused, immersive, and high quality.

---

## Page 4 — Grade History
### Purpose
Show previous attempts stored locally for MVP.

### Route/file
- `history.html`

### Features
- load results from localStorage
- list all prior attempts
- filter by topic
- filter pass/fail
- sort by newest/oldest/highest score
- view attempt details
- delete one attempt
- clear all history

### Attempt cards/list rows should show
- quiz title
- topic
- score
- pass/fail
- date/time
- submission ID
- action button for details

### Details panel should show
- overall result
- summary
- per-question feedback if available
- graded timestamp
- raw metadata if useful

### Style goal
Feels like a polished analytics/history screen.

---

# Styling System Requirements

## Create a small design system
Create CSS variables and a clear theme foundation.

### Include variables for
- background colors
- surface/panel colors
- border colors
- text primary/secondary/muted
- accent color
- accent glow
- success
- warning
- danger
- radius sizes
- spacing sizes
- shadow levels
- transition durations

### Example direction
```css
:root {
  --bg: #0b1020;
  --bg-elevated: #121a2b;
  --panel: rgba(255,255,255,0.06);
  --panel-strong: rgba(255,255,255,0.09);
  --border: rgba(255,255,255,0.12);
  --text: #eef2ff;
  --text-soft: #b8c1d9;
  --muted: #7f8aa8;
  --accent: #7c9cff;
  --accent-2: #65e0ff;
  --success: #41d392;
  --warning: #ffc857;
  --danger: #ff6b7a;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --shadow-soft: 0 10px 30px rgba(0,0,0,0.24);
  --shadow-glow: 0 0 0 1px rgba(124,156,255,0.2), 0 10px 40px rgba(124,156,255,0.12);
}
```

You may improve this, but preserve the direction:
- premium dark
- cool futuristic
- clean and readable

---

## Typography
Use a clean web-safe stack or a very lightweight font strategy.

Need hierarchy for:
- app title
- page title
- section title
- card title
- body text
- metadata text
- labels
- badges

Keep it elegant and readable.

---

## Motion
Use subtle transitions:
- hover lift
- soft glow
- button press states
- panel fade/slide where appropriate

Keep motion refined, not noisy.

---

# Routing / Navigation Options
You may implement either:

## Option A — Separate HTML pages
- `explorer.html`
- `create.html`
- `quiz.html`
- `history.html`

or

## Option B — Lightweight router with one shell
If done in vanilla JS cleanly.

Either is acceptable.

However, the page split must feel real and maintainable.

---

# Backend Adjustments Required

Update `server.js` as needed.

## Add/confirm support for:
- static serving of all page files
- permissive CORS
- iframe-friendly behavior
- route support for new frontend page flow
- any helper endpoints needed for explorer/history/create screens

## CORS requirement
For MVP:
- allow all origins
- allow common methods
- allow JSON content-type
- keep code explicit and readable

Example direction:
```js
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});
```

This exact code may be improved, but the behavior should remain permissive.

---

# API Integration Requirements

Create a clean frontend API helper module.

Suggested:
```txt
/public/js/api.js
```

This should centralize calls for:
- fetch all quizzes
- fetch single quiz
- create quiz
- edit quiz
- generate quiz
- submit quiz
- get submission status
- get queue snapshot

Avoid duplicating fetch logic throughout page scripts.

---

# State Management
Use lightweight state modules, not a full framework.

Suggested:
- shared `state.js`
- page-specific state where necessary
- localStorage for grade history
- localStorage for temporary in-progress quiz answers if useful

Keep it simple.

---

# Code Quality Requirements
The generated frontend code must be:

- modular
- readable
- commented where useful
- easy to extend
- consistent naming
- not overly clever
- no giant 1000-line scripts if avoidable

Split by responsibility.

---

# File-Level Expectations

## `/public/styles.css`
Main layout, shared components, and reusable classes.

## `/public/theme.css`
Theme variables and design tokens.

## `/public/js/api.js`
All backend calls.

## `/public/js/components.js`
Small render helpers:
- nav
- panels
- badges
- buttons
- cards
- empty states

## `/public/js/explorer.js`
Explorer page behavior.

## `/public/js/create.js`
Create/edit page behavior.

## `/public/js/quiz.js`
Quiz taking and grading behavior.

## `/public/js/history.js`
Grade history behavior.

## `/public/js/ui.js`
Shared UI helpers:
- toast/status
- query param helpers
- formatters
- DOM utilities

---

# Explorer Page Detail
Codex/Gemini should implement a layout similar to this:

```txt
+------------------------------------------------------+
| Top Nav / Brand                                      |
+----------------------+-------------------------------+
| Filters Sidebar      | Search + Quick Stats          |
| - Topic              | Quiz Cards Grid               |
| - Difficulty         | [Quiz Card] [Quiz Card]       |
| - Search             | [Quiz Card] [Quiz Card]       |
| - Reset              |                               |
+----------------------+-------------------------------+
```

Card actions:
- Open Quiz
- Edit Quiz
- Copy Link

---

# Create & Edit Page Detail
Suggested layout:

```txt
+------------------------------------------------------+
| Top Nav / Brand                                      |
+------------------------------------------------------+
| Left Panel                 | Right Panel             |
| Generate Quiz              | Question Builder        |
| - topic                    | - question list         |
| - difficulty               | - add question          |
| - count                    | - edit selected         |
| - types                    | - preview               |
| - save toggle              |                         |
+--------------------------- +-------------------------+
| Existing Quiz Loader / Metadata / Save Controls      |
+------------------------------------------------------+
```

Must feel professional and not cramped.

---

# Test Taking & Grading Page Detail
Suggested layout:

```txt
+------------------------------------------------------+
| Top Nav / Brand                                      |
+----------------------+-------------------------------+
| Quiz Meta Sidebar    | Question Flow                |
| - title              | Q1 block                     |
| - topic              | Q2 block                     |
| - difficulty         | Q3 block                     |
| - progress           | submit area                  |
| - passing score      | result summary after grade   |
+----------------------+-------------------------------+
```

Need elegant loading/grading states.

---

# Grade History Page Detail
Suggested layout:

```txt
+------------------------------------------------------+
| Top Nav / Brand                                      |
+----------------------+-------------------------------+
| Filter Sidebar       | Attempt List / Details       |
| - topic              | recent attempts              |
| - pass/fail          | selected attempt details     |
| - sort               | score + feedback summary     |
+----------------------+-------------------------------+
```

---

# Embedding Expectations
This frontend should be safe to embed into other applications with an `<iframe src="...">`.

Do not:
- force top-window redirects
- use frame-busting scripts
- assume full-window only
- rely on same-origin tricks in frontend

Do:
- make layout responsive inside constrained dimensions
- ensure navigation and content still work in framed contexts

---

# Responsive Requirements
Desktop-first is fine, but pages should still be usable on smaller widths.

Minimum:
- stack panels on narrow screens
- keep nav usable
- keep forms readable
- avoid overflow issues
- cards should collapse gracefully

---

# Empty / Loading / Error States
Every page should have attractive states for:
- loading
- no quizzes found
- no history found
- generation failed
- submission failed
- grading in progress
- backend unavailable

These states should feel polished.

---

# Needed Enhancements to Existing Functionality
While doing this frontend upgrade, also improve:

## Quiz deep linking
Support URLs like:
- `/quiz.html?topic=js&id=1`

## Copyable links
Explorer should allow sharing direct links to quizzes.

## Local history usability
History should be easier to inspect than raw localStorage dumps.

## Visual consistency
Existing frontend should be replaced or upgraded until all screens feel unified.

---

# Deliverables
Return a complete upgraded scaffold with:

1. updated `/public` multi-page frontend
2. shared style/theme system
3. reusable frontend JS modules
4. updated `server.js` with permissive CORS
5. iframe-friendly behavior
6. all pages wired to existing APIs
7. polished states and transitions
8. README section updated for new page structure
9. code ready to run immediately

---

# Acceptance Criteria
The task is complete only if:

1. the app has distinct pages for:
   - Explorer
   - Create & Edit
   - Test Taking & Grading
   - Grade History

2. all pages share one coherent design system

3. the frontend looks premium and consistent

4. quizzes can be browsed, opened, taken, submitted, graded, and reviewed

5. generation and editing UI works cleanly

6. grade history is clearly viewable and manageable

7. the app can be embedded by iframe without frontend breakage

8. backend CORS is permissive and does not block integration

9. all code remains lightweight, DRY, and readable

10. the result feels production-minded, not just a rough mockup

---

# Strong Instruction to Codex/Gemini
Do not give a vague plan.  
Do not stop at wireframes.  
Do not only describe the UI.

Actually implement the upgraded frontend and supporting backend adjustments.

Favor:
- real code
- clean structure
- beautiful consistency
- reusable modules
- polished UX

Do not over-engineer with large frameworks unless absolutely necessary.  
A strong vanilla JS multi-page frontend is preferred if it stays elegant and maintainable.

The final result should feel like a professional, embeddable, premium frontend layer for the Leumas Quiz Engine.