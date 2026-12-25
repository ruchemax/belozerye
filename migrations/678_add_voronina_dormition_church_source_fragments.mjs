export function up(db) {
  const churchId = "024";
  const fragmentIds = ["0005-0332", "0005-0419"];
  const insert = db.prepare("INSERT OR IGNORE INTO church_sources (church_id, fragment_id) VALUES (?, ?)");
  for (const fragmentId of fragmentIds) {
    const linkedReference = db.prepare("SELECT 1 FROM book_documents WHERE book_id = '0005' AND html LIKE ?")
      .get(`%churches/${churchId}/%`);
    if (!linkedReference) throw new Error("The Dormition church links in book 0005 were not found.");
    const fragment = db.prepare("SELECT 1 FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
    if (!fragment) throw new Error(`Missing source fragment ${fragmentId}.`);
    insert.run(churchId, fragmentId);
  }
}
