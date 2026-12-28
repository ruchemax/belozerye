export function up(db) {
  const locations = [
    ["00379", "0005-0298", 37 + 47 / 60 + 6.189 / 3600, 59 + 13 / 60 + 36.846 / 3600],
    ["00380", "0005-0299", 37 + 47 / 60 + 36.274 / 3600, 59 + 13 / 60 + 23.992 / 3600]
  ];
  const findPlace = db.prepare(`
    SELECT 1 FROM places JOIN mentions ON mentions.place_id = places.id
    WHERE places.id = ? AND places.name = 'Букино' AND mentions.fragment_id = ?
  `);
  const save = db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `);
  for (const [placeId, fragmentId, longitude, latitude] of locations) {
    if (!findPlace.get(placeId, fragmentId)) throw new Error(`The Bukino card was not found: ${placeId}.`);
    save.run(placeId, longitude, latitude);
  }
}
