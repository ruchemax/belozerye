export function up(db) {
  const tsylinskoyeOwners = ["Третьяк Михайлов сын Гневашев", "Степан Васильев сын Стогинин"];
  const references = [
    ["0003-0076-0001", "00336", ["Иван Михайлов сын Губин"]],
    ["0003-0077-0001", "00339", tsylinskoyeOwners],
    ["0003-0078-0001", "00332", ["Олекша Кутузов", "Гарман Кутузов"]],
    ["0003-0080-0001", "00339", tsylinskoyeOwners]
  ];
  const findCategory = db.prepare(`
    SELECT category.position
    FROM mentions
    JOIN fragments ON fragments.id = mentions.fragment_id
    JOIN mention_land_categories AS category ON category.mention_id = mentions.id
    WHERE mentions.id = ? AND mentions.place_id = ? AND fragments.book_id = '0003'
      AND category.code = 'landowner'
  `);
  const findOwner = db.prepare("SELECT id FROM land_owners WHERE name = ?");
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('land_owners', '', 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const addOwner = db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)");
  const linkOwner = db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    VALUES (?, ?, ?, ?)
  `);
  for (const [mentionId, placeId, names] of references) {
    const categories = findCategory.all(mentionId, placeId);
    if (categories.length !== 1) throw new Error(`Expected one landowner category for ${mentionId}.`);
    for (const [position, name] of names.entries()) {
      let ownerId = findOwner.get(name)?.id;
      if (!ownerId) {
        const { last_number: number } = reserveNumber.get();
        if (number > 9999) throw new Error("Land owner identifiers are exhausted.");
        ownerId = String(number).padStart(4, "0");
        addOwner.run(ownerId, name);
      }
      linkOwner.run(mentionId, categories[0].position, ownerId, position);
    }
  }
}
