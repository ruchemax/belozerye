export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const start = html.indexOf('<h1 id="zayagorbye-1585"');
  const end = html.indexOf('<div class="primary-heading-prose-flow"><h1', start);
  if (start < 0 || end < 0) throw new Error("Could not locate the Zayagorbye transcription.");
  const source = html.slice(start, end);
  const paragraph = /(<p\b[^>]*\bclass="record-prose"[^>]*>)([\s\S]*?)(<\/p>)/gu;
  const scope = 'data-astro-cid-zcak6nys=""';
  const isCourtyard = (line) => /^(?:<span class="page-mark">[^<]+<\/span> )?(?:Во дворе |Двор |Да 2 двора )/u.test(line);
  let villageRecords = 0;
  let linkedParishRecords = 0;
  const formatted = source.replace(paragraph, (original, opening, body) => {
    if (!body.includes("Во дворе ")) return original;
    const lines = body.split("<br>\n");
    if (lines.length < 2) throw new Error("Expected separate courtyard lines.");
    if (/\bid="/u.test(opening)) {
      // The parish paragraph is also the source anchor on both church cards.
      linkedParishRecords++;
      const [lead, ...rest] = lines;
      return opening + lead + rest.map((line) => `\n<span class="record-prose-line">${line}</span>`).join("") + "</p>";
    }

    villageRecords++;
    return lines.map((line, index) => {
      const className = isCourtyard(line) ? "courtyard" : index === 0 ? "village-intro" : "record-prose";
      return `<p class="${className}" ${scope}>${line}</p>`;
    }).join("\n");
  });
  if (villageRecords !== 13 || linkedParishRecords !== 1) {
    throw new Error("Expected courtyard records for thirteen villages and one parish.");
  }
  const plain = (value) => value.replace(/<[^>]+>|\s+/gu, "");
  if (plain(source) !== plain(formatted)) throw new Error("Courtyard formatting changed the transcription.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.slice(0, start) + formatted + html.slice(end), bookId);
}
