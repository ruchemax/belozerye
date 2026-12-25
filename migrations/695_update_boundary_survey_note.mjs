export function up(db) {
  const text = "Упомянутое здесь межевание Белозерского и Пошехонского уездов проводилось Андреем Карауловым и Никитой Переславцовым в 1541 г. Источник:";
  const label = "Акты, относящиеся до гражданской расправы Древней России. Т. I. Киев, 1860. № 63. С. 115–116";
  const result = db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(raw_json, '$.editorial_note.text', ?, '$.editorial_note.source_label', ?)
    WHERE book_id = '0005'
      AND id IN ('0005-0332', '0005-0419')
      AND json_type(raw_json, '$.editorial_note') = 'object'
  `).run(text, label);
  if (result.changes !== 2) throw new Error("Expected two boundary fragment notes.");
}
