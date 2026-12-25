export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const transition = /<\/p>\s*<\/div><\/section>\s*<section id="0005-0403"[^>]*><h3 id="0005-0202-place-023"[^>]*><span class="page-mark"([^>]*>\(л\. 464об\.\)<\/span>)\s*<span id="0005-0403-title"[^>]*>Под погостом Шогубоцкое<\/span><span class="heading-comma"[^>]*>,<\/span><\/h3><div[^>]*>\s*<p class="village-intro"[^>]*>а в ней крестьян\.<\/p>/u;
  const contentsEntry = /<div\b[^>]*\bdata-contents-key="0005-0202-place-023"[^>]*>[\s\S]*?<\/div>\s*/u;
  if (!transition.test(html) || !contentsEntry.test(html)) throw new Error("The Shugobotskoe courtyard heading or contents entry was not found.");

  const updatedHtml = html.replace(transition, ' <span id="0005-0403" class="page-mark"$1 <span id="0005-0202-place-023">Под погостом Шогубоцкое,</span> а в ней крестьян.</p>')
    .replace(contentsEntry, "");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
  db.prepare(`
    UPDATE fragments SET raw_json = json_set(raw_json, '$.plain_source_lead', json('true')), link_target_id = NULL
    WHERE id = '0005-0403' AND book_id = ?
  `).run(bookId);
}
