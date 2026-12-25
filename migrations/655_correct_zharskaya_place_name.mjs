export function up(db) {
  const placeId = "00497";
  const nameId = "00497-0001";
  const mentionId = "0005-0419-0001";
  const place = db.prepare("SELECT name FROM places WHERE id = ?").get(placeId);
  const name = db.prepare("SELECT name FROM place_names WHERE id = ? AND place_id = ?").get(nameId, placeId);
  if (!place || place.name !== "Южарская" || !name || name.name !== "Южарская") {
    throw new Error("The expected Южарская name was not found on place card 00497.");
  }
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ?").get(mentionId, placeId)) {
    throw new Error("The Жарская source mention is not attached to place card 00497.");
  }

  db.prepare("UPDATE places SET name = 'Жарская', name_origin = 'observed' WHERE id = ?").run(placeId);
  db.prepare("UPDATE place_names SET name = 'Жарская' WHERE id = ? AND place_id = ?").run(nameId, placeId);
}
