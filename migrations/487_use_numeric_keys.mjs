export function up(db) {
  const keys = new Map();
  const sequences = [];
  const assign = (table, width, order, parent) => {
    const mapping = new Map();
    const counters = new Map();
    for (const row of db.prepare(`SELECT * FROM ${table} ORDER BY ${order}`).all()) {
      const prefix = parent ? keys.get(parent.table).get(row[parent.column]) : "";
      if (prefix === undefined) throw new Error(`Missing parent for ${table}.${row.id}`);
      const number = (counters.get(prefix) ?? 0) + 1;
      if (number >= 10 ** width) throw new Error(`Key range exhausted for ${table} ${prefix}`);
      counters.set(prefix, number);
      const suffix = String(number).padStart(width, "0");
      mapping.set(row.id, prefix ? `${prefix}-${suffix}` : suffix);
    }
    keys.set(table, mapping);
    for (const [prefix, number] of counters) sequences.push([table, prefix, number]);
  };
  assign("books", 4, "CAST(year AS INTEGER), id");
  assign("places", 5, "rowid");
  assign("churches", 3, "rowid");
  assign("administrative_units", 4, "rowid");
  assign("land_owners", 4, "rowid");
  assign("fragments", 4, "book_id, position, rowid", { table: "books", column: "book_id" });
  assign("mentions", 4, "fragment_id, rowid", { table: "fragments", column: "fragment_id" });
  assign("place_names", 4, "place_id, rowid", { table: "places", column: "place_id" });
  assign("place_name_states", 4, "place_id, position, rowid", { table: "places", column: "place_id" });

  db.exec(`
    PRAGMA defer_foreign_keys = ON;
    CREATE TABLE key_aliases (
      entity TEXT NOT NULL, legacy_id TEXT NOT NULL, numeric_id TEXT NOT NULL,
      PRIMARY KEY (entity, legacy_id), UNIQUE (entity, numeric_id)
    );
    CREATE TABLE key_sequences (
      entity TEXT NOT NULL, parent_id TEXT NOT NULL, last_number INTEGER NOT NULL,
      PRIMARY KEY (entity, parent_id)
    );
  `);
  const insertAlias = db.prepare("INSERT INTO key_aliases VALUES (?, ?, ?)");
  const insertSequence = db.prepare("INSERT INTO key_sequences VALUES (?, ?, ?)");
  const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all();
  const references = new Map();
  for (const { name } of tables) {
    for (const fk of db.prepare(`PRAGMA foreign_key_list("${name}")`).all()) {
      if (fk.to !== "id" || !keys.has(fk.table)) continue;
      const columns = references.get(fk.table) ?? new Set();
      columns.add(`UPDATE "${name}" SET "${fk.from}" = ? WHERE "${fk.from}" = ?`);
      references.set(fk.table, columns);
    }
  }
  // This column also participates in the foreign key to the category row.
  references.get("mentions").add("UPDATE mention_land_category_owners SET mention_id = ? WHERE mention_id = ?");
  for (const [table, mapping] of keys) {
    const updateId = db.prepare(`UPDATE ${table} SET id = ? WHERE id = ?`);
    const updateReferences = [...(references.get(table) ?? [])].map((sql) => db.prepare(sql));
    for (const [oldId, newId] of mapping) {
      updateId.run(newId, oldId);
      for (const statement of updateReferences) statement.run(newId, oldId);
      insertAlias.run(table, oldId, newId);
    }
  }
  for (const sequence of sequences) insertSequence.run(...sequence);
  db.exec(`
    UPDATE fragments SET raw_json = json_remove(raw_json, '$.id', '$.book_id')
    WHERE json_type(raw_json, '$.id') IS NOT NULL OR json_type(raw_json, '$.book_id') IS NOT NULL;
  `);
  const violations = db.prepare("PRAGMA foreign_key_check").all();
  if (violations.length) throw new Error(`Numeric key migration found ${violations.length} invalid references: ${JSON.stringify(violations.slice(0, 5))}`);
}
