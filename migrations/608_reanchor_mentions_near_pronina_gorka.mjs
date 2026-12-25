export function up(db) {
  const bookId = "0005";
  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const references = [
    ["0005-0329-0003", "0005-0329", "00404", "деревню Сандолову", "0005-0398"],
    ["0005-0329-0004", "0005-0329", "00405", "Плоские", "0005-0400"],
    ["0005-0330-0003", "0005-0330", "00406", "Пронины Горки", "0005-0405"]
  ];
  const findContext = db.prepare(`
    SELECT source_heading_id, folio, position FROM fragments WHERE id = ? AND book_id = ?
  `);
  const nextFragment = db.prepare(`
    UPDATE key_sequences SET last_number = MAX(last_number, (
      SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) FROM fragments WHERE book_id = ?
    )) + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `);
  const following = db.prepare(`
    SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC
  `);
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  const insertFragment = db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const updateMention = db.prepare(`
    UPDATE mentions SET fragment_id = ?
    WHERE id = ? AND fragment_id = ? AND place_id = ? AND source_name = ?
  `);

  let html = document.html;
  for (const [mentionId, oldFragmentId, placeId, sourceName, contextId] of references) {
    const context = findContext.get(contextId, bookId);
    const record = new RegExp(`<section id="${contextId}"[^>]*>[\\s\\S]*?<\\/section>`, "u").exec(html)?.[0];
    const link = `<a class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a>`;
    if (!context || !record || record.split(link).length !== 2) throw new Error(`Expected one reference to ${sourceName} in ${contextId}.`);

    const { last_number: number } = nextFragment.get(bookId, bookId);
    const fragmentId = `${bookId}-${String(number).padStart(4, "0")}`;
    for (const { id } of following.all(bookId, context.position)) shift.run(id);
    insertFragment.run(fragmentId, bookId, fragmentId, context.folio, context.position + 1, JSON.stringify({
      inline_place_mention: true,
      source_context_heading_id: context.source_heading_id
    }));
    const result = updateMention.run(fragmentId, mentionId, oldFragmentId, placeId, sourceName);
    if (result.changes !== 1) throw new Error(`Expected one existing mention ${mentionId}.`);
    html = html.replace(record, record.replace(link, link.replace("<a ", `<a id="${fragmentId}" `)));
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
