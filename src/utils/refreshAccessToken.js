import sql from "mssql";
import { getPool } from "../config/db2.js";
import { generateAccessToken, verifyRefreshToken } from "./jwt.js";


export const refreshAccessToken = async (req, res) => {
  try {
    
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      console.log("Came to no refrshTOken");
      return res.status(401).json({
        success: false,
        message: "No refresh token",
      });
    }
   
    const decoded = verifyRefreshToken(refreshToken);

    // generate new access token
  
    // From the id take out user role

    const pool = await getPool();

    const result = await pool
      .request()
      .input("id", sql.Int, decoded.id)
      .query("SELECT email, role FROM factorySync.dbo.users WHERE id=@id");


    const role = result.recordset[0].role;
    const email = result.recordset[0].email;

    const newAccessToken = generateAccessToken({
      id: decoded.id,
      email: email,
      role: role,
    });


    res.cookie("access_token", newAccessToken, {
      httpOnly: true,
      sameSite: "Lax",
      secure: false,
      maxAge: 15 * 60 * 1000,
    });
 

    return res.json({
      success: true,
      message: "Token refreshed",
    });

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid refresh token",
    });
  }
};
