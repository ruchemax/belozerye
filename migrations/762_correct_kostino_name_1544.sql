UPDATE place_name_states
SET place_name_id = '00485-0001'
WHERE place_name_id = '00485-0002'
  AND observed_year = '1544';

DELETE FROM place_names
WHERE id = '00485-0002'
  AND name = 'Костино'
  AND NOT EXISTS (
    SELECT 1 FROM place_name_states
    WHERE place_name_id = '00485-0002'
  );
