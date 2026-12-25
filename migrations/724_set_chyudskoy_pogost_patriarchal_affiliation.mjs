export function up(db) {
  const placeId = "00461";
  const mentions = db.prepare(`
    SELECT categories.mention_id, categories.position, categories.code, categories.label
    FROM mentions
    JOIN fragments ON fragments.id = mentions.fragment_id
    JOIN mention_land_categories AS categories ON categories.mention_id = mentions.id
    WHERE mentions.place_id = ? AND fragments.book_id = '0005'
  `).all(placeId);
  if (mentions.length !== 1) {
    throw new Error(`Expected one 1626/27 land category for Чюдской погост; found ${mentions.length}.`);
  }
  const category = mentions[0];
  if (category.code === "patriarchal" && category.label === "Патриаршая") return;
  if (category.code !== null || category.label !== "Государева") {
    throw new Error(`Unexpected land category for Чюдской погост: ${category.code} / ${category.label}.`);
  }
  db.prepare(`
    UPDATE mention_land_categories
    SET code = 'patriarchal', label = 'Патриаршая'
    WHERE mention_id = ? AND position = ?
  `).run(category.mention_id, category.position);
}
