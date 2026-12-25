export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0329-0002";
  const reason = "Соответствие Жидихова и Жадилова установлено по сходству названий и по упоминанию крестьянина Мишки Данилова в обеих деревнях.";
  const before = 'title="Предположительное соответствие. В обеих записях назван Мишка Данилов в митрополичьей вотчине.">деревни Жидиховы</a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(before).length !== 2) throw new Error("Expected one match tooltip for the Zhidikhovy link.");

  db.prepare("UPDATE mentions SET match_reason = ? WHERE id = ? AND place_id = '00403'").run(reason, mentionId);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, `title="Предположительное соответствие. ${reason}">деревни Жидиховы</a>`), bookId);
}
