UPDATE places
SET type_code = 'seltso'
WHERE id IN ('00318', '00327') AND type_code = 'selo';

UPDATE place_name_states
SET type_code = 'seltso'
WHERE place_id IN ('00318', '00327') AND type_code = 'selo';
