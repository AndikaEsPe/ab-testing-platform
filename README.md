# ⚡ AB Testing Platform

A full-stack A/B testing platform that lets you create experiments, split traffic between page variants, and measure which design converts better; with real-time analytics, statistical significance testing, and a plug-and-play JavaScript SDK.

![AB Testing Platform Banner](screenshots/banner.png)

---

## 🎯 Live Demo

### Variant A — Blue Theme
![Variant A](screenshots/variant-a.png)

### Variant B — Green Theme
![Variant B](screenshots/variant-b.png)

> The SDK randomly assigns visitors to a variant and tracks every interaction. Same visitor always sees the same variant (persisted in localStorage). Different visitors may see different designs.

---

## 📊 Analytics Dashboard

The platform tracks and visualizes these metrics for each variant:

### Variant Performance Table
![Analytics Table](screenshots/analytics-table.png)

| Metric | What It Measures | How It's Calculated |
|--------|-----------------|-------------------|
| **Page Views** | Total page loads | Every SDK pageview event |
| **Unique Visitors** | Distinct user sessions | `distinct('sessionId')` — one person refreshing 10× = still 1 visitor |
| **Clicks** | Button/element interactions | Auto-tracked via `data-ab-track` attribute + manual `trackClick()` |
| **Conversions** | Goal completions (signups, purchases) | Explicit `trackConversion()` calls |
| **Conversion Rate** | % of visitors who converted | `(conversions / uniqueVisitors) × 100` |
| **Avg. Time** | Session duration | Calculated on page unload via `sendBeacon` API |

### Conversion Funnel
![Conversion Funnel](screenshots/conversion-funnel.png)

Visualizes the drop-off at each stage. See exactly where users lose interest.

### Engagement Time
![Engagement Time](screenshots/engagement-time.png)

Compares how long users stay on each variant — longer engagement often correlates with higher conversion.

### Click-Through Rates
![Click Through Rates](screenshots/click-through-rates.png)

Identifies the best and worst performing variant with automatic "Best" / "Needs Work" badges and visual progress bars.

### Statistical Significance
When enough data is collected, the platform runs a **Chi-Square test** to determine if the difference between variants is statistically significant (p < 0.05) or just random chance.

---

## 🖥️ Dashboard & Test Management

### Dashboard — All Tests Overview
![Dashboard](screenshots/dashboard.png)

View all experiments at a glance with status badges (Draft / Running / Paused / Completed), variant counts, and quick actions.

### Create Test
![Create Test](screenshots/create-test.png)

Define your experiment: name, description, target URL, and variants with traffic split weights. Weights must total 100%.

### Test Details + Integration Code
![Test Details](screenshots/test-details.png)
![Create Test](screenshots/integration-code.png)

Each test page provides a ready-to-copy integration snippet. Paste it into any website to start the experiment.

---

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18, React Router 6, Chart.js | Dashboard SPA with client-side routing and data visualization |
| Backend | Node.js, Express 4 | REST API with middleware chain (CORS, validation, error handling) |
| Database | MongoDB, Mongoose 8 | Document store with compound indexes for fast analytics queries |
| SDK | Vanilla JavaScript | Zero-dependency, framework-agnostic tracking library |
| Auth | JSON Web Tokens (JWT), bcrypt | Stateless authentication for dashboard protection |
| Security | Helmet, express-mongo-sanitize, rate limiting | XSS prevention, injection protection, DDoS mitigation |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas) free tier)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/AndikaEsPe/ab-testing-platform.git
cd ab-testing-platform

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Setup

Create `backend/.env`:
```bash
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://localhost:27017/ab-testing
ALLOWED_ORIGINS=http://localhost:3000
# Can replace username and pass
ADMIN_USERNAME=admin
pass=yourPassHere
# On terminal, run:
# node -e "require('bcryptjs').hash('yourPassHere',10).then(console.log)"
# put the hash result in the following ADMIN_PASSWORD_HASH
ADMIN_PASSWORD_HASH=$2b$10$7xmtwFZ9B0nOsoPO3plxIeIBk8gpyhGltiIY7CHB6uHjNUN45BmCW
# Generate random JWT secret
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
```

### Run Development Servers

```bash
# Terminal 1 — Start backend
cd backend
npm run dev          # Runs on http://localhost:5001

# Terminal 2 — Start frontend
cd frontend
npm start            # Runs on http://localhost:3000
```

### Verify

- Dashboard: http://localhost:3000
- API Health: http://localhost:5001/health
- SDK File: http://localhost:5001/sdk/ab-test.js

---

## 📡 SDK Integration

Add the SDK to any website:

```html
<script src="http://localhost:5001/sdk/ab-test.js"></script>
<script>
  const ab = new ABTestSDK('YOUR_TEST_ID', {
    apiUrl: 'http://localhost:5001/api'
  });

  ab.getVariant().then(variant => {
    if (variant === 'Control') {
      // Show original design
    } else {
      // Show new design
    }
  });

  // Track conversions
  document.getElementById('signup-btn').addEventListener('click', () => {
    ab.trackConversion({ eventName: 'signup', value: 1 });
  });
</script>
```

### SDK Features

- **Automatic variant assignment** with weighted random selection
- **Persistent assignment** via localStorage (same user always sees same variant)
- **Session tracking** via sessionStorage (new tab = new session)
- **Auto-tracking** for elements with `data-ab-track` attribute
- **Page unload tracking** via `sendBeacon` API (guaranteed delivery)
- **Zero dependencies** — works with any framework or vanilla HTML

---

## 📚 API Reference

### Tests

| Method | Endpoint | Description |
|--------|---------|-------------|
| `GET` | `/api/tests` | List all tests |
| `GET` | `/api/tests/:id` | Get test by ID |
| `POST` | `/api/tests` | Create new test |
| `PUT` | `/api/tests/:id` | Update test |
| `PATCH` | `/api/tests/:id/status` | Update test status |
| `DELETE` | `/api/tests/:id` | Delete test |

### Events (SDK → Server)

| Method | Endpoint | Description |
|--------|---------|-------------|
| `POST` | `/api/events/track` | Track any event (pageview, click, conversion) |
| `POST` | `/api/events/session-end` | Track session end with duration |
| `DELETE` | `/api/events/test/:testId` | Delete all events for a test |

### Analytics

| Method | Endpoint | Description |
|--------|---------|-------------|
| `GET` | `/api/analytics/:testId` | Full analytics for a test (all variants) |
| `GET` | `/api/analytics/:testId/summary` | Summary stats |
| `GET` | `/api/analytics/:testId/timeline` | Time-series data |

---