export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const descriptions = [
    ["церковь Иванна Богослова", "древяна вверх"],
    ["теплая церковь Воздвижение чеснаго креста", "древяна клетцки"]
  ];
  let updated = html;
  for (const [label, description] of descriptions) {
    const original = `>${label} ${description}</a></span>`;
    if (updated.split(original).length !== 2) throw new Error(`Expected one church link for ${label}.`);
    updated = updated.replace(original, `>${label}</a></span> ${description}`);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
