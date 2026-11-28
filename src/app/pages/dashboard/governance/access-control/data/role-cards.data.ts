/*
   RBAC Role Cards

   The three session roles with the duties they own, used by the access control
   summary strip.
*/

import { AppRole } from '../models/rbac.models';

// Types
export interface RoleCard {
    role: AppRole;
    icon: string;
    description: string;
}

// Role Cards
export const ROLE_CARDS: readonly RoleCard[] = [
    {
        role: 'Matter Admin',
        icon: 'pi-shield',
        description:
            'Full matter, legal hold, production and BYOK vault control. Can seal or purge provider keys.',
    },
    {
        role: 'Lead Reviewer',
        icon: 'pi-file-check',
        description:
            'Document review, AI confirmation or reversal, legal coding and exports. No vault or role admin.',
    },
    {
        role: 'Compliance Auditor',
        icon: 'pi-verified',
        description:
            'Strict read-only access across overview, review and immutable audit chain verification.',
    },
];
