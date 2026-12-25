export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const paragraphBreak = /(а людей в них десять человек\.)<\/p>\s*<p class="summary-paragraph"[^>]*>(Пашьни паханые, середьние земли, церковные десять четвертей)/u;
  if (!paragraphBreak.test(html)) throw new Error("The paragraph break in the Churovskaya volost summary was not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(paragraphBreak, "$1 $2"), bookId);
}
