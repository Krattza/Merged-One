import { getPool } from "../config/db2.js";
import sql from 'mssql'

export async function updateAmendmentStatus(req, res) {
  try {
    

    const pool = await getPool();
    const userId = req.user.id;

    const { action, status = "pending" } = req.body;

    
    const appResult = await pool.request()
      .input("user_id", sql.VarChar(36), userId)
      .query(`
        SELECT application_id
        FROM factorySync.dbo.factory_applications
        WHERE user_id = @user_id
      `);

    const application = appResult.recordset[0];

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    const applicationId = application.application_id;

    await pool.request()
      .input("application_id", sql.Int, applicationId)
      .input("user_id", sql.VarChar(36), userId)
      .input("action", sql.NVarChar(50), action)
      .input("status", sql.NVarChar(50), status)
      .query(`
        IF EXISTS (
          SELECT 1 FROM factorySync.dbo.amendment_status WHERE application_id = @application_id
        )
        BEGIN
          UPDATE factorySync.dbo.amendment_status
          SET action = @action, status = @status
          WHERE application_id = @application_id
        END
        ELSE
        BEGIN
          INSERT INTO factorySync.dbo.amendment_status (application_id, user_id, action, status)
          VALUES (@application_id, @user_id, @action, @status)
        END
      `);

    return res.status(200).json({
      success: true,
      message: "Status updated"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
}

export async function logAmendmentChanges(req, res) {
  try {
  
    const pool = await getPool();
    const userId = req.user.id;

    const { changes } = req.body;
  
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

    for (const change of changes) {
      await pool.request()
        .input("application_id", sql.Int, applicationId)
        .input("field_name", sql.NVarChar(100), change.field)
        .input("old_value", sql.NVarChar(sql.MAX), change.old_value)
        .input("new_value", sql.NVarChar(sql.MAX), change.new_value)
        .query(`
          INSERT INTO factorySync.dbo.amendment_changes
          (application_id, field_name, old_value, new_value)
          VALUES
          (@application_id, @field_name, @old_value, @new_value)
        `);
    }

    return res.status(200).json({
      success: true,
      message: "Changes logged"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
}

export async function saveAmendmentVersion(req, res) {
  try {
    const pool = await getPool();
    const userId = req.user.id;
    const formData = req.body;

    // 1. Get application_id
    const appResult = await pool.request()
      .input('user_id', sql.VarChar(36), userId)
      .query(`
        SELECT application_id 
        FROM factorySync.dbo.factory_applications 
        WHERE user_id = @user_id
      `);

    const applicationId = appResult.recordset[0]?.application_id;

    // 2. Get latest version
    const versionResult = await pool.request()
      .input('application_id', sql.Int, applicationId)
      .query(`
        SELECT TOP 1 version_number
        FROM factorySync.dbo.amendment_versions
        WHERE application_id = @application_id
        ORDER BY version_number DESC
      `);

    let nextVersion = 1.0;

    if (versionResult.recordset.length > 0) {
      const latest = versionResult.recordset[0].version_number;
      nextVersion = parseFloat(latest) + 0.1;
      nextVersion = parseFloat(nextVersion.toFixed(1));
    }

    // 3. Insert snapshot
    await pool.request()
      .input('application_id', sql.Int, applicationId)
      .input('version_number', sql.Decimal(4,1), nextVersion)
      .input('data', sql.NVarChar(sql.MAX), JSON.stringify(formData))
      .query(`
        INSERT INTO factorySync.dbo.amendment_versions
        (application_id, version_number, data)
        VALUES
        (@application_id, @version_number, @data)
      `);

    res.status(200).json({
      success: true,
      version: nextVersion
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
}