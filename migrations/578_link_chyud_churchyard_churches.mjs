export function up(db) {
  const bookId = "0005";
  const placeId = "00461";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const fragment = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND source_heading_id = ?")
    .get(bookId, "0005-0201-place-055");
  if (!fragment) throw new Error("The Chyud churchyard source fragment was not found.");

  const churches = [
    ["021", "Церковь Рождества Пресвятой Богородицы", "церковь Рожество Пречистые Богородицы"],
    ["022", "Церковь Параскевы Пятницы", "церковь с трапезою Поросковьеи"]
  ];
  const addChurch = db.prepare("INSERT INTO churches (id, name, location_place_id) VALUES (?, ?, ?)");
  const addSource = db.prepare("INSERT INTO church_sources (church_id, fragment_id) VALUES (?, ?)");
  let updated = html;
  for (const [id, name, label] of churches) {
    if (updated.split(label).length !== 2) throw new Error(`Expected one source mention for church ${id}.`);
    const link = `<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/${id}/">${label}</a></span>`;
    updated = updated.replace(label, link);
    addChurch.run(id, name, placeId);
    addSource.run(id, fragment.id);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
