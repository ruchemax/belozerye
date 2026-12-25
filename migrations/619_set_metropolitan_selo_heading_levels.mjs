export function up(db) {
  const bookId = "0005";
  let { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);

  for (const id of ["0005-0202-place-001", "0005-0320-heading"]) {
    const heading = new RegExp(`<h2 id="${id}" class="record-owner-heading place-heading"([^>]*>[\\s\\S]*?)</h2>`, "u");
    const contents = `class="contents-entry contents-level-2" data-contents-entry data-contents-level="2" data-contents-key="${id}"`;
    if (!heading.test(html) || !html.includes(contents)) throw new Error(`Missing level-two heading or contents entry ${id}.`);

    html = html.replace(heading, `<h3 id="${id}" class="place-heading"$1</h3>`)
      .replace(contents, contents.replace("contents-level-2", "contents-level-3").replace('data-contents-level="2"', 'data-contents-level="3"'));
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
