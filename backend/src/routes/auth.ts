import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { callServiceNow, SN_BASE } from '../services/servicenowClient';
import { createSession, deleteSession, SessionUser } from '../services/sessionStore';
import { AppError, okResponse } from '../utils/errors';

export const authRouter = Router();

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(120),
  password: z.string().min(1, 'Password is required').max(200),
});

interface MeResponse {
  found: boolean;
  sys_id?: string;
  customer_number?: string;
  full_name?: string;
  email?: string;
  preferred_contact_channel?: string;
  preferred_contact_channel_label?: string;
}

authRouter.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { username, password } = req.body as z.infer<typeof loginSchema>;
    const basicAuthHeader = `Basic ${Buffer.from(`${username}:${password}`, 'utf8').toString('base64')}`;

    let customerProfile: MeResponse | null = null;
    let hasStaffAccess = false;
    let authRejected = false;

    // Probe customer profile and operations console summary in parallel using ServiceNow credentials
    const [meResult, summaryResult] = await Promise.allSettled([
      callServiceNow<MeResponse>({
        method: 'GET',
        path: `${SN_BASE.portal}/me`,
        authHeader: basicAuthHeader,
        requestId: req.requestId,
      }),
      callServiceNow<{ total_open?: number }>({
        method: 'GET',
        path: `${SN_BASE.console}/summary`,
        authHeader: basicAuthHeader,
        requestId: req.requestId,
      }),
    ]);

    if (meResult.status === 'fulfilled') {
      customerProfile = meResult.value;
    } else if (meResult.reason instanceof AppError) {
      if (meResult.reason.status === 401) authRejected = true;
      if (meResult.reason.code === 'SERVICENOW_UNAVAILABLE') throw meResult.reason;
    }

    if (summaryResult.status === 'fulfilled') {
      hasStaffAccess = true;
    } else if (summaryResult.reason instanceof AppError) {
      if (summaryResult.reason.status === 401) authRejected = true;
      if (summaryResult.reason.code === 'SERVICENOW_UNAVAILABLE') throw summaryResult.reason;
    }

    if (authRejected && !customerProfile && !hasStaffAccess) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid ServiceNow username or password.');
    }

    const hasCustomerAccess = Boolean(customerProfile?.found);
    if (!hasCustomerAccess && !hasStaffAccess) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Your ServiceNow account does not have a SafeTrace customer profile or operations role.'
      );
    }

    const user: SessionUser = {
      username,
      displayName: customerProfile?.full_name || username,
      email: customerProfile?.email || '',
      role: hasStaffAccess ? 'staff' : 'customer',
      customerProfile: customerProfile?.found ? customerProfile : null,
      hasStaffAccess,
      hasCustomerAccess,
    };

    const { token, expiresAt } = createSession(user, basicAuthHeader);
    res.json(okResponse({ token, expiresAt, user }, 'Authenticated with ServiceNow'));
  } catch (err) {
    next(err);
  }
});

authRouter.get('/session', requireAuth, (req, res) => {
  res.json(
    okResponse({
      user: req.authSession!.user,
      expiresAt: req.authSession!.expiresAt,
    })
  );
});

authRouter.post('/logout', (req, res) => {
  const header = req.header('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (match) {
    deleteSession(match[1].trim());
  }
  res.json(okResponse({ loggedOut: true }, 'Signed out'));
});
