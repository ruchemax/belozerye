export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const folio = '<span class="page-mark" data-astro-cid-zcak6nys>(л. 440)</span>';
  const anchor = '<a id="0005-0324" class="place-mention place-name" href="../../places/00401/" target="_top">';
  const before = `три десятины. Деревня ${folio} ${anchor}Лопухино</a>`;
  const after = `три десятины.</p>\n<p class="village-intro" data-astro-cid-zcak6nys>${anchor}Деревня ${folio} Лопухино</a>`;
  if (html.split(before).length !== 2) throw new Error("Expected one Lopukhino source entry on folio 440.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
