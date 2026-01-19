const { getConnection } = require('./database');

async function getBandsByCity() {
  const conn = await getConnection();
  const query = 'SELECT band_city, COUNT(*) as count FROM bands GROUP BY band_city';
  const [rows] = await conn.query(query);
  return rows;
}

async function getEventCounts() {
  const conn = await getConnection();
  const [publicRows] = await conn.query('SELECT COUNT(*) as count FROM public_events');
  const [privateRows] = await conn.query('SELECT COUNT(*) as count FROM private_events');
  return {
    public_events: publicRows[0].count,
    private_events: privateRows[0].count,
  };
}

async function getUserBandCounts() {
  const conn = await getConnection();
  const [userRows] = await conn.query('SELECT COUNT(*) as count FROM users');
  const [bandRows] = await conn.query('SELECT COUNT(*) as count FROM bands');
  return {
    users: userRows[0].count,
    bands: bandRows[0].count,
  };
}

async function getTotalRevenue() {
    const conn = await getConnection();
    // The site earns 15% of the price of 'done' private events
    const query = "SELECT SUM(price) as total FROM private_events WHERE status = 'done'";
    const [rows] = await conn.query(query);
    const total = rows[0].total || 0;
    const revenue = total * 0.15;
    return { revenue };
}

module.exports = {
  getBandsByCity,
  getEventCounts,
  getUserBandCounts,
  getTotalRevenue,
};
