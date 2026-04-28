import sql from "mssql";
import { getPool } from "../config/db2.js";
import { generateAccessToken, verifyRefreshToken } from "./jwt.js";


export const refreshAccessToken = async (req, res) => {
  try {
  
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      console.log("Came to refrshTOken");
      return res.status(401).json({
        success: false,
        message: "No refresh token",
      });
    }


    const decoded = verifyRefreshToken(refreshToken);



    console.log(decoded)

    // generate new access token
  
    // From the id take out user role

    const pool = await getPool();

    const result = await pool
      .request()
      .input("id", sql.Int, decoded.id)
      .query("SELECT first_name, last_name, email, role FROM factorySync.dbo.users WHERE id=@id");


    
   
    const first_name = result.recordset[0].first_name;
    const last_name = result.recordset[0].last_name; 
    const role = result.recordset[0].role;
    const email = result.recordset[0].email;

    const newAccessToken = generateAccessToken({
      id: decoded.id,
      first_name: first_name,
      last_name: last_name,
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
