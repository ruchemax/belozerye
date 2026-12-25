export function up(db) {
  const bookId = "0005";
  const churchyard = db.prepare(`
    SELECT source_heading_id, position FROM fragments WHERE id = '0005-0384' AND book_id = ?
  `).get(bookId);
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const passage = /<section\b[^>]*\bid="0005-0384"[^>]*>[\s\S]*?<\/section>/u.exec(html)?.[0];
  if (!churchyard || !passage) throw new Error("The Chyud churchyard record was not found.");

  const wastelands = [["00482", "Подрушневою"], ["00481", "Подребинною"]];
  const following = db.prepare(`
    SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC
  `).all(bookId, churchyard.position);
  const shift = db.prepare("UPDATE fragments SET position = position + ? WHERE id = ?");
  for (const { id } of following) shift.run(wastelands.length, id);

  const nextFragment = db.prepare(`
    UPDATE key_sequences
    SET last_number = MAX(last_number, (
      SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) FROM fragments WHERE book_id = ?
    )) + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `);
  const insertFragment = db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '443', ?, ?)
  `);
  const insertMention = db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, ?, 'exact')
  `);
  const options = JSON.stringify({
    inline_place_mention: true,
    source_context_heading_id: churchyard.source_heading_id
  });

  let updatedPassage = passage;
  for (const [index, [placeId, sourceName]] of wastelands.entries()) {
    const link = `<a class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a>`;
    if (passage.split(link).length !== 2) throw new Error(`Expected one Chyud reference to ${sourceName}.`);
    const { last_number: number } = nextFragment.get(bookId, bookId);
    const fragmentId = `${bookId}-${String(number).padStart(4, "0")}`;
    insertFragment.run(fragmentId, bookId, fragmentId, churchyard.position + index + 1, options);
    insertMention.run(`${fragmentId}-0001`, placeId, fragmentId, sourceName);
    updatedPassage = updatedPassage.replace(link, link.replace("<a ", `<a id="${fragmentId}" `));
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, updatedPassage), bookId);
}
