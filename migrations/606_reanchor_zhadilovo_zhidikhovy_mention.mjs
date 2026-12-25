export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0329-0002";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const context = db.prepare(`
    SELECT source_heading_id, folio, position FROM fragments WHERE id = '0005-0396' AND book_id = ?
  `).get(bookId);
  const record = /<section id="0005-0396"[^>]*>[\s\S]*?<\/section>/u.exec(html)?.[0];
  const link = /<a\b[^>]*href="\.\.\/\.\.\/places\/00403\/"[^>]*>Жидиховы<\/a>/u;
  if (!context || !record || !link.test(record)) throw new Error("The Zhidikhovy reference in the Anisimova record was not found.");

  const { last_number: number } = db.prepare(`
    UPDATE key_sequences SET last_number = MAX(last_number, (
      SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) FROM fragments WHERE book_id = ?
    )) + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `).get(bookId, bookId);
  const fragmentId = `${bookId}-${String(number).padStart(4, "0")}`;

  const following = db.prepare(`
    SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC
  `).all(bookId, context.position);
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following) shift.run(id);
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(fragmentId, bookId, fragmentId, context.folio, context.position + 1, JSON.stringify({
    inline_place_mention: true,
    source_context_heading_id: context.source_heading_id
  }));
  const update = db.prepare(`
    UPDATE mentions SET fragment_id = ?, match_reason = ?
    WHERE id = ? AND place_id = '00403' AND source_name = 'Жидиховы' AND match_reliability = 'probable'
  `).run(fragmentId, "В записях о Жадилове и пустоши Анисимовой назван Мишка Данилов в митрополичьей вотчине.", mentionId);
  if (update.changes !== 1) throw new Error("The existing Zhadilovo mention was not found.");

  const updatedRecord = record.replace(link, match => match.replace("<a ", `<a id="${fragmentId}" `));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(record, updatedRecord), bookId);
}
