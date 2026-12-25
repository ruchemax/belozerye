export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0329-0004";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const { fragment_id: fragmentId } = db.prepare("SELECT fragment_id FROM mentions WHERE id = ?").get(mentionId);
  const opening = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/00405/" target="_top">`;
  const before = `деревни ${opening}Плоские</a>`;
  const sourceName = "деревни Плоские";
  if (html.split(before).length !== 2) throw new Error("Expected one inline reference to Ploskoe.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, `${opening}${sourceName}</a>`), bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?").run(sourceName, mentionId);
}
