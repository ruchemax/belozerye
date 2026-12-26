UPDATE place_names
SET name = 'Пречистой Богородицы Воронин монастырь'
WHERE id = '00483-0001' AND place_id = '00483';

UPDATE place_names
SET name = 'монастырь Успленья Пречистой Воронина пустыня'
WHERE id = '00483-0002' AND place_id = '00483';

UPDATE place_name_states
SET type_code = NULL, position = 1
WHERE id = '00483-0003' AND place_id = '00483';

UPDATE place_name_states
SET type_code = NULL, position = 2
WHERE id = '00483-0002' AND place_id = '00483';
