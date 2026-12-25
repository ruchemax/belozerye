export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const passage = /(Степаниндка<\/strong>\.) (Да четыре кельи, а в них живут нищие, питаютца от церкви Божии\.)<\/p>\s*<p data-astro-cid-zcak6nys>(Пашни церковные земьли пять четвертей, в поле, а в дву потому ж\. Сена десять копен\.)<\/p>\s*<p class="village-intro" data-astro-cid-zcak6nys>(Да в селе ж крестьянских дворов\.)<\/p>/u;
  if (!passage.test(html)) throw new Error("The requested Fedosyevo paragraph was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, '$1</p>\n<p data-astro-cid-zcak6nys>$2 $3 $4</p>'), bookId);
}
