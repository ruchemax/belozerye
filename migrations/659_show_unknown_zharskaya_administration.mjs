export function up(db) {
  const fragmentId = "0005-0419";
  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
  if (!fragment) throw new Error("The Жарская source fragment was not found.");
  const settings = JSON.parse(fragment.raw_json ?? "{}");
  if (settings.administrative_context_partial !== true) {
    throw new Error("The Жарская fragment is not marked as having incomplete administrative context.");
  }
  settings.administrative_context_unknown = true;
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = '0005'")
    .run(JSON.stringify(settings), fragmentId);
}
