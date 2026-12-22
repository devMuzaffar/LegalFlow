# LegalFlow — Enterprise eDiscovery & Legal Governance Dashboard

An enterprise **Angular 21** dashboard for managing litigation matters, custodian legal holds, AI-assisted document review, and tamper-evident audit logs, backed by **Supabase Auth**, **PostgreSQL**, and **Row Level Security (RLS)**.

---

## ✨ Key Features

### 🔐 Supabase Auth & Role-Based Access Control (RBAC)

* **JWT session authentication** with 3 roles: **Matter Admin**, **Lead Reviewer**, and **Compliance Auditor**.
* Enforced across routes (`authGuard`, `permissionGuard`), UI actions (`*hasPermission` structural directive), and **PostgreSQL RLS policies**.
* Includes **1-click demo role sign-in** and **live role switching**.

### 📊 ECA Command Center (`/overview`)

* Live matter context bar and KPI cards for ingestion, review, risk, and BYOK status.
* Automated processing pipeline progress tracking.
* Per-custodian risk breakdown table, file-type mix visualization, and a real-time audit feed.

### ⚖️ Matters & Legal Hold Tracker (`/matters`)

* Switch active litigation matters workspace-wide.
* Inspect custodians per matter and filter by acknowledgement status (`Acknowledged`, `Pending`, `Overdue`).
* Send preservation reminders and issue/release legal holds persisted directly to Supabase.

### 🔍 3-Pane Document Review & Search (`/document-review`)

* Resizable split-pane workspace with URL-synced filters (`q`, `mode`, `filter`, `custodian`, `docId`).
* Supports semantic and boolean search workflows.
* Inline **PII/PHI/Privilege** span highlighting with a redaction toggle.
* Confirm or reverse AI findings (with required reversal reasons) and persist responsiveness/privilege coding to PostgreSQL.

### 🛡️ Tamper-Evident Audit Trail (`/audit-logs`)

* Append-only **SHA-256 hash-chained log** stored in Supabase (using `stableStringify` for Postgres `jsonb` integrity).
* On-demand chain verification, in-memory tamper simulation with DB reload reset, filtering, and JSON export.

### 🔑 Zero-Knowledge BYOK AI Vault (`/byok-vault`)

* Client-side **Web Crypto AES-256-GCM** encryption for OpenAI/Gemini API keys.
* Only ciphertext, IV, and fingerprint are stored in Supabase (`vault_keys`) — plaintext keys never leave the browser.
* Role-restricted access enforced via RLS.

### 📦 Productions & Privilege Log (`/production-exports`)

* Live withheld privilege log derived from coded privileged documents with **CSV export**.
* Bates-numbered production batch manifest **JSON export**.

### ⚙️ Processing & Deduplication Monitor (`/processing-jobs`)

* Ingestion stage tracking (`Extract`, `Dedup`, `OCR`, `Threading`, `AI Pre-Scan`).
* Includes OCR exception retry logging.

### 🧩 Access Control Matrix (`/access-control`)

* Interactive role-by-permission overview across all workspace, discovery, and governance capabilities.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Angular 21 (zoneless, standalone, Signals), TypeScript (strict), Angular View Transitions |
| **UI & Styling** | PrimeNG 22, Tailwind CSS v4 |
| **Backend & Security** | Supabase (Auth, PostgreSQL, Row Level Security) |
| **Cryptography** | Web Crypto API (`SHA-256`, `AES-256-GCM`) |

---

## 🗺️ Application Routes

| Route | Module |
| :--- | :--- |
| `/overview` | ECA Command Center |
| `/matters` | Matters & Legal Hold Tracker |
| `/document-review` | 3-Pane Document Review & Search |
| `/audit-logs` | Tamper-Evident Audit Trail |
| `/byok-vault` | Zero-Knowledge BYOK AI Vault |
| `/production-exports` | Productions & Privilege Log |
| `/processing-jobs` | Processing & Deduplication Monitor |
| `/access-control` | Access Control Matrix |
