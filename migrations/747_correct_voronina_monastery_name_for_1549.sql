UPDATE place_names
SET name = 'монастырь Успленья Пречистой Воронина Пустыня'
WHERE place_id = '00483' AND name = 'Успенский монастырь Воронины пустыни'
  AND id IN (
    SELECT place_name_id FROM place_name_states
    WHERE place_id = '00483' AND observed_year = '1549'
  );
