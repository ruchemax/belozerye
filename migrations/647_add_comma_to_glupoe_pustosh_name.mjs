export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0411-0001";
  const oldName = "Пустош Над...е? а Глупое тож";
  const newName = "Пустош Над...е?, а Глупое тож";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const occurrences = html.split(oldName).length - 1;
  const oldHeadingTail = "</span> а Глупое тож</span><span class=\"heading-comma\"";
  if (occurrences !== 1 || html.split(oldHeadingTail).length !== 2) {
    throw new Error("Expected the contents entry and source heading for this name.");
  }
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND source_name = ?")
    .get(mentionId, oldName)) {
    throw new Error("The Glupoe wasteland mention was not found.");
  }

  const updatedHtml = html
    .replace(oldName, newName)
    .replace(oldHeadingTail, "</span>, а Глупое тож</span><span class=\"heading-comma\"");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?").run(newName, mentionId);
}
