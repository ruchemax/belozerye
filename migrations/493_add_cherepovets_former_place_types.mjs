// The folio headings explicitly identify the earlier type for these places.
const records = [
  ["0210", "pochinok"], // Derevyatin
  ["0211", "pochinok"], // Dorogin
  ["0212", "village"],  // Rozhestvenskaya
  ["0220", "seltso"],   // Zakharyevskaya
  ["0227", "seltso"],   // Fedorovskoye, also described on folio 172
  ["0230", "village"],  // Petrakova
  ["0245", "pochinok"], // Moskva
  ["0246", "pochinok"], // Vorobyev
  ["0255", "pochinok"], // Kutuzov
  ["0257", "village"],  // Gorka
  ["0265", "pochinok"], // Yugin
  ["0266", "village"],  // Kavilskoye and Kalinskoye
  ["0267", "village"],  // Voynovo
  ["0268", "village"],  // Solmanovskoye
  ["0286", "village"],  // Klimovo
  ["0295", "selo"],     // Koshtovskoye
  ["0305", "pochinok"], // Nokshishleyev
  ["0309", "village"]   // Fryazinovo
];

export function up(db) {
  db.prepare("INSERT INTO place_types (code, label) VALUES ('seltso', 'Сельцо') ON CONFLICT(code) DO NOTHING").run();
  const observedNames = db.prepare(`
    SELECT states.place_id, states.place_name_id, states.source_mention_id
    FROM mentions
    JOIN place_name_states AS states ON states.source_mention_id = mentions.id
    WHERE mentions.fragment_id = ? AND states.assertion_kind = 'observed'
    ORDER BY states.position
  `);
  const nextPosition = db.prepare(`
    SELECT COALESCE(MAX(position), -1) + 1 AS position
    FROM place_name_states WHERE place_id = ?
  `);
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('place_name_states', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1 RETURNING last_number
  `);
  const addState = db.prepare(`
    INSERT INTO place_name_states (
      id, place_id, place_name_id, type_code, source_mention_id, display_period, assertion_kind, position
    ) VALUES (?, ?, ?, ?, ?, 'до 1626 г.', 'inferred', ?)
  `);

  for (const [fragmentNumber, formerType] of records) {
    const fragmentId = "0005-" + fragmentNumber;
    const names = observedNames.all(fragmentId);
    if (!names.length) throw new Error("Missing observed names for " + fragmentId);
    for (const { place_id, place_name_id, source_mention_id } of names) {
      const { last_number } = reserveNumber.get(place_id);
      if (last_number > 9999) throw new Error("Name state sequence exhausted for " + place_id);
      const id = place_id + "-" + String(last_number).padStart(4, "0");
      addState.run(id, place_id, place_name_id, formerType, source_mention_id, nextPosition.get(place_id).position);
    }
  }
}
