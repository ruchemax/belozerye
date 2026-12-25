export function up(db) {
  const bookId = "0005";
  const before = "В записи о Ганиной назван пустой двор Демки Степанова. В Сандаловой упомянут двор Демки Степанова в той же митрополичьей вотчине.";
  const reason = "Название деревни Ковалова читается неуверенно. Вероятно, речь идёт о деревне Сандалове, в которой проживает Демка Степанов.";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(before).length !== 2) throw new Error("Expected one tooltip for the uncertain Kovalova reading.");

  const updated = db.prepare(`
    UPDATE mentions SET match_reason = ?
    WHERE place_id = '00404' AND source_name = 'Ковалове? [Сандалове]' AND match_reason = ?
  `).run(reason, before);
  if (updated.changes !== 1) throw new Error("Expected one mention with the uncertain Kovalova reading.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, reason), bookId);
}
