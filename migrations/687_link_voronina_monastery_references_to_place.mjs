export function up(db) {
  const bookId = "0005";
  const references = [
    [
      '<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/024/">Пречистой Воронина монастыря</a></span>',
      '<a class="place-mention place-name" href="../../places/00483/" target="_top">Пречистой Воронина монастыря</a>'
    ],
    [
      '<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/024/">Пречистой Богородицы Воронина монастыря</a></span>',
      '<a class="place-mention place-name" href="../../places/00483/" target="_top">Пречистой Богородицы Воронина монастыря</a>'
    ],
    [
      '<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/024/">Пречистые Воронина монастыря</a></span>',
      '<a class="place-mention place-name" href="../../places/00483/" target="_top">Пречистые Воронина монастыря</a>'
    ]
  ];
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row) throw new Error("The 1626/27 book document was not found.");
  let html = row.html;
  for (const [oldReference, newReference] of references) {
    if (html.split(oldReference).length !== 2) throw new Error(`Expected one monastery reference: ${oldReference}`);
    html = html.replace(oldReference, newReference);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);

  const deletedSources = db.prepare("DELETE FROM church_sources WHERE church_id = '024' AND fragment_id IN ('0005-0332', '0005-0419')").run();
  if (deletedSources.changes !== 2) throw new Error("Expected two non-church source links for the Voronina monastery references.");
}
