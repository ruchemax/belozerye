export function up(db) {
  const places = [
    ["00513", "Домозерово"],
    ["00514", "Лобаново"],
    ["00515", "Микулинская"],
    ["00516", "Имяч"]
  ];
  const findNameState = db.prepare(`
    SELECT state.place_name_id, state.source_mention_id, state.position
    FROM place_name_states AS state
    JOIN place_names AS name ON name.id = state.place_name_id
    JOIN mentions ON mentions.id = state.source_mention_id
    JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE state.place_id = ? AND name.name = ? AND state.type_code = 'pustosh'
      AND state.observed_year = '1585' AND fragments.book_id = '0003'
      AND mentions.source_name LIKE 'Пустошь, что была деревня %'
  `);
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('place_name_states', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const addState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'village', ?, 'до 1585', 'inferred', ?)
  `);
  for (const [placeId, name] of places) {
    const state = findNameState.get(placeId, name);
    if (!state) throw new Error(`The 1585 reference to the former village was not found: ${name}.`);
    const { last_number: number } = reserveNumber.get(placeId);
    if (number > 9999) throw new Error(`Name state identifiers exhausted for ${name}.`);
    const id = `${placeId}-${String(number).padStart(4, "0")}`;
    addState.run(id, placeId, state.place_name_id, state.source_mention_id, state.position + 1);
  }
}
