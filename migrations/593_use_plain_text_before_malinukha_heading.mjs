export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const lead = /(<section id="0005-0045"[^>]*><span class=")text-\[#9a3412\]("[^>]*>Да за ними ж <\/span>)/u;
  if (!lead.test(html)) throw new Error("The lead before the Malinukha heading was not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(lead, "$1plain-heading-text$2"), bookId);
}
