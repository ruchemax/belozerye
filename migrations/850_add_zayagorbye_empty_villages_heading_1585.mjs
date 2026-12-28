export function up(db) {
  const bookId = "0003";
  const headingId = "zayagorbye-empty-villages";
  const title = "Тое ж волости деревни и починки пустые";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const beforeFirstVillage = '<div class="contents-entry contents-level-3" data-contents-entry="" data-contents-key="0003-0072-heading"';
  const entry = `<div class="contents-entry contents-level-2" data-contents-entry="" data-contents-key="${headingId}" data-contents-level="2" data-contents-end="0003-0079-heading"><a class="contents-link" href="#${headingId}">${title}</a></div>`;
  const paragraph = `<p class="record-prose">${title}.</p>`;
  const summary = '<p class="record-prose">И всего в Заягорбской волости';
  if ([beforeFirstVillage, paragraph, summary].some((part) => html.split(part).length !== 2)) {
    throw new Error("Could not locate the empty-village heading or its section boundaries.");
  }
  const updated = html
    .replace(beforeFirstVillage, entry + beforeFirstVillage)
    .replace(paragraph, `<h2 class="primary-section-heading" id="${headingId}">${title}.</h2>`)
    .replace(summary, summary.replace("<p ", `<p data-collapse-boundary-for="${headingId}" `));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
