export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const href = "../../churches/019/";
  const beginning = "церковь преподобнаго Феодосия обшему";
  const folio = '<span class="page-mark" data-astro-cid-zcak6nys>(л. 432об.)</span>';
  const ending = "житию начальника, да Офонасия Александрейскаго Чудотворца";
  const highlight = (text) => `<span class="church-name-highlight">${text}</span>`;
  const before = `${highlight(`<a class="church-fragment-link" href="${href}">${beginning}</a>`)} ${folio} ${ending}`;
  const after = `<a class="church-fragment-link continuous-church-link" href="${href}">${highlight(beginning)} ${folio} ${highlight(ending)}</a>`;

  if (!html.includes(before)) throw new Error("The abbreviated Fedosyevo church link was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
