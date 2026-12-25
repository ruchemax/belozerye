export function up(db) {
  const mentionId = "0005-0419-0003";
  const name = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    SELECT '00483-0002', state.place_id, state.place_name_id, state.type_code,
      ?, '1541', '1541', 'observed', 1
    FROM place_name_states AS state
    JOIN place_names AS name ON name.id = state.place_name_id
    WHERE state.place_id = '00483' AND state.source_mention_id = '0005-0203-0001'
      AND state.type_code = 'monastery' AND name.name = 'Воронина пустыня'
  `).run(mentionId);
  if (name.changes !== 1) throw new Error("Expected one name for Voronina Monastery.");

  const owner = db.prepare(`
    INSERT INTO mention_land_category_owners
      (mention_id, land_category_position, land_owner_id, position)
    SELECT category.mention_id, category.position, owner.id, 0
    FROM mention_land_categories AS category
    JOIN land_owners AS owner ON owner.name = 'Монастырь Воронина пустыня'
    WHERE category.mention_id = ? AND category.code = 'monastery'
      AND category.display_period = '1541'
  `).run(mentionId);
  if (owner.changes !== 1) throw new Error("Expected one land owner for Voronina Monastery.");
}
