import express from 'express'
import { logApplicationAction, getSummary } from '../controllers/applicationsController.js';
import { authenticate } from '../middlewares/authentication.js';
import { authorize } from '../middlewares/authorize.js';

const router = express.Router()

router.get('/summary', authenticate, authorize('citizen'), getSummary)

router.post(
  '/log',
  authenticate, authorize('citizen'),
  logApplicationAction
);



export default router