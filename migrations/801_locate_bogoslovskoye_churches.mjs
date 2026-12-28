export function up(db) {
  const placeId = "00499";
  const origin = db.prepare(`
    SELECT place_geometries.longitude, place_geometries.latitude
    FROM place_geometries JOIN places ON places.id = place_geometries.place_id
    WHERE places.id = ? AND places.name = 'Богословское'
  `).get(placeId);
  if (!origin) throw new Error("The Bogoslovskoye settlement coordinates were not found.");

  const offset = (100 / 6371008.8) * (180 / Math.PI);
  const findChurch = db.prepare("SELECT id FROM churches WHERE location_place_id = ? AND name = ?");
  const upsert = db.prepare(`
    INSERT INTO church_geometries (church_id, longitude, latitude, source)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (church_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude,
      source = excluded.source
  `);
  for (const [name, direction, latitude] of [
    ["Церковь Иоанна Богослова", "югу", origin.latitude - offset],
    ["Церковь Воздвижения Честного Креста", "северу", origin.latitude + offset]
  ]) {
    const church = findChurch.get(placeId, name);
    if (!church) throw new Error(`The church was not found at Bogoslovskoye: ${name}.`);
    upsert.run(church.id, origin.longitude, latitude, `Условная точка в 100 м к ${direction} от села Богословского.`);
  }
}
