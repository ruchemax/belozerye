export function up(db) {
  const placeId = "00483";
  const place = db.prepare("SELECT name FROM places WHERE id = ?").get(placeId);
  if (!place || place.name !== "Воронина пустыня") {
    throw new Error(`Unexpected place card name for ${placeId}: ${place?.name ?? "missing"}.`);
  }

  db.prepare("UPDATE places SET name = ?, name_origin = 'editorial' WHERE id = ?")
    .run("Монастырь Воронина пустыня", placeId);
}
