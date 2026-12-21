/* 
    Accounts for Demo

    Used on Login and Core
*/

import { Role } from "@app/core/auth/rbac.config";

export const MOCK_ACCOUNTS = [
    { email: 'admin@legalflow.demo', password: 'password123', role: 'MATTER_ADMIN' as Role },
    { email: 'reviewer@legalflow.demo', password: 'password123', role: 'LEAD_REVIEWER' as Role },
    { email: 'auditor@legalflow.demo', password: 'password123', role: 'COMPLIANCE_AUDITOR' as Role },
];