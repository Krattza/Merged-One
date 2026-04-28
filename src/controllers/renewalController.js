import sql from "mssql";
import { getPool } from "../config/db2.js";

export async function createRenewal(req, res) {
  try {
    const { application_id, renewal_period } = req.body;

    if (!application_id || !renewal_period) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (renewal_period < 1 || renewal_period > 5) {
      return res.status(400).json({ error: "Invalid renewal period" });
    }

    const pool = await getPool();

    
    const result = await pool.request()
      .input("application_id", sql.Int, application_id)
      .query(`
        SELECT TOP 1 end_date 
        FROM factorySync.dbo.renewals 
        WHERE application_id = @application_id
        ORDER BY end_date DESC
      `);


   await pool.request()
  .input("application_id", sql.Int, application_id)
  .input("renewal_period", sql.Int, renewal_period)
  .query(`
    INSERT INTO factorySync.dbo.renewals (application_id, renewal_period, start_date, end_date)
    SELECT 
      @application_id,
      @renewal_period,

      -- start_date
      ISNULL(
        (SELECT TOP 1 end_date 
         FROM factorySync.dbo.renewals 
         WHERE application_id = @application_id 
         ORDER BY end_date DESC),
        GETDATE()
      ),

      -- end_date = start_date + renewal_period
      DATEADD(
        YEAR,
        @renewal_period,
        ISNULL(
          (SELECT TOP 1 end_date 
           FROM factorySync.dbo.renewals 
           WHERE application_id = @application_id 
           ORDER BY end_date DESC),
          GETDATE()
        )
      )
  `);

    res.json({
      success: true
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Renewal failed" });
  }
}

export async function logRenewalWorkflow(req, res) {

  console.log('Renewal Controller Hit')

  try {
    const pool = await getPool();
    const userId = req.user.id;

    console.log(userId)

    const { action, status='pending' } = req.body;

    console.log(action)
    console.log(status)

    if (!action || !status) {
      return res.status(400).json({ message: "Missing action or status" });
    }


    const appResult = await pool.request()
      .input("user_id", sql.VarChar(36), userId)
      .query(`
        SELECT application_id
        FROM factorySync.dbo.factory_applications
        WHERE user_id = @user_id
      `);

    const applicationId = appResult.recordset[0]?.application_id;

    if (!applicationId) {
      return res.status(404).json({ message: "Application not found" });
    }

    
    const existing = await pool.request()
      .input("application_id", sql.Int, applicationId)
      .query(`
        SELECT id FROM factorySync.dbo.renewal_workflow
        WHERE application_id = @application_id
      `);

    if (existing.recordset.length > 0) {
      
      await pool.request()
        .input("application_id", sql.Int, applicationId)
        .input("user_id", sql.VarChar(36), userId)
        .input("action", sql.VarChar(50), action)
        .input("status", sql.VarChar(20), status)
        .query(`
          UPDATE factorySync.dbo.renewal_workflow
          SET action = @action,
              status = @status,
              updated_at = GETDATE()
          WHERE application_id = @application_id
        `);
    } else {
      
      await pool.request()
        .input("application_id", sql.Int, applicationId)
        .input("user_id", sql.Int, userId)
        .input("action", sql.VarChar(50), action)
        .input("status", sql.VarChar(20), status)
        .query(`
          INSERT INTO factorySync.dbo.renewal_workflow (application_id, user_id, action, status)
          VALUES (@application_id, @user_id, @action, @status)
        `);
    }

    return res.status(200).json({
      success: true,
      message: "Workflow updated"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
}