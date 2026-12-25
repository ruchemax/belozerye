export function up(db) {
  const bookId = "0005";
  const villageId = "0005-0201-place-003";
  const recordId = "0005-0201-record-230";
  const scope = "data-astro-cid-zcak6nys";
  const ownerHeading = `<h2 id="${villageId}" class="record-owner-heading place-heading" ${scope}><span class="source-record-number" ${scope}>№ 230</span> `;
  const villageTitle = `<span id="0005-0335-title" class="place-title" ${scope}>Село Федосьево</span><span class="heading-comma" ${scope}>,</span>`;
  const contentsEntry = (id, level, title) =>
    `<div class="contents-entry contents-level-${level}" data-contents-entry data-contents-level="${level}" data-contents-key="${id}" ${scope}><a href="#${id}" class="contents-link" ${scope}>${title}</a></div>`;

  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  let html = document.html;
  for (const [original, replacement] of [
    [
      `${ownerHeading}${villageTitle}</h2>`,
      `<h2 id="${recordId}" class="record-owner-heading" ${scope}>№ 230</h2>\n<h3 id="${villageId}" class="place-heading" ${scope}>${villageTitle}</h3>`
    ],
    [
      contentsEntry(villageId, 2, "Село Федосьево"),
      `${contentsEntry(recordId, 2, "№ 230")}\n${contentsEntry(villageId, 3, "Село Федосьево")}`
    ]
  ]) {
    if (html.split(original).length !== 2) throw new Error("Expected one Fedosyevo heading or contents entry.");
    html = html.replace(original, replacement);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
