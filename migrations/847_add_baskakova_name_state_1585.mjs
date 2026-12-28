export function up(db) {
  const placeId = "00332";
  const source = db.prepare(`
    SELECT mentions.id AS mention_id, place_names.id AS name_id
    FROM mentions
    JOIN fragments ON fragments.id = mentions.fragment_id
    JOIN place_names ON place_names.place_id = mentions.place_id
    WHERE mentions.place_id = ? AND mentions.source_name = 'деревне Баскаковы'
      AND fragments.book_id = '0003' AND place_names.name = 'Баскакова'
  `).get(placeId);
  if (!source) throw new Error("The 1585 source reference and name for Baskakova were not found.");

  const { last_number: number } = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('place_name_states', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `).get(placeId);
  if (number > 9999) throw new Error("Name state identifiers exhausted for Baskakova.");
  const stateId = `${placeId}-${String(number).padStart(4, "0")}`;
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'village', ?, '1585', '1585', 'observed', 0)
  `).run(stateId, placeId, source.name_id, source.mention_id);
}
