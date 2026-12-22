LegalFlow

Enterprise eDiscovery & Legal Governance Dashboard

LegalFlow is an enterprise-grade eDiscovery and legal governance platform designed to manage litigation matters, enforce custodian legal holds, streamline AI-assisted document review, and maintain tamper-evident audit trails.

Built with Angular 21, Supabase, and modern browser cryptography, LegalFlow combines secure access control, document discovery workflows, and governance tools in one unified workspace.

Features
1. Authentication & Role-Based Access Control (RBAC)

Secure authentication and permission management powered by Supabase.

JWT-based session authentication.
Three predefined roles:
Matter Admin
Lead Reviewer
Compliance Auditor
Route protection using authGuard and permissionGuard.
Permission-based UI rendering using *hasPermission structural directive.
PostgreSQL Row Level Security (RLS) enforcement.
One-click demo role sign-in.
Live role switching for testing access permissions.
2. ECA Command Center

Route: /overview

Centralized dashboard providing real-time visibility into eDiscovery operations.

Live litigation matter context.
Ingestion, review, risk, and BYOK KPI cards.
Automated document processing pipeline progress.
Per-custodian risk breakdown.
File-type distribution visualization.
Real-time audit activity feed.
3. Matters & Legal Hold Tracker

Route: /matters

Manage litigation matters, custodians, and preservation obligations.

Switch active litigation matters across workspace.
Inspect custodians associated with each matter.
Filter custodians by acknowledgement status:
Acknowledged
Pending
Overdue
Send preservation reminders.
Issue and release legal holds.
Persist legal hold changes in Supabase.
4. Document Review & Search

Route: /document-review

Three-pane document review workspace designed for efficient discovery and legal analysis.

Resizable split-pane interface.
URL-synchronized search and filter state:
q
mode
filter
custodian
docId
Semantic and Boolean search.
Inline PII, PHI, and privilege span highlighting.
Interactive redaction toggle.
Confirm or reverse AI-generated findings.
Mandatory reversal reason capture.
Persist responsiveness and privilege coding in PostgreSQL.
5. Tamper-Evident Audit Trail

Route: /audit-logs

Append-only audit logging with cryptographic integrity verification.

SHA-256 hash-chained audit records.
Supabase-backed audit storage.
stableStringify for consistent PostgreSQL jsonb integrity.
On-demand audit chain verification.
In-memory tamper simulation.
Database reload to reset tamper simulation.
Audit log filtering.
JSON export.
6. Zero-Knowledge BYOK AI Vault

Route: /byok-vault

Secure client-side storage for Bring Your Own Key (BYOK) AI credentials.

Supports OpenAI and Gemini API keys.
Client-side encryption using Web Crypto API.
AES-256-GCM encryption.
Only ciphertext, initialization vector (IV), and key fingerprint stored in Supabase.
Plaintext API keys never leave the browser during vault storage.
Role-restricted access enforced through PostgreSQL RLS.
7. Productions & Privilege Log

Route: /production-exports

Manage document production and privilege-related exports.

Live privilege log derived from coded privileged documents.
CSV export for withheld privilege records.
Bates-numbered production batch manifest.
JSON export for production manifests.
8. Processing & Deduplication Monitor

Route: /processing-jobs

Monitor ingestion workflows and processing exceptions.

Track document processing stages:
Extract
Dedup
OCR
Threading
AI Pre-Scan
Monitor ingestion progress.
Log OCR exceptions.
Retry OCR processing failures.
9. Access Control Matrix

Route: /access-control

Interactive overview of workspace permissions and governance capabilities.

Role-by-permission matrix.
Matter Admin, Lead Reviewer, and Compliance Auditor comparison.
Workspace capability visibility.
Discovery permission visibility.
Governance permission visibility.
Technology Stack
Technology	Purpose
Angular 21	Frontend framework
TypeScript	Strictly typed application development
Angular Signals	Reactive state management
Angular Zoneless	Zone-free change detection
Angular Standalone APIs	Component architecture
PrimeNG 22	UI component library
Tailwind CSS v4	Utility-first styling
Supabase Auth	Authentication and JWT sessions
PostgreSQL	Relational database
Supabase RLS	Database-level authorization
Web Crypto API	Client-side cryptographic operations
SHA-256	Audit integrity and hash chaining
AES-256-GCM	API key encryption
Angular View Transitions	Smooth navigation transitions
Security & Governance

LegalFlow incorporates multiple layers of application and data security.

Authentication: Supabase JWT-based sessions.
Authorization: Role-based permissions enforced across routes, UI, and database.
Database Security: PostgreSQL Row Level Security policies.
Credential Protection: Client-side AES-256-GCM encryption for BYOK credentials.
Audit Integrity: SHA-256 hash-chained, append-only audit records.
Review Accountability: Explicit confirmation and reversal reasons for AI findings.
Application Modules
Route	Module	Purpose
/overview	ECA Command Center	Operational overview
/matters	Matter Management	Litigation and legal holds
/document-review	Document Review	Search, review, and coding
/audit-logs	Audit Trail	Audit integrity and verification
/byok-vault	BYOK Vault	Encrypted AI credentials
/production-exports	Production Exports	Privilege logs and manifests
/processing-jobs	Processing Monitor	Ingestion and deduplication
/access-control	Access Control	Role and permission matrix
Architecture Highlights

LegalFlow follows a layered security and application architecture:

Frontend Layer: Angular standalone components, Signals, and PrimeNG.
Authentication Layer: Supabase Auth and JWT session management.
Authorization Layer: Angular route guards, permission directives, and PostgreSQL RLS.
Data Layer: Supabase PostgreSQL database.
Cryptography Layer: Browser-native Web Crypto API.
Governance Layer: Legal hold management, document coding, and cryptographic audit trails.
Project Goals

LegalFlow aims to provide a unified platform for:

Litigation and matter lifecycle management.
Custodian preservation and legal hold tracking.
AI-assisted document discovery and review.
Sensitive information identification and redaction.
Privilege review and production management.
Secure AI credential management.
Auditable, permission-controlled legal workflows.
Disclaimer

LegalFlow is an eDiscovery and legal governance software project. Its features demonstrate technical approaches to document review, access control, cryptographic protection, and audit integrity.

Security and compliance claims should be validated through independent testing before production deployment. Cryptographic audit chaining does not independently guarantee tamper resistance against privileged database administrators or compromised application infrastructure.

LegalFlow — Secure Discovery. Intelligent Review. Accountable Governance.
