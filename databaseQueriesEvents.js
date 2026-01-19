const { getConnection } = require('./database');

async function isBandBooked(bandId, eventDateTime) {
  const conn = await getConnection();
  
  // Check public events
  const [publicEvents] = await conn.query(
    'SELECT 1 FROM public_events WHERE band_id = ? AND DATE(event_datetime) = DATE(?)',
    [bandId, eventDateTime]
  );

  if (publicEvents.length > 0) {
    return true;
  }

  // Check private events
  const [privateEvents] = await conn.query(
    'SELECT 1 FROM private_events WHERE band_id = ? AND DATE(event_datetime) = DATE(?)',
    [bandId, eventDateTime]
  );

  return privateEvents.length > 0;
}

async function getEventsForBand(bandId) {
    const conn = await getConnection();
    
    const [publicEvents] = await conn.query('SELECT *, "public" as event_privacy FROM public_events WHERE band_id = ?', [bandId]);
    const [privateEvents] = await conn.query('SELECT *, "private" as event_privacy FROM private_events WHERE band_id = ?', [bandId]);

    return [...publicEvents, ...privateEvents];
}

module.exports = {
    isBandBooked,
    getEventsForBand,
};
