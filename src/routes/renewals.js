import express from "express";
import { authenticate } from "../middlewares/authentication.js";
import { authorize } from "../middlewares/authorize.js";
import { createRenewal, logRenewalWorkflow } from "../controllers/renewalController.js";

const router = express.Router();

console.log('Renewal Routes Hit')

router.post(
  "/create",
  authenticate,
  authorize("citizen"),
  createRenewal
);

router.post(
  "/log",
  authenticate,
  authorize("citizen"),
  logRenewalWorkflow
);


export default router;