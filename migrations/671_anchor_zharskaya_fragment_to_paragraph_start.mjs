export function up(db) {
  const bookId = "0005";
  const fragmentId = "0005-0419";
  const paragraphId = "0005-0419-paragraph";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const paragraph = /<p class="summary-paragraph summary-section-start"([^>]*)>К манастырю ж по государевым/u;
  if ([...html.matchAll(new RegExp(paragraph.source, "gu"))].length !== 1) {
    throw new Error("Expected one paragraph containing the Жарская reference.");
  }
  if (html.includes(`id="${paragraphId}"`)) throw new Error("The full-paragraph anchor already exists.");
  const updatedHtml = html.replace(paragraph, `<p id="${paragraphId}" class="summary-paragraph summary-section-start"$1>К манастырю ж по государевым`);

  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = ?").get(fragmentId, bookId);
  if (!fragment) throw new Error("The Жарская source fragment was not found.");
  const settings = JSON.parse(fragment.raw_json ?? "{}");
  settings.source_context_paragraph_id = paragraphId;
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = ?")
    .run(JSON.stringify(settings), fragmentId, bookId);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
