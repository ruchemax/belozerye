export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const fragment = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND source_heading_id = ?")
    .get(bookId, "0005-0202-place-025");
  if (!fragment) throw new Error("The Potrebinya source record was not found.");

  let updated = html;
  for (const id of [fragment.id, "0005-0203"]) {
    const opening = `<section id="${id}" class="record`;
    if (!updated.includes(opening)) throw new Error(`The source section ${id} was not found.`);
    updated = updated.replace(opening, `${opening} place-record`);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
