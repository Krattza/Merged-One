import express from "express";
import { authenticate } from "../middlewares/authentication.js";
import { authorize } from "../middlewares/authorize.js";
import { logAmendmentChanges, updateAmendmentStatus, saveAmendmentVersion } from "../controllers/ammendController.js";


const router = express.Router();

router.post("/status", authenticate, authorize('citizen'), updateAmendmentStatus);
router.post("/changes", authenticate, authorize('citizen'), logAmendmentChanges);
router.post("/version", authenticate, authorize('citizen'), saveAmendmentVersion);

export default router;