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
    console.log('MySQL connection established.');
  }
  return connection;
}


// New function to retrieve all bands
async function getAllBands() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM bands');
    return rows;
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function getBandByCredentials(username, password) {
  try {
    const conn = await getConnection();

    const selectQuery = `
      SELECT * FROM bands
      WHERE username = ? AND password = ?
    `;

    const [rows] = await conn.execute(selectQuery, [username, password]);

    return rows; // returns an array of matching bands (likely 0 or 1)
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}


async function getBandById(bandId) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.execute('SELECT * FROM bands WHERE band_id = ?', [bandId]);
    return rows[0]; // returns a single band object or undefined
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function updateBand(bandId, updatedData) {
  try {
    const conn = await getConnection();
    const fields = Object.keys(updatedData).map(field => `${field} = ?`).join(', ');
    const values = Object.values(updatedData);
    values.push(bandId);

    const query = `UPDATE bands SET ${fields} WHERE band_id = ?`;
    const [result] = await conn.execute(query, values);
    
    return result;
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function deleteBand(username) {
  try {
    const conn = await getConnection();

    const deleteQuery = `
      DELETE FROM bands
      WHERE username = ?
    `;

    const [result] = await conn.execute(deleteQuery, [username]);

    if (result.affectedRows === 0) {
      return 'No band found with that username.';
    }

    return 'User deleted successfully.';
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function getBandByName(bandName) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.execute('SELECT * FROM bands WHERE band_name = ?', [bandName]);
    return rows[0]; // returns a single band object or undefined
  } catch (err) {
    throw new Error('DB error: ' + err.message);
  }
}

async function getBandPublicProfile(bandName) {
    try {
        const conn = await getConnection();
        const [rows] = await conn.execute(
            'SELECT band_name, music_genres, band_description, members_number, foundedYear, band_city, webpage, photo FROM bands WHERE band_name = ?',
            [bandName]
        );
        return rows[0];
    } catch (err) {
        throw new Error('DB error: ' + err.message);
    }
}


module.exports = {getAllBands, getBandByCredentials, updateBand, deleteBand, getBandByName, getBandById, getBandPublicProfile};