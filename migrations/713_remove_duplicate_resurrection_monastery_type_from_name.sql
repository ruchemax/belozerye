UPDATE place_name_states
SET type_code = NULL
WHERE place_id = '00417' AND type_code = 'monastery'
  AND place_name_id IN (
    SELECT id FROM place_names
    WHERE place_id = '00417' AND name = 'Воскресенский монастырь'
  );
