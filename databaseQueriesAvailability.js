const { getConnection } = require('./database');

async function getAvailability(bandId) {
  const conn = await getConnection();
  const [rows] = await conn.query(
    'SELECT available_date FROM band_availability WHERE band_id = ?',
    [bandId]
  );
  console.log('DB Raw rows from getAvailability:', rows); // Debug 1
  // Return just an array of date strings
  const dateStrings = rows.map(r => {
    const d = new Date(r.available_date);
    // Use UTC methods to get YYYY-MM-DD without timezone shift
    const year = d.getUTCFullYear();
    const month = (d.getUTCMonth() + 1).toString().padStart(2, '0'); // Month is 0-indexed
    const day = d.getUTCDate().toString().padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    console.log(`Debug 2: original_date=${r.available_date}, parsed_d=${d}, year=${year}, month=${month}, day=${day}, formattedDate=${formattedDate}`); // Debug 2
    return formattedDate;
  });
  console.log('DB Final dateStrings from getAvailability:', dateStrings); // Debug 3
  return dateStrings;
}

async function addSingleAvailability(bandId, date) {
  const conn = await getConnection();
  // INSERT IGNORE will not insert if the (band_id, available_date) pair already exists, preventing errors.
  const [result] = await conn.query(
    'INSERT IGNORE INTO band_availability (band_id, available_date) VALUES (?, ?)',
    [bandId, date]
  );
  return result;
}

async function removeSingleAvailability(bandId, date) {
  const conn = await getConnection();
  const [result] = await conn.query(
    'DELETE FROM band_availability WHERE band_id = ? AND available_date = ?',
    [bandId, date]
  );
  return result;
}

module.exports = {
  getAvailability,
  addSingleAvailability,
  removeSingleAvailability,
};
