export const up = (db) => {
  db.prepare(`
    UPDATE place_geometries
    SET location_note = NULL
    WHERE place_id IN (
      SELECT DISTINCT mention.place_id
      FROM mentions AS mention
      JOIN mention_administrative_units AS affiliation
        ON affiliation.mention_id = mention.id
      WHERE affiliation.administrative_unit_id = '0023'
        AND affiliation.context_key = 'volost'
    )
  `).run();
};
