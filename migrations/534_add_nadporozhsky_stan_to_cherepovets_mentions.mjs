export const up = (db) => {
  db.prepare(`
    INSERT INTO mention_administrative_units
      (mention_id, administrative_unit_id, context_key)
    SELECT volost.mention_id, '0003', 'stan'
    FROM mention_administrative_units AS volost
    WHERE volost.administrative_unit_id = '0023'
      AND volost.context_key = 'volost'
      AND NOT EXISTS (
        SELECT 1 FROM mention_administrative_units AS stan
        WHERE stan.mention_id = volost.mention_id
          AND stan.administrative_unit_id = '0003'
          AND stan.context_key = 'stan'
      )
  `).run();
};
