export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const source = /<section class="record inline-place-source">(<p[^>]*>Пашьни паханые середние земли девятнатцать четвертей[^<]*<\/p>)\s*(<p class="village-intro"[^>]*><a id="0005-0324"[\s\S]*?<\/p>)<\/section>\s*([\s\S]*?до речки до Нелазы на полверсты, а поперег на версту и долши\.<\/p>)(?=\s*<\/div><\/section>\s*<section id="0005-0368")/u;
  const match = source.exec(html);
  if (!match) throw new Error("The boundary between Ladygina and Lopukhino was not found.");
  const [whole, ladygina, introduction, lopukhino] = match;
  const replacement = `${ladygina}\n</div></section>\n<section class="village-record place-record" data-astro-cid-zcak6nys><div class="village-lines" data-astro-cid-zcak6nys>\n${introduction}\n${lopukhino}`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(whole, replacement), bookId);
}
