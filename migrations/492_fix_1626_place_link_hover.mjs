export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const straySelector = /^\.place-title-link\[data-astro-cid-zcak6nys\]:hover,\r?\n(?=\.document-body \.record > \.place-record\.no-newline-first > \.record-owner-heading:not\(\.place-heading\) \{)/mu;
  const updatedHtml = html.replace(straySelector, "");
  if (updatedHtml === html) throw new Error("The misplaced book link selector was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
