export const up = (db) => {
  const result = db.prepare("UPDATE churches SET name = ? WHERE id = ?")
    .run("Храм Воскресения Господа Бога и Спаса нашего Иисуса Христа", "011");
  if (Number(result.changes) !== 1) {
    throw new Error("Church 011 was not found or was not uniquely updated.");
  }
};
