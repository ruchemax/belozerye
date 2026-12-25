export function up(db) {
  const paragraphId = "0005-0419-paragraph";
  const note = {
    text: "Упомянутое здесь межевание Белозерского и Пошехонского уездов проводилось в июле 1541 г. Дата относится к старой уездной меже.",
    source_label: "А. Л. Грязнов, «Сотная на пошехонскую вотчину Корнилиево-Комельского монастыря 1543/44 г.», с. 26, примеч. 6",
    source_url: "https://www.rostmuseum.ru/upload/iblock/fce/fce0c590295f6e58e59e8e7c870ce5bf.pdf#page=2"
  };
  const result = db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(raw_json, '$.editorial_note', json(?))
    WHERE book_id = '0005'
      AND json_extract(raw_json, '$.source_context_paragraph_id') = ?
  `).run(JSON.stringify(note), paragraphId);
  if (result.changes !== 2) throw new Error("Expected two fragments sharing the boundary paragraph.");
}
