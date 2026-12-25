export function planAnchors(db) {
  const books = new Map(db.prepare("SELECT book_id, html FROM book_documents").all()
    .map(({ book_id, html }) => [book_id, { html, anchors: new Map(), tags: new Map(
      Array.from(html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\sid="([^"]+)"[^>]*>/giu),
        (match) => [match[2], match[1].toLowerCase()])
    ) }]));
  const fragments = db.prepare(`
    SELECT fragments.id, book_id, source_heading_id, link_target_id, aliases.legacy_id
    FROM fragments
    LEFT JOIN key_aliases AS aliases ON aliases.entity = 'fragments' AND aliases.numeric_id = fragments.id
    ORDER BY fragments.id
  `).all();

  for (const fragment of fragments) {
    const { id, book_id, legacy_id } = fragment;
    if (legacy_id) books.get(book_id).anchors.set(legacy_id, id);
  }
  for (const fragment of fragments) {
    const { id, book_id, source_heading_id, link_target_id } = fragment;
    const { anchors, tags } = books.get(book_id);
    if (!tags.has(source_heading_id)) throw new Error(`Missing source heading for ${id}`);
    if (!anchors.has(source_heading_id)) {
      anchors.set(source_heading_id, tags.get(source_heading_id) === "section" ? id : `${id}-heading`);
    }
    if (link_target_id && !anchors.has(link_target_id)) anchors.set(link_target_id, `${id}-title`);
  }
  return { books, fragments };
}

export function rewriteAnchors(html, bookId, books) {
  const { anchors } = books.get(bookId);
  const replaceId = (id) => anchors.get(id) ?? id;
  return html
    .replace(/(\b(?:id|aria-controls|aria-labelledby|aria-describedby|data-contents-key|data-contents-end|data-section-end)=")([^"]+)"/gu,
      (_, opening, value) => `${opening}${value.replace(/\S+/gu, replaceId)}"`)
    .replace(/(\bhref=")([^"]*?)#([^"]+)"/gu, (link, opening, url, anchor) => {
      const targetBookId = /(?:^|\/)books\/(\d{4})\/(?:index\.html)?(?:\?.*)?$/u.exec(url)?.[1];
      const target = url ? books.get(targetBookId)?.anchors.get(anchor) : anchors.get(anchor);
      return target ? `${opening}${url}#${target}"` : link;
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, (style) => style.replace(/#([\w-]+)/gu, (selector, id) => {
      const target = anchors.get(id);
      return target ? `#\\30 ${target.slice(1)}` : selector;
    }))
    .replace(/\bgetElementById\((["'])([^"']+)\1\)/gu,
      (_, quote, id) => `getElementById(${quote}${replaceId(id)}${quote})`);
}

export function up(db) {
  const { books, fragments } = planAnchors(db);
  const writeDocument = db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?");
  for (const [id, { html }] of books) writeDocument.run(rewriteAnchors(html, id, books), id);
  const updateFragment = db.prepare(`
    UPDATE fragments
    SET source_heading_id = ?, link_target_id = ?, raw_json = json_remove(raw_json, '$.heading_id')
    WHERE id = ?
  `);
  for (const { id, book_id, source_heading_id, link_target_id } of fragments) {
    const { anchors } = books.get(book_id);
    updateFragment.run(anchors.get(source_heading_id), anchors.get(link_target_id) ?? null, id);
  }
  db.exec(`
    UPDATE place_names SET name_kind = 'legacy'
    WHERE id IN (SELECT numeric_id FROM key_aliases WHERE entity = 'place_names' AND legacy_id LIKE 'legacy:%');
    DROP TABLE key_aliases;
  `);
}
