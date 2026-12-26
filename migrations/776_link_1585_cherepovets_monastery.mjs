export function up(db) {
  const bookId = "0003";
  const placeId = "00417";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  const opening = /(<h1 id="sheksna-fisheries-1585"[^>]*>[\s\S]*?<\/section>)/u;
  const section = html?.match(opening)?.[1];
  if (!section || !db.prepare("SELECT 1 FROM places WHERE id = ?").get(placeId)) {
    throw new Error("Could not locate the opening section or the Voskresensky Monastery card.");
  }
  const references = /(?:Воскресенским под )?Череповским монастырем|Череповского монастыря/gu;
  if ([...section.matchAll(references)].length !== 3) throw new Error("Expected three monastery references.");
  const linked = section.replace(references, (name) =>
    `<a class="place-mention place-name" href="../../places/${placeId}/" target="_top">${name}</a>`);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(section, linked), bookId);
}
