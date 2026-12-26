CREATE TABLE supplementary_place_mentions (
  place_id TEXT NOT NULL REFERENCES places(id) ON DELETE CASCADE,
  source_slug TEXT NOT NULL REFERENCES supplementary_sources(slug) ON DELETE CASCADE,
  source_anchor TEXT NOT NULL,
  source_name TEXT NOT NULL,
  administrative_label TEXT,
  PRIMARY KEY (place_id, source_slug, source_anchor)
);

INSERT INTO places (id, name, name_origin, type_code, status_code)
VALUES ('00498', 'Шубатцкая', 'observed', 'village', 'unknown');

UPDATE key_sequences
SET last_number = max(last_number, 498)
WHERE entity = 'places' AND parent_id = '';

INSERT INTO place_names (id, place_id, name, language, name_kind)
VALUES ('00498-0001', '00498', 'Шубатцкая', 'ru', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, observed_year, display_period, assertion_kind, position)
VALUES ('00498-0001', '00498', '00498-0001', 'village', '1549', '1549', 'observed', 0);

INSERT INTO supplementary_place_mentions (place_id, source_slug, source_anchor, source_name, administrative_label)
VALUES ('00498', '1549-voronina-gramota', 'shubatskaya', 'Шубатцкой деревни',
  'Новый уезд · Кузьмыдемьянский стан · Арбужевская волость');
