export function up(db) {
  const placeId = "00497";
  const geometry = db.prepare("SELECT longitude, latitude FROM place_geometries WHERE place_id = ?").get(placeId);
  if (!geometry || Math.abs(geometry.longitude - 38.07582277777778) > 1e-10
    || Math.abs(geometry.latitude - 59.00993222222222) > 1e-10) {
    throw new Error("The expected Жарская coordinates were not found.");
  }
  db.prepare("UPDATE place_geometries SET location_note = NULL WHERE place_id = ?").run(placeId);
}
