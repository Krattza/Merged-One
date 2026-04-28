import { getPool } from "../config/db2.js"

import sql from 'mssql'


import bcrypt from 'bcrypt'
import { sendOTP } from "../config/nodemailer.js"

export const sendOtpService = async (email) => {
    console.log('Inside OTP Service')

    const pool = await getPool()

    // Get user
    console.log(email)

    // Fetching user data
    const userQuery = await pool.request().input('email', sql.NVarChar, email).query(
        `SELECT id FROM factorySync.dbo.users WHERE email=@email`
    )

    // console.log('After Fetching user data')
    // console.log('USer Query', userQuery)

    // console.log('User Query recordset',  userQuery.recordset[0] )
    // console.log('User Query recordsets',  userQuery.recordsets[0] )

    const user = userQuery.recordset[0];
    
    console.log(user)
    if(!user) {
        throw {
            message: 'User not found',
            statusCode: 404
        }
    }
    console.log('Found user')
    const userId = user.id

    // Generate OTp
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    console.log('Otp: ', otp)

    // Send Email
     const result  = await sendOTP(email, otp);

     console.log('Otp result', result)

     if(!result) {
        throw {
            statusCode: 401,
            message: 'OTP not sent'
        }
     }

  // 4. Hash OTP
  const otp_hash = await bcrypt.hash(otp, 10);

  // 5. Store (overwrite old OTP)
  await pool.request()
    .input("user_id", sql.Int, userId)
    .input("otp_hash", sql.NVarChar(255), otp_hash)
    .query(`
      DELETE FROM factorysync.dbo.email_verifications WHERE user_id = @user_id;

      INSERT INTO factorysync.dbo.email_verifications (
        user_id, otp_hash, expires_at
      )
      VALUES (
        @user_id,
        @otp_hash,
        DATEADD(MINUTE, 15, SYSUTCDATETIME())
      )
    `);

    

  return true;
}