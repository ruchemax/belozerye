export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const phrase = "Пашни перелогом и лесом поросло, середнне земли, одиннатцать чети в поле";
  const occurrences = html.split(phrase).length - 1;
  if (occurrences !== 1) {
    throw new Error(`Expected one Voronina monastery land description, found ${occurrences}.`);
  }

  const updated = html.replace(phrase, `</p>${String.fromCharCode(10)}<p class="record-prose">${phrase}`);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
