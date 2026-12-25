export const up = (db) => {
  const placeId = "00411";
  const newName = "Монастырская слоботка";
  const result = db.prepare("UPDATE places SET name = ? WHERE id = ?").run(newName, placeId);
  if (Number(result.changes) !== 1) throw new Error("Place 00411 was not found.");
  db.prepare("UPDATE place_names SET name = ? WHERE place_id = ? AND id = ?")
    .run(newName, placeId, `${placeId}-0001`);
};
