export function up(db) {
  const bookId = "0005";
  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!document) throw new Error("The 1626/27 book document was not found.");

  let html = document.html;
  for (const id of ["0005-0201-place-009", "0005-0201-place-055"]) {
    const heading = new RegExp(`<h2 id="${id}" class="record-owner-heading place-heading"([^>]*>[\\s\\S]*?)</h2>`, "u");
    const contents = new RegExp(`<div class="contents-entry contents-level-2" data-contents-entry data-contents-level="2" data-contents-key="${id}"`, "u");
    if (!heading.test(html) || !contents.test(html)) {
      throw new Error(`The level-two heading or contents entry ${id} was not found.`);
    }
    html = html.replace(heading, `<h3 id="${id}" class="place-heading"$1</h3>`)
      .replace(contents, `<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="${id}"`);
  }

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
