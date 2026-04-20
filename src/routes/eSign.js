import express from 'express'
import { sendESignOTP, verifyESignOTP } from '../controllers/esignController.js'
import { authenticate } from '../middlewares/authentication.js'
import { authorize } from '../middlewares/authorize.js'

const router = express.Router()

router.post('/send-otp', sendESignOTP)
router.post('/verify-otp', verifyESignOTP)


export default router