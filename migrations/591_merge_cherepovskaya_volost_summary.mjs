export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const summary = /<p class="summary-separator summary-paragraph"[^>]*>И всего в Череповской волости погост[\s\S]*?<p class="summary-paragraph"[^>]*>А по государеву указу платит з живущего с Череповские волости[^<]*<\/p>/u;
  const paragraphBreak = /<\/p>\s*<p class="summary-paragraph"[^>]*>/gu;
  const passage = summary.exec(html)?.[0];
  if (!passage || [...passage.matchAll(paragraphBreak)].length !== 2) {
    throw new Error("Expected three paragraphs in the Cherepovskaya volost summary.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, passage.replace(paragraphBreak, " ")), bookId);
}
