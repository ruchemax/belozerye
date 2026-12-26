export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  const monasteryStart = '<p class="record-prose">В Белозерском уезде ез митрополич';
  const monasteryLink = '<a class="place-mention place-name" href="../../places/00417/" target="_top">Череповского монастыря</a>';
  const parishLink = '<a class="place-mention place-name" href="../../places/00419/" target="_top">Ильинского приходу</a>';
  if (!html || [monasteryStart, monasteryLink, parishLink].some((text) => html.split(text).length !== 2)) {
    throw new Error("Missing the monastery or parish references in the 1585 passage.");
  }

  const unitId = db.prepare("SELECT id FROM administrative_units WHERE kind = ? AND name = ?");
  const uezd = unitId.get("uezd", "Белозерский").id;
  const volost = unitId.get("volost", "Череповец").id;
  const addUnit = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (mention_id, context_key, administrative_unit_id)
    DO UPDATE SET display_label = excluded.display_label
  `);
  const setVolost = (mentionId) => addUnit.run(mentionId, volost, "volost", "Череповская волость");
  for (const { id } of db.prepare(`
    SELECT mentions.id
    FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE fragments.book_id = ?
      AND mentions.place_id IN ('00478', '00327', '00412', '00364')
      AND json_extract(fragments.raw_json, '$.source_context_paragraph_id')
        IN ('topromskoy-fish-weir-1585', 'sheksna-ferry-1585')
  `).all(bookId)) setVolost(id);

  const { first } = db.prepare("SELECT MIN(position) AS first FROM fragments WHERE book_id = ?").get(bookId);
  const { position: yamPosition } = db.prepare(`
    SELECT fragments.position FROM fragments JOIN mentions ON mentions.fragment_id = fragments.id
    WHERE fragments.book_id = ? AND mentions.place_id = '00327'
      AND json_extract(fragments.raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  `).get(bookId);
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC")
    .all(bookId, yamPosition);
  for (const { id } of following) shift.run(id);

  const reserveNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `);
  const addMention = ({ placeId, name, folio, position, paragraphId, link, code, label, reason }) => {
    const fragmentId = `${bookId}-${String(reserveNumber.get(bookId).last_number).padStart(4, "0")}`;
    const mentionId = `${fragmentId}-0001`;
    db.prepare(`
      INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(fragmentId, bookId, fragmentId, folio, position, JSON.stringify({
      inline_place_mention: true,
      source_context_paragraph_id: paragraphId,
      source_context_paragraph_only: true
    }));
    db.prepare(`
      INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(mentionId, placeId, fragmentId, name, reason ? "probable" : "exact", reason ?? null);
    addUnit.run(mentionId, uezd, "uezd", null);
    setVolost(mentionId);
    db.prepare("INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)")
      .run(mentionId, code, label);
    return link.replace("<a ", `<a id="${fragmentId}" `);
  };
  const monasteryParagraph = "cherepovets-monastery-1585";
  const monastery = addMention({
    placeId: "00417", name: "Череповского монастыря", folio: "1505об.", position: first - 1,
    paragraphId: monasteryParagraph, link: monasteryLink, code: "metropolitan", label: "Митрополичья"
  });
  const parish = addMention({
    placeId: "00419", name: "Ильинского приходу", folio: "1506об.", position: yamPosition + 1,
    paragraphId: "sheksna-ferry-1585", link: parishLink, code: null, label: "Не указана",
    reason: "Ильинский приход предположительно сопоставляется с селом Ильинским в Череповской волости, где в 1626/27 году упомянута церковь Ильи Пророка."
  });
  const updated = html.replace(monasteryStart, monasteryStart.replace("<p ", `<p id="${monasteryParagraph}" `))
    .replace(monasteryLink, monastery).replace(parishLink, parish);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
