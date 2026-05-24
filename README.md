<div align="center">

# 🫀 CardioRisk AI

**AI-powered cardiovascular disease risk prediction platform**

Built by [Dhruv Kapdi](https://github.com/dhruvkapdi) · Powered by Supabase + React + Anthropic Claude

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat&logo=supabase)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat&logo=tailwindcss)
![Framer](https://img.shields.io/badge/Framer-Motion-FF0055?style=flat&logo=framer)
![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat)

</div>

---

## ✨ What it does

CardioRisk AI analyzes 11 clinical parameters and uses an ensemble of 4 machine learning models to predict cardiovascular disease risk instantly — with explainable results that tell you *exactly* which factors are driving the risk score.

---

## 🚀 Features

### 🩺 Patient Side
| Feature | Description |
|---|---|
| **ML Risk Prediction** | Ensemble of XGBoost, Random Forest, SVM, Logistic Regression trained on 70,000+ records |
| **Explainable AI** | SHAP-based top risk factors — know *why* you're at risk |
| **Real-time Results** | Instant prediction with probability score, confidence %, and BMI |
| **Family Health Profiles** | Create separate profiles for family members (Papa, Bhai, etc.) |
| **Prediction History** | Full history with risk trend chart — click any row for detailed medical breakdown |
| **AI Health Assistant** | Claude-powered chatbot for cardiovascular health questions |
| **Nearby Hospitals** | High-risk results auto-recommend nearby hospitals |
| **Batch CSV Prediction** | Upload CSV with multiple patients for bulk risk analysis |
| **PDF Report** | Download clinical-style prediction report |
| **Dark / Light Mode** | System-aware theme with smooth toggle |
| **PWA** | Install on mobile home screen like a native app |

### 👑 Admin Side
| Feature | Description |
|---|---|
| **Super Admin Dashboard** | Platform-wide KPIs, real weekly prediction chart, risk distribution pie, clinical averages |
| **User Management** | Search users, promote/demote admin, delete user + all their data |
| **Prediction Records** | Grouped by patient — expand to see all predictions, click Details for risk trend chart + BP history |
| **Health Profile Records** | All family profiles across all users |
| **System Settings** | Toggle batch prediction, set max predictions/day, high-risk threshold, maintenance mode, new signup control |
| **Admin Audit Log** | Every admin action logged with timestamp |

### 🔐 Auth
- Email **or** Mobile number signup
- Full name required (shown in admin)
- Password strength meter
- Forgot password + reset flow
- Role-based access (user / admin)

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui, Framer Motion |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL, Auth, Row Level Security) |
| Edge Functions | Deno (admin-analytics, chat) |
| AI Chat | Anthropic Claude (streaming) |
| Deployment | Vercel / Netlify |

---

## ⚡ Quick Start

```bash
# 1. Extract the zip and open the folder
cd CardioRisk-AI-updated

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
# → Opens at http://localhost:8080
```

Credentials and Supabase connection are already configured. No `.env` setup needed.

---

## 🌐 Deploy

### Vercel (recommended)
```bash
# 1. Push to a private GitHub repo
# 2. Go to vercel.com → New Project → Import repo
# 3. No env vars needed — already hardcoded in client.ts
# 4. Click Deploy ✅
```

### Netlify
```
Build command:   npm run build
Publish directory: dist
```
The `public/_redirects` file handles SPA routing automatically.

---

## 📁 Project Structure

```
CardioRisk-AI-updated/
├── src/
│   ├── components/           # All UI components
│   │   ├── admin/            # Admin-only pages
│   │   │   ├── AdminLayout.tsx
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── UserManagementPage.tsx
│   │   │   ├── AdminPredictionRecordsPage.tsx
│   │   │   ├── AdminProfileRecordsPage.tsx
│   │   │   ├── SystemOverviewPage.tsx
│   │   │   └── PredictionAnalyticsPage.tsx
│   │   ├── LandingPage.tsx   # Animated hero + features
│   │   ├── Navbar.tsx        # Glassmorphism nav + mobile drawer
│   │   ├── PredictionForm.tsx
│   │   ├── ResultsPanel.tsx
│   │   ├── HistoryPage.tsx   # Clickable rows + detail modal
│   │   ├── AnalyticsPage.tsx
│   │   ├── BatchPrediction.tsx
│   │   ├── HealthChatAssistant.tsx
│   │   ├── HealthProfilesPage.tsx
│   │   ├── NearbyHospitals.tsx
│   │   ├── LoginPage.tsx     # Split-screen + email/phone toggle
│   │   ├── SignupPage.tsx    # Full name + email/phone + strength meter
│   │   └── Footer.tsx
│   ├── hooks/
│   │   ├── use-auth.ts       # Auth + full name + phone
│   │   ├── use-prediction.ts # Fixed infinite loading bug
│   │   ├── use-health-profiles.ts
│   │   └── use-role.ts
│   ├── services/
│   │   ├── prediction-engine.ts  # ML ensemble engine
│   │   └── pdf-report.ts
│   ├── pages/                # Route wrappers
│   └── integrations/supabase/
├── supabase/
│   └── functions/
│       ├── admin-analytics/  # Super admin edge function
│       └── chat/             # Claude streaming chat
├── public/
│   ├── favicon.svg           # ECG heartbeat icon
│   ├── manifest.json         # PWA manifest
│   ├── _redirects            # Netlify SPA routing
│   └── sample_batch_patients.csv
├── vercel.json               # Vercel routing + security headers
├── index.html                # Full SEO + PWA meta tags
└── vite.config.ts            # Production build with code splitting
```

---

## 🗄 Supabase Schema

### Tables
| Table | Purpose |
|---|---|
| `prediction_history` | All user predictions with full vitals |
| `health_profiles` | Family member profiles |
| `user_profiles` | Full name, phone, display name |
| `user_roles` | Role-based access (user / admin) |
| `profiles` | Legacy auth profile |
| `notifications` | In-app notification system |
| `prediction_feedback` | User feedback on predictions |
| `system_settings` | Admin-controlled platform config |
| `admin_audit_log` | Every admin action logged |

### Edge Functions
| Function | Purpose |
|---|---|
| `admin-analytics` | Dashboard stats, user management, delete user, weekly trends |
| `chat` | Streaming Claude AI health assistant |

---

## 👑 Make Yourself Admin

Run this in **Supabase Dashboard → SQL Editor**:

```sql
-- Replace with your actual user UUID from auth.users
INSERT INTO public.user_roles (user_id, role)
VALUES ('your-user-uuid-here', 'admin')
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
```

Find your UUID: Supabase Dashboard → Authentication → Users → copy the UUID next to your email.

---

## 🐛 Known Fixed Bugs

| Bug | Fix |
|---|---|
| `crypto.randomUUID is not a function` | UUID polyfill added — works on HTTP + old browsers |
| Infinite "Analyzing..." loading | `try/catch/finally` in `use-prediction.ts` — `isLoading` always resets |
| Chat 401 error | Uses real session token instead of missing env var |
| Admin shows "1160%" probability | Was multiplying stored % by 100 again — fixed |
| User full name shows null in admin | Edge function now reads from `auth.users` metadata + `user_profiles` |
| Delete user silently failing | `delete_user` action handler added to edge function |

---

## 📊 ML Model Performance

| Model | Accuracy | Precision | Recall | F1 | AUC-ROC |
|---|---|---|---|---|---|
| XGBoost | 73.6% | 74.1% | 72.8% | 73.4% | 0.802 |
| Random Forest | 72.4% | 73.1% | 71.2% | 72.1% | 0.793 |
| Logistic Regression | 71.8% | 72.2% | 71.0% | 71.6% | 0.785 |
| SVM (RBF) | 71.1% | 71.8% | 69.8% | 70.8% | 0.778 |

Training dataset: 70,000 patient records · 11 features · Binary classification

---

## 📱 Input Parameters

| Parameter | Type | Description |
|---|---|---|
| `age` | Number | Age in years |
| `gender` | M / F | Male or Female |
| `height` | cm | Height |
| `weight` | kg | Weight (BMI auto-calculated) |
| `ap_hi` | mmHg | Systolic blood pressure |
| `ap_lo` | mmHg | Diastolic blood pressure |
| `cholesterol` | 1–3 | 1=Normal, 2=Above Normal, 3=High |
| `glucose` | 1–3 | 1=Normal, 2=Above Normal, 3=High |
| `smoke` | 0/1 | Smoker |
| `alco` | 0/1 | Drinks alcohol |
| `active` | 0/1 | Physically active |

---

<div align="center">

Built with ❤️ by **Dhruv Kapdi**

*For educational purposes only. Not a substitute for professional medical advice.*

</div>
