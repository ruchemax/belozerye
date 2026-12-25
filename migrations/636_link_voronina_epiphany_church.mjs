export function up(db) {
  const bookId = "0005";
  const placeId = "00483";
  const fragmentId = "0005-0203";
  const label = "храм Богоявление Господа Бога и Спаса нашего Иисуса Христа";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(label).length !== 2) throw new Error("Expected one reference to the Epiphany church at Voronina Monastery.");

  const { last_number: number } = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number)
    VALUES ('churches', '', (SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 FROM churches))
    ON CONFLICT (entity, parent_id) DO UPDATE
      SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `).get();
  const churchId = String(number).padStart(3, "0");
  db.prepare("INSERT INTO churches (id, name, location_place_id) VALUES (?, ?, ?)")
    .run(churchId, "Храм Богоявления", placeId);
  db.prepare("INSERT INTO church_sources (church_id, fragment_id) VALUES (?, ?)").run(churchId, fragmentId);

  const link = `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/${churchId}/">${label}</a></span>`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html.replace(label, link), bookId);
}
