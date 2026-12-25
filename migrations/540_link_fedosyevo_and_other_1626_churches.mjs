export const up = (db) => {
  const bookId = "0005";
  const fragmentId = "0005-0335";
  const headingId = "0005-0201-place-003";
  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!document) throw new Error("The 1626/27 book document was not found.");

  const fedosyevo = /<div( class="village-record place-record no-newline-first"[^>]*>)(<h2 id="0005-0201-place-003"[\s\S]*?)<\/div><\/div>(?=\s*<div[^>]*><h3 id="0005-0201-place-004")/u;
  if (!fedosyevo.test(document.html)) throw new Error("The Fedosyevo source record was not found.");
  let html = document.html.replace(fedosyevo, `<section id="${fragmentId}"$1$2</div></section>`);

  const links = [
    ["019", "а в нем ", "церковь преподобнаго Феодосия обшему"],
    ["020", "А другая ", "церковь Стростотерпца Христова Георгия"],
    ["010", "а в селе на государеве земле ", "церковь Преображения Спасова"],
    ["013", "а в нем ", "церковь Успение Пречистые Богородицы"],
    ["018", "а в нем ", "церковь Николы Чудотворца", ", верх клецки"]
  ];
  for (const [churchId, prefix, label, continuation = ""] of links) {
    const original = prefix + label + continuation;
    const position = html.indexOf(original);
    if (position === -1 || position !== html.lastIndexOf(original)) {
      throw new Error(`The source text for church ${churchId} must occur exactly once.`);
    }
    const link = `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/${churchId}/">${label}</a></span>`;
    html = html.replace(original, prefix + link + continuation);
  }

  const preceding = db.prepare("SELECT position FROM fragments WHERE id = ? AND book_id = ?")
    .get("0005-0334", bookId);
  if (!preceding) throw new Error("The source fragment preceding Fedosyevo was not found.");
  const position = preceding.position + 1;
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC")
    .all(bookId, position);
  const moveFragment = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following) moveFragment.run(id);
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '432об.', ?, '{"church_source_only":true}')
  `).run(fragmentId, bookId, headingId, position);

  const addChurch = db.prepare("INSERT INTO churches (id, name) VALUES (?, ?)");
  const addSource = db.prepare("INSERT INTO church_sources (church_id, fragment_id) VALUES (?, ?)");
  addChurch.run("019", "Церковь Феодосия Общежительного и Афанасия Александрийского");
  addChurch.run("020", "Церковь Страстотерпца Георгия");
  addSource.run("019", fragmentId);
  addSource.run("020", fragmentId);

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
};
