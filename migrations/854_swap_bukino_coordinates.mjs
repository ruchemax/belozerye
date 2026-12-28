export function up(db) {
  const locations = db.prepare(`
    SELECT place_id, longitude, latitude
    FROM place_geometries JOIN places ON places.id = place_geometries.place_id
    WHERE place_id IN ('00379', '00380') AND places.name = 'Букино'
    ORDER BY place_id
  `).all();
  if (locations.length !== 2) throw new Error("Expected coordinates for both Bukino places.");
  const [first, second] = locations;
  const update = db.prepare("UPDATE place_geometries SET longitude = ?, latitude = ? WHERE place_id = ?");
  update.run(second.longitude, second.latitude, first.place_id);
  update.run(first.longitude, first.latitude, second.place_id);
}
