export function up(db) {
  const placeId = "00419";
  const fragmentId = "0005-0342";
  const location = db.prepare(`
    SELECT longitude, latitude FROM place_geometries WHERE place_id = ?
  `).get(placeId);
  if (!location) throw new Error("The Ilyinskoye coordinates were not found.");
  let { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = '0005'").get();
  const nextId = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number)
    VALUES ('churches', '', (SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 FROM churches))
    ON CONFLICT (entity, parent_id) DO UPDATE
      SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `);
  const addChurch = db.prepare("INSERT INTO churches (id, name, location_place_id) VALUES (?, ?, ?)");
  const addSource = db.prepare("INSERT INTO church_sources (church_id, fragment_id) VALUES (?, ?)");
  const addGeometry = db.prepare(`
    INSERT INTO church_geometries (church_id, longitude, latitude, source) VALUES (?, ?, ?, ?)
  `);
  const offset = (100 / 6371008.8) * (180 / Math.PI);
  for (const [name, phrase, latitude, direction] of [
    ["Церковь Архангела Михаила", "церковь Архангела Михаила вверх клетцки", location.latitude + offset, "северу"],
    ["Церковь Ильи Пророка", "церковь была Ильи Пророка", location.latitude - offset, "югу"]
  ]) {
    if (html.split(phrase).length !== 2) throw new Error(`Expected one Ilyinskoye church reference: ${phrase}`);
    const churchId = String(nextId.get().last_number).padStart(3, "0");
    addChurch.run(churchId, name, placeId);
    addSource.run(churchId, fragmentId);
    addGeometry.run(churchId, location.longitude, latitude, `Условная точка в 100 м к ${direction} от села Ильинского.`);
    const link = `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/${churchId}/">${phrase}</a></span>`;
    html = html.replace(phrase, link);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = '0005'").run(html);
}
