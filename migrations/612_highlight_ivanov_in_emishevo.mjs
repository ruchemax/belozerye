export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "пашет наездом Иванов крестьянин";
  const after = before.replace("Иванов", '<strong class="person-name" data-astro-cid-zcak6nys>Иванов</strong>');
  if (html.split(before).length !== 2) throw new Error("Expected one Ivanov reference in the Emishevo record.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
