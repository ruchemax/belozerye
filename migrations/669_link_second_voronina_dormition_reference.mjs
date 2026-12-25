export function up(db) {
  const bookId = "0005";
  const phrase = "Пречистой Богородицы Воронина монастыря";
  const link = '<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/024/">Пречистой Богородицы Воронина монастыря</a></span>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(phrase).length !== 2) throw new Error("Expected one reference to Пречистой Богородицы Воронина монастыря.");
  if (!db.prepare("SELECT 1 FROM churches WHERE id = ? AND name = ?").get("024", "Церковь Успения Богородицы")) {
    throw new Error("The Dormition church card was not found.");
  }

  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(phrase, link, bookId);
}
