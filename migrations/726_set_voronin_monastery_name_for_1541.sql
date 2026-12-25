INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00483-0002', '00483', 'Пречистой Богородицы Воронин монастырь', 'ru', 'attested');

UPDATE place_name_states
SET place_name_id = '00483-0002', type_code = NULL
WHERE id = '00483-0002'
  AND place_id = '00483'
  AND display_period = '1541';
