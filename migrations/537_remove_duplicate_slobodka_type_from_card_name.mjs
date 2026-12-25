export const up = (db) => {
  const result = db.prepare(`
    UPDATE place_name_states
    SET type_code = NULL
    WHERE place_id = ? AND id = ?
  `).run("00411", "00411-0001");
  if (Number(result.changes) !== 1) {
    throw new Error("The monastery slobodka name state was not uniquely updated.");
  }
};
