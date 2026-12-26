export function up(db) {
  const bookId = "0006";
  const heading = "За Никифором Федоровым сыном Боковым в Чюровской волости";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (!html) throw new Error("Book 0006 was not found.");
  if (!html.includes(heading)) throw new Error("The Nikifor Bokov heading was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replaceAll(heading, `[${heading}]`), bookId);
}
