export function up(db) {
  const reason = "Соответствие деревень Жидиховой и Жадиловой установлено по сходству названий и по упоминанию крестьянина Мишки Данилова в обеих деревнях.";
  const oldReason = "Соответствие Жидихова и Жадилова установлено по сходству названий и по упоминанию крестьянина Мишки Данилова в обеих деревнях.";
  db.prepare("UPDATE mentions SET match_reason = ? WHERE id = '0005-0329-0002' AND place_id = '00403'")
    .run(reason);
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = '0005'")
    .run(`title="Предположительное соответствие. ${oldReason}"`, `title="${reason}"`);
}
