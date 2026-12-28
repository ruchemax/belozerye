const bookId = "0003";
const churches = [
  {
    name: "Церковь Иоанна Богослова",
    label: "церковь Иванна Богослова древяна вверх"
  },
  {
    name: "Церковь Воздвижения Честного Креста",
    label: "теплая церковь Воздвижение чеснаго креста древяна клетцки"
  }
];

export function up(db) {
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const opening = '<p class="record-prose"><span class="place-mention">Село Богословское</span>.';
  const reference = churches.map(({ label }) => label).join(" да ");
  const paragraph = html.match(/<p class="record-prose"><span class="place-mention">Село Богословское<\/span>\.[\s\S]*?<\/p>/gu);
  if (paragraph?.length !== 1 || paragraph[0].split(reference).length !== 2) {
    throw new Error("Expected one Bogoslovskoye parish record naming both churches.");
  }

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number)
    VALUES (?, ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const { position: previousPosition } = db.prepare("SELECT position FROM fragments WHERE id = '0003-0054' AND book_id = ?").get(bookId);
  const position = previousPosition + 1;
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following.all(bookId, position)) shift.run(id);

  const fragmentNumber = reserveNumber.get("fragments", bookId).last_number;
  if (fragmentNumber > 9999) throw new Error("Book fragment identifiers are exhausted.");
  const fragmentId = `${bookId}-${String(fragmentNumber).padStart(4, "0")}`;
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '1506об.', ?, '{"church_source_only":true}')
  `).run(fragmentId, bookId, fragmentId, position);

  const addChurch = db.prepare("INSERT INTO churches (id, name) VALUES (?, ?)");
  const addSource = db.prepare("INSERT INTO church_sources (church_id, fragment_id) VALUES (?, ?)");
  const links = churches.map(({ name, label }) => {
    const number = reserveNumber.get("churches", "").last_number;
    if (number > 999) throw new Error("Church identifiers are exhausted.");
    const id = String(number).padStart(3, "0");
    addChurch.run(id, name);
    addSource.run(id, fragmentId);
    return `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/${id}/">${label}</a></span>`;
  });
  const updated = paragraph[0].replace(opening, opening.replace("<p ", `<p id="${fragmentId}" `))
    .replace(reference, links.join(" да "));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(paragraph[0], updated), bookId);
}
