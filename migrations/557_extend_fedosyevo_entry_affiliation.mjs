export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const start = html.indexOf('id="0005-0201-place-003"');
  const end = html.indexOf('id="0005-0201-place-056"', start + 1);
  if (start < 0 || end < 0) throw new Error("The boundaries of the Fedosyevo entry were not found.");

  const unit = db.prepare(`
    SELECT selo.id FROM administrative_units selo
    JOIN administrative_units volost ON volost.id = selo.parent_id
    WHERE selo.kind = 'selo' AND selo.name = ? AND volost.kind = 'volost' AND volost.name = ?
  `).get("Федосьево", "Череповец");
  if (!unit) throw new Error("The Fedosyevo administrative unit was not found.");

  const places = db.prepare(`
    SELECT m.id AS mention_id, f.id AS fragment_id, f.source_heading_id
    FROM mentions m JOIN fragments f ON f.id = m.fragment_id
    WHERE f.book_id = ? AND m.place_id <> '00412'
  `).all(bookId).filter(({ source_heading_id }) => {
    const position = html.indexOf(`id="${source_heading_id}"`, start + 1);
    return position >= 0 && position <= end;
  });
  if (places.length !== 54) throw new Error(`Expected 54 settlement records in entry 230, found ${places.length}.`);

  const linkMention = db.prepare(`
    INSERT OR IGNORE INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    VALUES (?, ?, 'selo', 'село Федосьево (по записи № 230)')
  `);
  const linkFragment = db.prepare(`
    INSERT OR IGNORE INTO fragment_administrative_units (fragment_id, administrative_unit_id, context_key)
    VALUES (?, ?, 'selo')
  `);
  for (const { mention_id, fragment_id } of places) {
    linkMention.run(mention_id, unit.id);
    linkFragment.run(fragment_id, unit.id);
  }
}
