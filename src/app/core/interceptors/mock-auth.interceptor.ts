/* 
   Interceptor that checks the Email & Password then returns Response

   This method runs and returns reponse to auth store to store the authenticated User

   Consider this an Real API /api/auth/login
*/


// Imports
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, switchMap, throwError, timer } from 'rxjs';
import { Role } from '../auth/rbac.config';

// Dummy Users
const MOCK_USERS = [
    { email: 'admin@lexio.demo', password: 'password123', role: 'MATTER_ADMIN' as Role },
    { email: 'reviewer@lexio.demo', password: 'password123', role: 'LEAD_REVIEWER' as Role },
    { email: 'auditor@lexio.demo', password: 'password123', role: 'COMPLIANCE_AUDITOR' as Role },
];

export const mockAuthInterceptor: HttpInterceptorFn = (req, next) => {

    // Endpoint is Login & Method is type POST
    if (req.url === '/api/auth/login' && req.method === 'POST') {

        const { email, password } = req.body as { email: string; password: string };
        const user = MOCK_USERS.find((u) => u.email === email && u.password === password);

        if (!user) {
            return timer(300).pipe(
                switchMap(() =>
                    throwError(
                        () => new HttpErrorResponse({ status: 401, error: { message: 'Invalid credentials' } })
                    )
                )
            );
        }

        return of(
            new HttpResponse({
                status: 200,
                body: { message: 'Login successful', role: user.role },
            })
        ).pipe(delay(300));
    }

    return next(req);
};