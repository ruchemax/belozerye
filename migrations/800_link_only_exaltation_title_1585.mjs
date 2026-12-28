export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const label = "Воздвижение чеснаго креста";
  const original = `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/029/">теплая церковь ${label}</a></span> древяна клетцки`;
  if (html.split(original).length !== 2) throw new Error("Expected one Exaltation church reference.");
  const updated = `<span class="church-description">теплая церковь</span> <span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/029/">${label}</a></span> древяна клетцки`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html.replace(original, updated), bookId);
}
