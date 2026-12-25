export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const heading = /(Пустош Над\.\.\.е\?)(\s*)(<span class="page-mark"[^>]*>\(л\. 661об\.\)<\/span>), а Глупое тож/u;
  const matches = [...html.matchAll(new RegExp(heading.source, "gu"))];
  if (matches.length !== 1) {
    throw new Error("Expected one Glupoe wasteland title with its folio marker.");
  }
  const updated = html.replace(heading, "$1, $3 а Глупое тож");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
