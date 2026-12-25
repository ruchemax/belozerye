UPDATE places SET name = 'Монастырский двор' WHERE id = '00495';

UPDATE place_names SET name = 'Монастырский двор'
WHERE id = '00495-0001' AND place_id = '00495';

UPDATE place_name_states SET type_code = NULL
WHERE id = '00495-0001' AND place_id = '00495';
