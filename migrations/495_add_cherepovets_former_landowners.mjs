// Each range is the part of an estate covered by the transfer in its opening
// heading. The range ends at the next grant, estate heading or separate entry.
const estates = [
  [212, 218, ["Михайло Панфилов"]],
  [219, 225, ["Федор Семенов сын Козлов"]],
  [231, 238, ["Роман Иванов сын Решетов"]],
  [240, 246, ["Третьяк Иванов сын Сумороков"]],
  [247, 250, ["Иван Кузмин сын Орлов"]],
  [258, 260, ["Перфилий Васильев сын Волженский"]],
  [261, 265, ["Олексей Михайлов сын Юрлов"]],
  [266, 273, ["Матвей Костянтинов сын Поливанов"]],
  [280, 281, ["Богдан Федоров сын Унковский"]],
  [285, 289, ["Дмитрий Григорьев сын Пашкеев", "Оринка (его дочь)"]],
  [307, 312, ["Степан Онисимов сын Пашкеев"]],
  [313, 315, ["Федор Васильев сын Волженский"]]
];

const shares = new Map([
  [216, "половина деревни"],
  [222, "половина деревни"],
  [231, "половина сельца"],
  [233, "половина деревни"],
  [234, "половина пустоши"],
  [242, "две трети сельца"],
  [262, "половина деревни"],
  [265, "половина пустоши"],
  [273, "половина пустоши"],
]);

export function up(db) {
  const findOwner = db.prepare("SELECT id FROM land_owners WHERE name = ?");
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('land_owners', '', 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1 RETURNING last_number
  `);
  const addOwner = db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)");
  const findMention = db.prepare(`
    SELECT mentions.id, COALESCE(MAX(categories.position), -1) + 1 AS next_position
    FROM mentions
    JOIN mention_land_categories AS categories ON categories.mention_id = mentions.id
    WHERE mentions.fragment_id = ?
    GROUP BY mentions.id
    HAVING SUM(categories.code = 'landowner' AND categories.display_period IS NULL) = 1
  `);
  const addCategory = db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    VALUES (?, ?, 'landowner', ?, 'до 1626 г.')
  `);
  const linkOwner = db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    VALUES (?, ?, ?, ?)
  `);

  for (const [first, last, names] of estates) {
    const ownerIds = names.map((name) => {
      const owner = findOwner.get(name);
      if (owner) return owner.id;
      const { last_number } = reserveNumber.get();
      if (last_number > 9999) throw new Error("Land owner sequence exhausted.");
      const id = String(last_number).padStart(4, "0");
      addOwner.run(id, name);
      return id;
    });

    for (let number = first; number <= last; number++) {
      const fragmentId = "0005-" + String(number).padStart(4, "0");
      const matches = findMention.all(fragmentId);
      if (matches.length !== 1) throw new Error("Expected one current estate record for " + fragmentId);
      const { id, next_position } = matches[0];
      const share = shares.get(number);
      const label = share ? "Помещичья (" + share + ")" : "Помещичья";
      addCategory.run(id, next_position, label);
      for (const [position, ownerId] of ownerIds.entries()) linkOwner.run(id, next_position, ownerId, position);
    }
  }
}
