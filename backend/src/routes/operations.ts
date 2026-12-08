import { Router } from 'express';
import { requireAuth, requireStaff } from '../middleware/auth';
import { callServiceNow, SN_BASE } from '../services/servicenowClient';
import { okResponse } from '../utils/errors';

export const operationsRouter = Router();

operationsRouter.use(requireAuth, requireStaff);

operationsRouter.get('/summary', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.console}/summary`,
      authHeader: req.authSession!.basicAuthHeader,
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

operationsRouter.get('/queues', async (req, res, next) => {
  try {
    const limit = typeof req.query.limit === 'string' ? req.query.limit : undefined;
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.console}/queues`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { limit },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

operationsRouter.get('/queues/:key', async (req, res, next) => {
  try {
    const limit = typeof req.query.limit === 'string' ? req.query.limit : undefined;
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.console}/queue`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { key: String(req.params.key), limit },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

operationsRouter.get('/my-work', async (req, res, next) => {
  try {
    const limit = typeof req.query.limit === 'string' ? req.query.limit : undefined;
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.console}/my-work`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { limit },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});

operationsRouter.get('/case360/:caseId', async (req, res, next) => {
  try {
    const data = await callServiceNow({
      method: 'GET',
      path: `${SN_BASE.console}/case360`,
      authHeader: req.authSession!.basicAuthHeader,
      query: { case_id: String(req.params.caseId) },
      requestId: req.requestId,
    });
    res.json(okResponse(data));
  } catch (err) {
    next(err);
  }
});
