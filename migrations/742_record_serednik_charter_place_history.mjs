export function up(db) {
  db.exec(`
    ALTER TABLE supplementary_place_mentions ADD COLUMN evidence_year TEXT;
    ALTER TABLE supplementary_place_mentions ADD COLUMN land_category TEXT;
    ALTER TABLE supplementary_place_mentions ADD COLUMN land_owner TEXT;

    CREATE TABLE supplementary_place_name_sources (
      state_id TEXT PRIMARY KEY REFERENCES place_name_states(id) ON DELETE CASCADE,
      place_id TEXT NOT NULL,
      source_id TEXT NOT NULL,
      source_anchor TEXT NOT NULL,
      FOREIGN KEY (place_id, source_id, source_anchor)
        REFERENCES supplementary_place_mentions (place_id, source_id, source_anchor) ON DELETE CASCADE
    );
  `);

  const sourceId = "0007";
  const beloozero = "Белозерский уезд";
  const poshekhonye = "Пошехонский уезд";
  const cherepovets = "Белозерский уезд · Череповская волость";
  const monastery = "монастырь Воронина пустыня";
  const monasteryLand = "Монастырская";
  const formerOwner = monastery + " (отписано у Третьяка Гневашева)";
  const survey = "0007-survey-extract";
  const verdict = "0007-verdict";
  const attestations = [
    { place: "00408", anchor: survey, year: "1541", admin: beloozero, category: monasteryLand, owner: monastery, names: [["Середнее", "pochinok"]] },
    { place: "00409", anchor: survey, year: "1541", admin: poshekhonye, category: "Дворцовая", names: [["Подсосенный", "pochinok"]] },
    { place: "00483", anchor: survey, year: "1541", admin: beloozero, category: monasteryLand, owner: monastery, names: [["Воронина пустыня", "monastery"], ["Конечный монастырь", null]] },
    { place: "00497", anchor: survey, year: "1541", admin: poshekhonye, category: "Дворцовая", names: [["Жарская", "village"]] },
    { place: "00483", anchor: "0007-0004", year: "1544", admin: cherepovets, category: monasteryLand, owner: monastery, names: [["Воронина пустынка", "monastery"]] },
    ...[
      ["00493", "0005", ["Горка"]],
      ["00489", "0006", ["Глупой"]],
      ["00490", "0007", ["Плоское"]],
      ["00491", "0008", ["Поддубное"]],
      ["00492", "0009", ["Сосновое Веретея"]],
      ["00408", "0010", ["Середник"]],
      ["00487", "0011", ["Толстик"]],
      ["00486", "0012", ["Дороватой", "Кузнецово"], formerOwner],
      ["00485", "0013", ["Костино"], formerOwner],
      ["00484", "0014", ["Холм", "Михайловское"], formerOwner],
      ["00408", "0015", ["Середников"]],
    ].map(([place, anchor, names, owner = monastery]) => ({
      place, anchor: sourceId + "-" + anchor, year: "1544", admin: cherepovets,
      category: monasteryLand, owner, names: names.map((name) => [name, "pochinok"])
    })),
    { place: "00408", anchor: "0007-testimony-2", year: "1549", names: [["Средников", "pochinok"]] },
    { place: "00408", anchor: "0007-testimony-3", year: "1549", names: [["Середникова", "village"]] },
    { place: "00408", anchor: verdict, year: "1549", admin: beloozero, category: monasteryLand, owner: monastery, names: [["Середников", "pochinok"], ["Середниково", "pochinok"]] },
    { place: "00483", anchor: "0007-testimony-1", year: "1549", admin: cherepovets, names: [] },
    { place: "00483", anchor: verdict, year: "1549", admin: beloozero, category: monasteryLand, owner: monastery, names: [["Успенский монастырь Воронины пустыни", null]] },
  ];

  const updateContext = db.prepare(`
    UPDATE supplementary_place_mentions
    SET evidence_year = ?, administrative_label = ?, land_category = ?, land_owner = ?
    WHERE place_id = ? AND source_id = ? AND source_anchor = ?
  `);
  const getName = db.prepare("SELECT id FROM place_names WHERE place_id = ? AND name = ?");
  const addName = db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')");
  const getState = db.prepare(`
    SELECT id FROM place_name_states
    WHERE place_id = ? AND place_name_id = ? AND type_code IS ?
      AND COALESCE(display_period, observed_year) = ? AND assertion_kind = 'observed'
  `);
  const addState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, ?, ?, 'observed',
      (SELECT COALESCE(MAX(position), -1) + 1 FROM place_name_states WHERE place_id = ?))
  `);
  const addEvidence = db.prepare(`
    INSERT INTO supplementary_place_name_sources (state_id, place_id, source_id, source_anchor)
    VALUES (?, ?, ?, ?)
  `);
  const nextId = (table, place) => {
    const { last_number: number } = db.prepare(`
      INSERT INTO key_sequences (entity, parent_id, last_number)
      VALUES (?, ?, (SELECT COALESCE(MAX(CAST(substr(id, 7) AS INTEGER)), 0) + 1 FROM ${table} WHERE place_id = ?))
      ON CONFLICT (entity, parent_id) DO UPDATE
        SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
      RETURNING last_number
    `).get(table, place, place);
    return place + "-" + String(number).padStart(4, "0");
  };

  for (const { place, anchor, year, admin = null, category = null, owner = null, names } of attestations) {
    if (updateContext.run(year, admin, category, owner, place, sourceId, anchor).changes !== 1) {
      throw new Error(`Missing charter mention for ${place} at ${anchor}.`);
    }
    for (const [name, type] of names) {
      let nameId = getName.get(place, name)?.id;
      if (!nameId) {
        nameId = nextId("place_names", place);
        addName.run(nameId, place, name);
      }
      if (getState.get(place, nameId, type, year)) continue;
      const stateId = nextId("place_name_states", place);
      addState.run(stateId, place, nameId, type, year, year, place);
      addEvidence.run(stateId, place, sourceId, anchor);
    }
  }
}
