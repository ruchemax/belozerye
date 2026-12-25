export function up(db) {
  const placeId = "00483";
  const geometry = db.prepare(`
    SELECT longitude, latitude, location_note
    FROM place_geometries WHERE place_id = ?
  `).get(placeId);
  if (!geometry) throw new Error("Coordinates for Voronina Monastery were not found.");

  const churches = db.prepare(`
    SELECT id, name FROM churches
    WHERE location_place_id = ? AND name IN ('Храм Богоявления', 'Церковь Успения Богородицы')
    ORDER BY id
  `).all(placeId);
  if (churches.length !== 2) throw new Error(`Expected two churches at Voronina Monastery, found ${churches.length}.`);

  const upsert = db.prepare(`
    INSERT INTO church_geometries (church_id, longitude, latitude, source)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (church_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude,
      source = excluded.source
  `);
  const source = `Координаты монастыря Воронина пустыня. ${geometry.location_note ?? ""}`.trim();
  for (const church of churches) upsert.run(church.id, geometry.longitude, geometry.latitude, source);
}
