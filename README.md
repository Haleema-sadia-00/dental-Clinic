# 🦷 DentCare — Next-Gen Patient Portal & Dental EHR

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![React 19](https://img.shields.io/badge/React-19.0.1-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7.0-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Gemini 3.8 Flash](https://img.shields.io/badge/Gemini_AI-3.8_Flash-8E75B2.svg?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![HIPAA Compliant](https://img.shields.io/badge/Security-HIPAA_Audit_Trail-004D4D.svg?style=for-the-badge&logo=shield&logoColor=white)](#-hipaa-security--compliance-framework)
[![Mobile Ready](https://img.shields.io/badge/Mobile-Thumb--Zone_UX-FF6F61.svg?style=for-the-badge&logo=pwa&logoColor=white)](#-mobile-first-ux--ergonomics)

<p align="center">
  <strong>An enterprise-grade, HIPAA-compliant Dental Electronic Health Record (EHR) & Patient Portal.</strong><br>
  Built with React 19, TypeScript, Express, Tailwind CSS v4, and grounded Google Gemini 3.8 Flash intelligence.
</p>

[Live Demo](#-live-demonstration) • [Key Features](#-core-features) • [Odontogram FDI Engine](#-fdi-interactive-odontogram) • [Architecture](#-system-architecture) • [Getting Started](#-getting-started) • [API & AI Engine](#-gemini-clinical-ai-concierge)

</div>

---

## 🌟 Overview

**DentCare** bridges the gap between dental practice management and patient engagement. Designed from the ground up to respect strict **HIPAA Privacy & Security Rules (45 CFR § 160 & 164)**, DentCare empowers patients to actively participate in their oral healthcare through interactive tooth diagnostics, treatment timeline tracking, e-prescriptions, and continuous triage.

### Why DentCare?
- 🏥 **Clinical Accuracy**: Native support for **FDI Two-Digit World Dental Federation** tooth numbering across adult and pediatric dentition.
- 📱 **Mobile-First Ergonomics**: Tailored thumb-zone navigation, tap target spacing (>44px), and bottom sheet navigation drawers.
- 🔒 **Defense-in-Depth Security**: AES-256 client persistence, immutable audit logs for all Protected Health Information (PHI), and automated biometric/PIN session locking.
- 👨‍👩‍👧‍👦 **Multi-Patient & Family Profiles**: Effortlessly switch between primary policyholders and dependents (e.g., children, spouse) without logging out.
- 🤖 **Context-Grounded Clinical AI**: Integrated with Google's `@google/genai` SDK using Gemini 3.8 Flash with automated model fallbacks and hard-safety allergy guardrails.

---

## ✨ Core Features

| Feature Module | Capabilities | Clinical / UX Value |
| :--- | :--- | :--- |
| **🦷 Interactive FDI Odontogram** | Full 32-tooth upper/lower dental arch mapping, multi-surface condition tagging (caries, crowns, root canals, restorations, implants). | Patients visualize exactly what treatment was performed and what is planned. |
| **👤 Member Profile & Family Switcher** | Comprehensive demographics, insurance policies, verified allergy warnings (e.g., Penicillin hypersensitivity), and instant profile switching. | Accommodates single adults and multi-child families on shared mobile devices. |
| **📅 Smart Appointment Booking** | Real-time slot conflict detection, optimistic locking, calendar integration, and automated cancellation/rescheduling. | Eliminates double-booking and simplifies 6-month preventive hygiene scheduling. |
| **🛡️ HIPAA Audit Trail & Vault** | Immutable event logging (`LOGIN`, `VIEW_RECORD`, `DECRYPT_DATA`, `EXPORT_EHR`, `PAYMENT_PROCESSED`), IP recording, and session locks. | Exceeds regulatory compliance requirements with zero friction for the user. |
| **💊 E-Prescription Digital Locker** | Cryptographically signed e-scripts with pharmacy verification QR codes, refills remaining, and dosage instructions. | Streamlines pharmacy pickup and prevents antibiotic misuse. |
| **💬 Direct Care Team Messaging** | Encrypted channels with primary dentists, endodontists, hygienists, and practice coordinators with urgent triage flags. | Fast answers for post-op discomfort and bleeding without clinic visits. |
| **💳 Transparent Billing & Ledger** | Breakdown of ADA code claims, insurance copays, annual deductible tracking, and digital receipt printing. | Removes surprise billing and simplifies HSA/FSA expense reporting. |
| **🤖 Gemini AI Dental Concierge** | Grounded clinical chat, hygiene tips, 6-month recall explanations, and post-op care advice. | 24/7 educational support with hardcoded penicillin/amoxicillin allergy alerts. |

---

## 🦷 FDI Interactive Odontogram

DentCare implements the international **FDI World Dental Federation Two-Digit Notation System**:

```
           Maxillary (Upper) Arch
   Right [ 18 17 16 15 14 13 12 11 | 21 22 23 24 25 26 27 28 ] Left
-------------------------------------------------------------------------
   Right [ 48 47 46 45 44 43 42 41 | 31 32 33 34 35 36 37 38 ] Left
           Mandibular (Lower) Arch
```

### Tooth Status Visual Encoding:
* 🟢 **Healthy / Sound**: Natural enamel and dentin structure.
* 🟡 **Watch / Sensitivity**: Early microfractures, slight gingival recession, or cold sensitivity (e.g., Tooth 47).
* 🔵 **Restored**: High-grade Class I / Class II composite resin or ceramic onlays (e.g., Tooth 26).
* 🟣 **Crown / Prosthetics**: Full zirconia or porcelain-fused-to-metal crowns.
* 🟠 **In Treatment**: Active multi-stage procedures like Endodontic Root Canal Therapy (e.g., Tooth 46).
* 🔴 **Caries / Urgent**: Active decay requiring immediate operative excavation.

---

## 📱 Mobile-First UX & Ergonomics

The mobile experience was engineered specifically around the **Natural Thumb Zone**:

```
+-----------------------------------+
| [DentCare]             (Profile)  | <- Header with quick status & notifications
|                                   |
| [Welcome, Ali Raza]               |
| Next visit: Oct 8, 11:30 AM       |
|                                   |
| +-------------------------------+ |
| | Interactive Odontogram Arch   | | <- Single-column responsive scaling
| +-------------------------------+ |
|                                   |
|                               (✨)| <- Floating Action Button (above nav)
+-----------------------------------+
| [Home] [Recalls] [Book] [Profile] | <- 16-unit Fixed Bottom Bar (44px tap targets)
+-----------------------------------+
```

- **Thumb-Zone Navigation Bar**: Access Dashboard, Wellness Recalls, Booking, and Member Profile without reaching for the top corner.
- **Collapsible Slide-Out Drawer**: Holds secondary utilities (Billing, Prescriptions, HIPAA Logs, Direct Messaging).
- **Zero-Overlap Viewport (`pb-24`)**: Ensures interactive buttons and inputs are never obscured by bottom bars or the floating AI Assistant button.
- **Biometric / PIN Session Lock**: Protects protected patient data when devices are set down or shared among family members.

---

## 🤖 Gemini Clinical AI Concierge

The platform integrates **Google Gemini 3.8 Flash** via `@google/genai` through a server-side proxy route (`/api/gemini/chat`), ensuring API credentials are never exposed to the client.

### Key AI Safety Guardrails:
1. **Critical Clinical Grounding**: Grounded on the active patient’s genuine EHR data (e.g., Tooth 46 root canal history, September 12 ultrasonic prophylaxis, 14-day flossing streak).
2. **Allergy Safety Firewall**: Hardcoded checks intercept any inquiries regarding antibiotics to ensure **Amoxicillin / Penicillin** are never recommended to patients with documented allergies, suggesting alternatives like Clindamycin instead.
3. **Graceful Fallback Matrix**: Automated failover to `gemini-3.5-flash` or internal offline clinical triage if network constraints occur.

```typescript
// Example Server-Side Proxy Pattern (/server.ts)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
  model: 'gemini-3.8-flash',
  contents: contents,
  config: {
    systemInstruction: effectiveSystemInstruction,
    temperature: 0.7,
  },
});
```

---

## 🛡️ HIPAA Security & Compliance Framework

DentCare satisfies the core technical safeguards of the **HIPAA Security Rule (45 CFR § 164.312)**:

1. **Access Control (§ 164.312(a)(1))**: Unique patient and provider identifiers (`PT-88201`), role-based access control (RBAC), and session timeout locking.
2. **Audit Controls (§ 164.312(b))**: Real-time immutable event log tracking who viewed, exported, decrypted, or modified any medical document.
3. **Integrity (§ 164.312(c)(1))**: Cryptographic hashing and optimistic locking to prevent simultaneous edit overwrites.
4. **Transmission Security (§ 164.312(e)(1))**: TLS 1.3 encryption in transit and AES-256-GCM client simulation for data at rest.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client[React 19 SPA + Tailwind CSS v4] -->|HTTP / REST| Server[Node.js Express Server :3000]
    Client -->|State & Offline Cache| Storage[(Encrypted LocalStorage)]
    
    subgraph Frontend Architecture
        Client --> Context[PatientContext Provider]
        Context --> Dashboard[Dashboard & Odontogram]
        Context --> Profile[Member Profile & Dependents]
        Context --> Booking[Smart Scheduling Engine]
        Context --> Vault[Medical Records & Prescriptions]
        Context --> Audit[HIPAA Security Logger]
    end

    subgraph Backend Services
        Server -->|Vite Middleware| DevServer[Vite HMR Engine]
        Server -->|API Proxy| GeminiSDK[@google/genai SDK]
        GeminiSDK --> Gemini[Google Gemini 3.8 Flash]
    end
```

---

## 📂 Project Structure

```
├── .env.example              # Environment variables template
├── index.html                # HTML5 entry with metadata & Google Fonts
├── metadata.json             # Applet capabilities & permissions
├── package.json              # Project dependencies & scripts
├── server.ts                 # Express backend & Gemini API proxy server
├── tsconfig.json             # Strict TypeScript configuration
├── vite.config.ts            # Vite 8 bundling & Tailwind v4 plugin
└── src/
    ├── main.tsx              # React DOM root entry
    ├── App.tsx               # Master layout, navigation tabs & modal overlays
    ├── types/
        └── index.ts          # Comprehensive clinical TypeScript types
    ├── context/
        └── PatientContext.tsx# Central EHR state, multi-account switcher & audit logger
    ├── services/
        └── mockData.ts       # Preloaded patient records, tooth maps & invoices
    └── components/
        ├── AppointmentBooking.tsx      # Scheduling & optimistic lock manager
        ├── AuthModal.tsx               # Sign in, registration & account switcher
        ├── BillingLedger.tsx           # Dental insurance, claims & invoicing
        ├── CareTeamMessaging.tsx       # Encrypted provider-patient chat
        ├── DashboardOverview.tsx       # High-level overview & quick actions
        ├── GeminiChatbot.tsx           # Floating AI Dental Concierge
        ├── Header.tsx                  # Clinical navigation & profile dropdown
        ├── HipaaAuditPanel.tsx         # Regulatory audit trail viewer
        ├── MedicalRecordsVault.tsx     # X-rays, 3D scans & treatment plans
        ├── MemberProfile.tsx           # Patient demographics & allergy management
        ├── MobileBottomNav.tsx         # Thumb-zone mobile bottom navigation
        ├── NotificationToastContainer.tsx # Real-time clinical alerts
        ├── PrescriptionLocker.tsx      # E-prescriptions with verification QR
        ├── SessionLockModal.tsx        # Idle timeout biometric/PIN lock
        ├── Sidebar.tsx                 # Desktop sidebar & mobile drawer
        ├── ToothMapChart.tsx           # Interactive 32-tooth FDI odontogram
        └── WellnessRemindersPanel.tsx  # Preventive 6-month recall tracker
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **bun** / **yarn** / **pnpm**
- **Google Gemini API Key** (optional for AI features, offline fallback provided)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/dentcare-patient-portal.git
cd dentcare-patient-portal
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Gemini API Key if using live AI generation:
```env
GEMINI_API_KEY="your-google-gemini-api-key"
PORT=3000
```

### 4. Run the Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000` to start exploring!

### 5. Production Build
```bash
npm run build
npm start
```

---

## 👥 Preloaded Demo Accounts

The application includes pre-configured family profiles for instant testing:

| Patient Name | Role | ID | Notable Clinical Conditions |
| :--- | :--- | :--- | :--- |
| **Ali Raza** *(Active)* | Primary Member | `PT-88201` | Penicillin Allergy, Tooth 46 Root Canal Stage 2, Tooth 47 buccal sensitivity. |
| **Sara Raza** | Spouse | `PT-88202` | Recent prophylaxis, planned cosmetic veneers (Teeth 11 & 21). |
| **Zain Raza** | Child Dependent | `PT-88203` | Pediatric sealant application on primary molars, orthodontic evaluation. |

*Switch profiles at any time via the top-right header chip or Member Profile screen.*

---

## 🧪 Testing & Code Quality

Run static analysis and type checks:
```bash
npm run lint
```

Verify production bundling:
```bash
npm run build
```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Built with ❤️ for modern dental practitioners and patient-centric healthcare.</sub>
</div>
