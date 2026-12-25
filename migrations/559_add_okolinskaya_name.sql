INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00427-0002', '00427', 'Околинская', 'ru', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
SELECT '00427-0002', place_id, '00427-0002', type_code, source_mention_id,
       observed_year, display_period, assertion_kind, position + 1
FROM place_name_states
WHERE id = '00427-0001';
