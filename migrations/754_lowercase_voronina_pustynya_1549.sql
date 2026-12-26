UPDATE place_name_states
SET place_name_id = '00483-0002'
WHERE id = '00483-0006' AND place_id = '00483'
  AND observed_year = '1549' AND place_name_id = '00483-0005';

DELETE FROM place_names
WHERE id = '00483-0005' AND place_id = '00483'
  AND NOT EXISTS (
    SELECT 1 FROM place_name_states
    WHERE place_name_id = '00483-0005' AND place_id = '00483'
  );
