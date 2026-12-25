export function up(db) {
  const monasteryPlaceId = "00483";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = ?").get(monasteryPlaceId, "Монастырь Воронина пустыня")) {
    throw new Error("The Voronina monastery place card was not found.");
  }
  const monasteryMentions = db.prepare(`
    SELECT m.id AS mention_id, m.place_id, category.position AS category_position
    FROM mentions AS m
    JOIN fragments AS f ON f.id = m.fragment_id
    JOIN mention_land_categories AS category ON category.mention_id = m.id AND category.code = 'monastery'
    WHERE f.book_id = '0005' AND f.source_heading_id LIKE '0005-0203-place-%'
    ORDER BY f.position
  `).all();
  if (monasteryMentions.length !== 11) {
    throw new Error(`Expected 11 settlements under the Voronina monastery heading, found ${monasteryMentions.length}.`);
  }

  const roslinoMention = db.prepare(`
    SELECT m.id AS mention_id, m.place_id
    FROM mentions AS m
    JOIN fragments AS f ON f.id = m.fragment_id
    WHERE f.book_id = '0005' AND f.source_heading_id = '0005-0331-heading'
      AND m.place_id = '00408' AND m.source_name LIKE 'Да к монастырю деревня Рослино%'
  `).get();
  if (!roslinoMention) throw new Error("The monastery-owned Roslino mention was not found.");

  const ownerName = "Монастырь Воронина пустыня";
  let owner = db.prepare("SELECT id FROM land_owners WHERE name = ?").get(ownerName);
  if (!owner) {
    const ownerId = "voronina-pustyn-monastery";
    const collision = db.prepare("SELECT name FROM land_owners WHERE id = ?").get(ownerId);
    if (collision) throw new Error(`Land owner ID ${ownerId} is already used by ${collision.name}.`);
    db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)").run(ownerId, ownerName);
    owner = { id: ownerId };
  }

  let roslinoCategory = db.prepare(`
    SELECT position FROM mention_land_categories
    WHERE mention_id = ? AND code = 'monastery'
  `).get(roslinoMention.mention_id);
  if (!roslinoCategory) {
    const categoryPosition = db.prepare(`
      SELECT COALESCE(MAX(position) + 1, 0) AS position
      FROM mention_land_categories WHERE mention_id = ?
    `).get(roslinoMention.mention_id).position;
    db.prepare(`
      INSERT INTO mention_land_categories (mention_id, position, code, label)
      VALUES (?, ?, 'monastery', 'Монастырская')
    `).run(roslinoMention.mention_id, categoryPosition);
    roslinoCategory = { position: categoryPosition };
  }
  const addOwner = db.prepare(`
    INSERT OR IGNORE INTO mention_land_category_owners
      (mention_id, land_category_position, land_owner_id, position)
    VALUES (?, ?, ?, ?)
  `);
  for (const mention of [...monasteryMentions, {
    ...roslinoMention,
    category_position: roslinoCategory.position
  }]) {
    const nextPosition = db.prepare(`
      SELECT COALESCE(MAX(position) + 1, 0) AS position
      FROM mention_land_category_owners
      WHERE mention_id = ? AND land_category_position = ?
    `).get(mention.mention_id, mention.category_position).position;
    addOwner.run(mention.mention_id, mention.category_position, owner.id, nextPosition);
  }
}
