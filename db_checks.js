const { getConnection } = require('./database');

async function checkUsernameExists(username) {
  const conn = await getConnection();
  const query = 'SELECT EXISTS (SELECT 1 FROM users WHERE username = ?) OR EXISTS (SELECT 1 FROM bands WHERE username = ?) AS "exists"';
  const [rows] = await conn.query(query, [username, username]);
  return rows[0].exists === 1;
}

async function checkEmailExists(email) {
  const conn = await getConnection();
  const query = 'SELECT EXISTS (SELECT 1 FROM users WHERE email = ?) OR EXISTS (SELECT 1 FROM bands WHERE email = ?) AS "exists"';
  const [rows] = await conn.query(query, [email, email]);
  return rows[0].exists === 1;
}

async function checkBandNameExists(bandName) {
  const conn = await getConnection();
  const query = 'SELECT EXISTS (SELECT 1 FROM bands WHERE band_name = ?) AS "exists"';
  const [rows] = await conn.query(query, [bandName]);
  return rows[0].exists === 1;
}

async function checkTelephoneExists(telephone) {
  const conn = await getConnection();
  const query = 'SELECT EXISTS (SELECT 1 FROM users WHERE telephone = ?) OR EXISTS (SELECT 1 FROM bands WHERE telephone = ?) AS "exists"';
  const [rows] = await conn.query(query, [telephone, telephone]);
  return rows[0].exists === 1;
}

module.exports = {
  checkUsernameExists,
  checkEmailExists,
  checkBandNameExists,
  checkTelephoneExists
};
