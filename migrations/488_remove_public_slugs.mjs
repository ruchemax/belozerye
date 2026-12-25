export const rebuildsTables = true;

export function up(db) {
  const idsByRoute = new Map();
  for (const table of ["books", "places", "churches"]) {
    for (const { id, slug } of db.prepare(`SELECT id, slug FROM ${table}`).all()) {
      idsByRoute.set(`${table}/${slug}`, `${table}/${id}`);
    }
  }
  const filino = db.prepare(`
    SELECT mentions.place_id
    FROM mentions
    JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE fragments.book_id = '0001' AND fragments.source_heading_id = 'place-1-12'
  `).get();
  if (filino) idsByRoute.set("places/filino", `places/${filino.place_id}`);
  const updateDocument = db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?");
  for (const { book_id, html } of db.prepare("SELECT book_id, html FROM book_documents").all()) {
    const updated = html.replace(/\b(?:books|places|churches)\/[a-z][a-z0-9_-]+(?=\/|[?#)"'])/giu, (route) => {
      const target = idsByRoute.get(route);
      if (!target) throw new Error(`Unresolved route in book ${book_id}: ${route}`);
      return target;
    });
    if (updated !== html) updateDocument.run(updated, book_id);
  }

  db.exec(`
    CREATE TABLE books_new (
      id TEXT PRIMARY KEY,
      year TEXT NOT NULL,
      full_title TEXT,
      short_title TEXT,
      archive_reference TEXT,
      publication_reference TEXT,
      raw_json TEXT NOT NULL
    );
    INSERT INTO books_new
      SELECT id, year, full_title, short_title, archive_reference, publication_reference, raw_json
      FROM books ORDER BY rowid;
    DROP TABLE books;
    ALTER TABLE books_new RENAME TO books;

    CREATE TABLE places_new (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_origin TEXT,
      type_code TEXT NOT NULL REFERENCES place_types(code),
      status_code TEXT NOT NULL REFERENCES place_statuses(code)
    );
    INSERT INTO places_new
      SELECT id, name, name_origin, type_code, status_code FROM places ORDER BY rowid;
    DROP TABLE places;
    ALTER TABLE places_new RENAME TO places;

    CREATE TABLE churches_new (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location_place_id TEXT REFERENCES places(id) ON UPDATE CASCADE ON DELETE SET NULL
    );
    INSERT INTO churches_new
      SELECT id, name, location_place_id FROM churches ORDER BY rowid;
    DROP TABLE churches;
    ALTER TABLE churches_new RENAME TO churches;

    DELETE FROM key_aliases
    WHERE entity <> 'fragments'
      AND NOT (entity = 'place_names' AND legacy_id LIKE 'legacy:%');
    UPDATE key_aliases SET legacy_id = 'legacy:' || numeric_id WHERE entity = 'place_names';
  `);
}
