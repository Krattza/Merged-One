import crypto from "crypto";
import db from "../config/db.js";
import { getPool } from "../config/db2.js";
import sql from 'mssql'

export function generateSessionToken() {
  return crypto.randomBytes(48).toString("hex");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId, req) {

  const token = generateSessionToken();
  const hashedToken = hashToken(token);


  // Capturing Ip
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket.remoteAddress;


    // Capturing device Info
  const deviceInfo = req.headers["user-agent"];

  // Validate above items through zod

 const pool = await getPool();

await pool.request()
  .input('user_id', sql.Int, userId)
  .input('session_token', sql.NVarChar(255), hashedToken)
  .input('device_info', sql.NVarChar(500), deviceInfo)
  .input('ip_address', sql.VarChar(45), ip)
  .input('expires_at', sql.DateTime2, expiresAt)
  .query(`
    INSERT INTO factorysync.dbo.sessions (
      user_id,
      session_token,
      device_info,
      ip_address,
      expires_at
    )
    VALUES (
      @user_id,
      @session_token,
      @device_info,
      @ip_address,
      @expires_at
    )
  `);

  // console.log(result)

    return { token, expiresAt };

}

  // // Send raw token to client
  // res.cookie("session_token", token, {
  //   httpOnly: true,
  //   secure: true,
  // });
  // jwt.sign({}, 'aadarsh')
  // res.cookies('session-token')

