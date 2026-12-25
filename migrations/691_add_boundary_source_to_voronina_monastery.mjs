export function up(db) {
  const fragmentId = "0005-0419";
  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = ?").get(fragmentId);
  const settings = JSON.parse(fragment.raw_json);
  settings.administrative_context_unknown_place_ids = ["00408", "00497"];
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ?")
    .run(JSON.stringify(settings), fragmentId);

  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES ('0005-0419-0003', '00483', ?, 'Пречистой Воронина монастыря', 'exact')
  `).run(fragmentId);
}
