export const up = (db) => {
  const placeId = "00384";
  const point = { longitude: 37.72540916666667, latitude: 59.22842638888889 };
  const updated = db.prepare(`
    UPDATE place_geometries
    SET longitude = ?, latitude = ?, location_note = NULL
    WHERE place_id = ?
  `).run(point.longitude, point.latitude, placeId);
  if (Number(updated.changes) === 0) {
    db.prepare(`
      INSERT INTO place_geometries (place_id, longitude, latitude)
      VALUES (?, ?, ?)
    `).run(placeId, point.longitude, point.latitude);
  }
};
