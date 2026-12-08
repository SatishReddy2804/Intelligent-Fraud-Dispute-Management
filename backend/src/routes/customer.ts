import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireCustomer } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { callServiceNow, SN_BASE } from '../services/servicenowClient';
import { okResponse } from '../utils/errors';

export const customerRouter = Router();

customerRouter.use(requireAuth, requireCustomer);

const casePayloadSchema = z.object({
  account: z.string().trim().min(1, 'Account is required'),
  transaction: z.string().trim().optional(),
  case_type: z.enum([
    'unauthorized_transaction',
    'duplicate_charge',
    'payment_failure',
    'atm_cash_withdrawal_issue',
    'card_not_received',
    'other',
  ]),
  customer_statement: z.string().trim().min(10, 'Describe what happened in at least 10 characters').max(4000),
  incident_date_time: z.string().trim().min(1, 'Incident date and time is required'),
  disputed_amount: z.coerce.number().min(0).max(99999999).optional(),
  preferred_contact_method: z.enum(['mobile_banking', 'online_banking', 'branch', 'phone', 'email']).optional(),
});

const commentSchema = z.object({
  message: z.string().trim().min(2, 'Enter a comment before sending').max(4000),
});

const csatSchema = z.object({
  score: z.coerce.number().int().min(1).max(5),
  feedback: z.string().trim().max(4000).optional().default(''),
});

const attachmentSchema = z.object({
  file_name: z.string().trim().min(1).max(200),
  content_type: z.enum([
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/gif',
    'image/webp',
    'text/plain',
  ]),
  content_base64: z.string().min(1),
});

customerRouter.get('/me', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/me`,
      authHeader: req.authSession!.basicAuthHeader,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/accounts', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/my-accounts`,
      authHeader: req.authSession!.basicAuthHeader,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/transactions', async (req, res, next) => {
  try {
    const accountId = typeof req.query.account_id === 'string' ? req.query.account_id : undefined;
    const limit = typeof req.query.limit === 'string' ? req.query.limit : undefined;
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/account-transactions`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { account_id: accountId, limit },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/cases', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/my-cases`,
      authHeader: req.authSession!.basicAuthHeader,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/cases/:caseId', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/case-detail`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { case_id: String(req.params.caseId) },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/triage-preview', validateBody(casePayloadSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.portal}/triage-preview`,
      authHeader: req.authSession!.basicAuthHeader,
      body: req.body,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/cases', validateBody(casePayloadSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.portal}/create-case`,
      authHeader: req.authSession!.basicAuthHeader,
      body: req.body,
      requestId: req.requestId,
    });
    res.status(201).json(okResponse(data, 'Dispute case submitted successfully'));
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/cases/:caseId/comments', validateBody(commentSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.portal}/add-comment`,
      authHeader: req.authSession!.basicAuthHeader,
      body: { case_id: String(req.params.caseId), message: req.body.message },
      requestId: req.requestId,
    });
    res.status(201).json(okResponse(data, 'Comment added'));
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/cases/:caseId/csat', validateBody(csatSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.portal}/submit-csat`,
      authHeader: req.authSession!.basicAuthHeader,
      body: { case_id: String(req.params.caseId), score: req.body.score, feedback: req.body.feedback },
      requestId: req.requestId,
    });
    res.json(okResponse(data, 'Feedback submitted'));
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/cases/:caseId/attachments', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.portal}/case-attachments`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { case_id: String(req.params.caseId) },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/cases/:caseId/attachments', validateBody(attachmentSchema), async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'POST',
      path: `${SN_BASE.portal}/case-attachment`,
      authHeader: req.authSession!.basicAuthHeader,
      body: {
        case_id: String(req.params.caseId),
        file_name: req.body.file_name,
        content_type: req.body.content_type,
        content_base64: req.body.content_base64,
      },
      requestId: req.requestId,
    });
    res.status(201).json(okResponse(data, 'Attachment uploaded'));
  } catch (err) {
    next(err);
  }
});
