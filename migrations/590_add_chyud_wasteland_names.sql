INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00482-0002', '00482', 'Подрушнева', 'ru', 'attested'),
       ('00481-0002', '00481', 'Подребинная', 'ru', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
SELECT names.id, names.place_id, names.id, 'pustosh', mentions.id, '1626/27', '1626/27', 'observed', 1
FROM place_names AS names
JOIN mentions ON mentions.place_id = names.place_id
JOIN fragments ON fragments.id = mentions.fragment_id
WHERE (names.id, mentions.source_name) IN (('00482-0002', 'Подрушневою'), ('00481-0002', 'Подребинною'))
  AND fragments.book_id = '0005'
  AND json_extract(fragments.raw_json, '$.source_context_heading_id') = '0005-0201-place-055';
