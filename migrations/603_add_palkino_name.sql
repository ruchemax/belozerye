INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00465-0002', '00465', 'Палкино', 'ru', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
SELECT '00465-0002', place_id, '00465-0002', type_code, source_mention_id,
       observed_year, display_period, assertion_kind, position + 1
FROM place_name_states
WHERE id = '00465-0001';
