export const up = (db) => {
  const result = db.prepare(`
    UPDATE place_name_states
    SET place_name_id = ?
    WHERE id = ? AND place_id = ? AND observed_year IS NULL AND display_period = ?
  `).run("00105-0003", "00105-0003", "00105", "до 1585");
  if (Number(result.changes) !== 1) {
    throw new Error("The pre-1585 name state for Patrekeivo was not uniquely updated.");
  }
};
