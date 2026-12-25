export function up(db) {
  const bookId = "0005";
  const replacements = [
    [
      '<a class="place-mention place-name" href="../../places/00408/" target="_top"><strong>починку Середнему, Ротлино [Рослино] тож</strong></a>',
      '<a class="place-mention place-name" href="../../places/00408/" target="_top">починку Середнему, Ротлино [Рослино] тож</a>'
    ],
    [
      '<a id="0005-0332" class="place-mention place-name" href="../../places/00409/" target="_top"><strong>починку к Подсосенному</strong></a>',
      '<a id="0005-0332" class="place-mention place-name" href="../../places/00409/" target="_top">починку к Подсосенному</a>'
    ]
  ];
  let { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  for (const [oldText, newText] of replacements) {
    if (html.split(oldText).length !== 2) throw new Error("Expected one emphasized full settlement link to update.");
    html = html.replace(oldText, newText);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
