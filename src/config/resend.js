import dotenv from 'dotenv'
dotenv.config()

import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendOTP(email, otp) {
    try {
       const response =  await resend.emails.send(
            {
                // from to subject html (content)
                from: 'onboarding@resend.dev',
                to: email,
                subject: 'Verify Your OTP',
                html: `Your OTP Code is ${otp}`
            }
        )

        return response
     } catch(e) {
        console.log('Resend Error'. e)
        throw e;
     }
}

export default resend