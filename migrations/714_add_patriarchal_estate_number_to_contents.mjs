export function up(db) {
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = '0005'").get();
  const heading = /(<h1 id="0005-0201-heading"[^>]*>[\s\S]*?в Череповской волости)<\/h1>/u;
  const entry = /(<a href="#0005-0201-heading" class="contents-link"[^>]*>)(Вотчина)/u;
  if (!heading.test(html) || !entry.test(html)) throw new Error("The patriarchal estate heading or contents entry was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = '0005'")
    .run(html.replace(heading, "$1.</h1>").replace(entry, "$1№ <del>195</del> 229 $2"));
}
