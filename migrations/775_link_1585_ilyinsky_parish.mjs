export function up(db) {
  const bookId = "0003";
  const placeId = "00419";
  const original = "Череповские ж Ильинского приходу за";
  const updated = `Череповские ж <a class="place-mention place-name" href="../../places/${placeId}/" target="_top">Ильинского приходу</a> за`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(original).length !== 2 || !db.prepare("SELECT 1 FROM places WHERE id = ?").get(placeId)) {
    throw new Error("Could not locate the Ilyinsky parish passage or its place card.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(original, updated), bookId);
}
