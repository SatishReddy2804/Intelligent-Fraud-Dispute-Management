import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireStaff } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { callServiceNow, SN_BASE } from '../services/servicenowClient';
import { okResponse } from '../utils/errors';

export const triageRouter = Router();

triageRouter.use(requireAuth, requireStaff);

const assessSchema = z.object({
  statement: z.string().trim().min(10, 'Provide at least 10 characters of statement').max(4000),
  customer_email: z.string().trim().optional(),
  customer_number: z.string().trim().optional(),
  account_number_masked: z.string().trim().optional(),
  transaction_reference: z.string().trim().optional(),
  amount: z.coerce.number().min(0).max(99999999).optional(),
  date: z.string().trim().optional(),
  merchant: z.string().trim().optional(),
  channel: z.string().trim().optional(),
  case_type: z.string().trim().optional(),
});

const validateSchema = z.object({
  statement: z.string().trim().optional(),
  customer_email: z.string().trim().optional(),
  customer_number: z.string().trim().optional(),
  account_number_masked: z.string().trim().optional(),
  transaction_reference: z.string().trim().optional(),
  amount: z.coerce.number().min(0).max(99999999).optional(),
  date: z.string().trim().optional(),
  channel: z.string().trim().optional(),
  case_type: z.string().trim().optional(),
});

const overrideSchema = z.object({
  case_id: z.string().trim().min(1, 'case_id is required'),
  reason: z.string().trim().min(3, 'Override reason must be at least 3 characters').max(1000),
  overrides: z.object({
    case_type: z.string().optional(),
    intent_classification: z.string().optional(),
    urgency: z.string().optional(),
    priority: z.string().optional(),
    risk_level: z.string().optional(),
    assigned_team: z.string().optional(),
    assigned_group: z.string().optional(),
    assigned_agent: z.string().optional(),
    card_action: z.string().optional(),
  }),
});

triageRouter.post('/assess', validateBody(assessSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.agent}/assess`,
      authHeader: req.authSession!.basicAuthHeader,
      body: req.body,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

triageRouter.post('/validate', validateBody(validateSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.agent}/validate`,
      authHeader: req.authSession!.basicAuthHeader,
      body: req.body,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

triageRouter.post('/intake', validateBody(assessSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.agent}/intake`,
      authHeader: req.authSession!.basicAuthHeader,
      body: req.body,
      requestId: req.requestId,
    });
    res.status(201).json(okResponse(data, 'Case created via AI Triage Agent'));
  } catch (err) {
    next(err);
  }
});

triageRouter.get('/explain/:caseId', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.agent}/explain`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { case_id: String(req.params.caseId) },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

triageRouter.post('/override', validateBody(overrideSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.agent}/override`,
      authHeader: req.authSession!.basicAuthHeader,
      body: {
        ...req.body,
        user: req.authSession!.user.username,
      },
      requestId: req.requestId,
    });
    res.json(okResponse(data, 'Override recorded in ServiceNow audit trail'));
  } catch (err) {
    next(err);
  }
});

triageRouter.get('/policy', async (req, res, next) => {
  try {
    const caseType = typeof req.query.case_type === 'string' ? req.query.case_type : undefined;
    const riskLevel = typeof req.query.risk_level === 'string' ? req.query.risk_level : undefined;
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.agent}/policy`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { case_type: caseType, risk_level: riskLevel },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});
