export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const lead = /(<section id="0005-0047"[^>]*><span class=")text-\[#9a3412\]("[^>]*>Да за ним же <\/span>)/u;
  if (!lead.test(html)) throw new Error("The lead before the Vasileva heading was not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(lead, "$1plain-heading-text$2"), bookId);
}
