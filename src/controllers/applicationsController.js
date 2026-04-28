import { getPool } from '../config/db2.js'
import sql from 'mssql'

export async function logApplicationAction(req, res) {
  try {
    const pool = await getPool();
    const userId = req.user.id;
    const { action, status = 'Pending' } = req.body;

    console.log(status)

    const appResult = await pool.request()
      .input('user_id', sql.VarChar(36), userId)
      .query(`
        SELECT application_id 
        FROM factorySync.dbo.factory_applications 
        WHERE user_id = @user_id
      `);

    const application = appResult.recordset[0];

    if (!application) {
      return res.status(404).json({
        message: "Application not found for this user"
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
      SELECT 1 
      FROM factorySync.dbo.application_logs 
      WHERE application_id = @application_id
    )
    BEGIN
      UPDATE factorySync.dbo.application_logs
      SET action = @action, status = @status
      WHERE application_id = @application_id
    END
    ELSE
    BEGIN
      INSERT INTO factorySync.dbo.application_logs
      (application_id, user_id, action, status)
      VALUES
      (@application_id, @user_id, @action, @status)
    END
  `);

    return res.status(200).json({
      success: true,
      message: "Action logged successfully"
    });

  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Server error"
    });
  }
}

export async function getSummary(req, res) {
    try {

        const userId = req.user.id
        const pool = await getPool();

        const result = await pool.request().input('user_id', sql.Int, userId).query('SELECT * FROM factorySync.dbo.application_logs WHERE user_id=@user_id')

        const userData = result.recordsets[0][0]

        const application_id = userData.application_id

        

        const user_id = userData.user_id

        const action = userData.action

        const status = userData.status

         return res.status(200).json({application_id:application_id, user: userId, action: action, status: status,  message: 'At get Summary'})

    } catch(e) {
        console.log(e)
        return res.status(401).send('Internal Server Error')
    }
   
} 

// await pool.request()
    //   .input('application_id', sql.Int, applicationId)
    //   .input('user_id', sql.VarChar(36), userId)
    //   .input('action', sql.NVarChar(50), action)
    //   .input('status', sql.NVarChar(50), 'pending')
    //   .query(`
    //     INSERT INTO factorySync.dbo.application_logs (
    //       application_id,
    //       user_id,
    //       action,
    //       status
    //     )
    //     VALUES (
    //       @application_id,
    //       @user_id,
    //       @action,
    //       @status
    //     )
    //   `);