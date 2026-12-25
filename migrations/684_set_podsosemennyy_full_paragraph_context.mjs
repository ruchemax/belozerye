export function up(db) {
  const fragmentId = "0005-0332";
  const paragraphId = "0005-0419-paragraph";
  const row = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
  if (!row) throw new Error("The Podsosemennyy fragment was not found.");
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = '0005'").get();
  if (!html.includes(`id=\"${paragraphId}\"`) || !html.includes('id="0005-0332"')) {
    throw new Error("The complete source paragraph or Podsosemennyy mention anchor was not found.");
  }
  const settings = JSON.parse(row.raw_json ?? "{}");
  settings.source_context_paragraph_id = paragraphId;
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = '0005'")
    .run(JSON.stringify(settings), fragmentId);
}
