export function up(db) {
  const placeId = "00336";
  const mention = db.prepare(`
    SELECT mentions.id
    FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE mentions.place_id = ? AND mentions.source_name = 'сельца Борисовского'
      AND fragments.book_id = '0003'
  `).get(placeId);
  if (!mention) throw new Error("The 1585 source reference to Borisovskoye was not found.");

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const reserveId = (entity) => {
    const number = reserveNumber.get(entity, placeId).last_number;
    if (number > 9999) throw new Error(`Identifiers exhausted for ${entity}.`);
    return `${placeId}-${String(number).padStart(4, "0")}`;
  };
  const nameId = reserveId("place_names");
  db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, 'Борисовское', 'attested')")
    .run(nameId, placeId);
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'seltso', ?, '1585', '1585', 'observed', 0)
  `).run(reserveId("place_name_states"), placeId, nameId, mention.id);
}
