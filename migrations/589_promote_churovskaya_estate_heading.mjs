export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const domainHeading = /<h1 id="patriarchal-domain"[^>]*>Патриаршая вотчина<\/h1>/u;
  const domainEntry = /<div\b[^>]*\bdata-contents-key="patriarchal-domain"[^>]*>[\s\S]*?<\/div>/u;
  const estateHeading = /<h2 id="patriarchal-estate"([^>]*>[\s\S]*?)<\/h2>/u;
  const estateEntry = /class="contents-entry contents-level-2" data-contents-entry data-contents-level="2" data-contents-key="patriarchal-estate"/u;
  if ([domainHeading, domainEntry, estateHeading, estateEntry].some(pattern => !pattern.test(html))) {
    throw new Error("The Churovskaya estate headings or contents entries were not found.");
  }

  const updatedHtml = html.replace(domainHeading, "")
    .replace(domainEntry, "")
    .replace(estateHeading, '<h1 id="patriarchal-estate" class="primary-section-heading heading-with-prose"$1</h1>')
    .replace(estateEntry, 'class="contents-entry contents-level-1" data-contents-entry data-contents-level="1" data-contents-key="patriarchal-estate"');
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
