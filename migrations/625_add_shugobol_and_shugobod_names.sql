INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00397-0002', '00397', 'Шугоболь', 'ru', 'attested'),
       ('00397-0003', '00397', 'Шугободь', 'ru', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
VALUES ('00397-0003', '00397', '00397-0002', 'selo', '0005-0219-0003', '1626/27', '1626/27', 'observed', 2),
       ('00397-0004', '00397', '00397-0003', 'village', '0005-0333-0001', '1626/27', '1626/27', 'observed', 3);
