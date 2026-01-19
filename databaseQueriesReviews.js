const mysql = require('mysql2/promise');

let connection;

async function getConnection() {
  if (!connection) {
    connection = await mysql.createConnection({
      host: "localhost",
      port: 3306,
      user: "root",
      password: "",
      database: "HY359_2025",
    });
    console.log('MySQL connection established for reviews.');
  }
  return connection;
}

async function getReviews(bandName, ratingFrom, ratingTo) {
  try {
    const conn = await getConnection();
    
    let sql = "SELECT * FROM reviews WHERE status = 'published'";
    const params = [];

    if (bandName && bandName.toLowerCase() !== 'all') {
      sql += " AND band_name = ?";
      params.push(bandName);
    }

    if (ratingFrom && ratingTo) {
      sql += " AND rating BETWEEN ? AND ?";
      params.push(ratingFrom, ratingTo);
    }

    const [rows] = await conn.execute(sql, params);
    return rows;
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function getReviewById(reviewId) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.execute('SELECT * FROM reviews WHERE review_id = ?', [reviewId]);
    return rows[0];
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function changeReviewStatus(reviewId, status) {
  try {
    const conn = await getConnection();
    const [result] = await conn.execute('UPDATE reviews SET status = ? WHERE review_id = ?', [status, reviewId]);
    return result.affectedRows;
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function deleteReviewById(reviewId) {
    try {
        const conn = await getConnection();
        const [result] = await conn.execute('DELETE FROM reviews WHERE review_id = ?', [reviewId]);
        return result.affectedRows;
    } catch (err) {
        throw new Error('DB error: ' + err.message);
    }
}

async function getPendingReviews() {
    try {
      const conn = await getConnection();
      const [rows] = await conn.query("SELECT * FROM reviews WHERE status = 'pending'");
      return rows;
    } catch (err) {
      throw new Error('DB error: ' + err.message);
    }
}

module.exports = { getReviews, getReviewById, changeReviewStatus, deleteReviewById, getPendingReviews };
