export function up(db) {
  const fragmentId = "0005-0333";
  const row = db.prepare("SELECT raw_json FROM fragments WHERE id = ?").get(fragmentId);
  if (!row) throw new Error("Missing inline Shugo mention fragment " + fragmentId);
  const settings = JSON.parse(row.raw_json);
  settings.source_context_heading_id = "0005-0202-place-025";
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ?")
    .run(JSON.stringify(settings), fragmentId);
}
