export function up(db) {
  const mentionId = "0005-0419-0001";
  const category = db.prepare(`
    SELECT position, code, label FROM mention_land_categories
    WHERE mention_id = ? AND position = 0
  `).get(mentionId);
  if (!category || category.code !== null || category.label !== "Не указана") {
    throw new Error("The expected unspecified land category for Жарская was not found.");
  }
  db.prepare(`
    UPDATE mention_land_categories
    SET code = 'palace', label = 'Дворцовая'
    WHERE mention_id = ? AND position = ?
  `).run(mentionId, category.position);
}
