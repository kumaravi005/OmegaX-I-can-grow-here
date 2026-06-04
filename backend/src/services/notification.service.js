const { query } = require("../db/pool");

async function sendNotification(userId, type, data) {
  const result = await query(
    `INSERT INTO notifications (user_id, type, title, message, action_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, type, data.title, data.message, data.action_url]
  );

  return result.rows[0];
}

module.exports = { sendNotification };
