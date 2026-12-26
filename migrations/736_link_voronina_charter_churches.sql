CREATE TABLE supplementary_church_mentions (
  church_id TEXT NOT NULL REFERENCES churches(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES supplementary_sources(id) ON DELETE CASCADE,
  source_anchor TEXT NOT NULL,
  source_name TEXT NOT NULL,
  PRIMARY KEY (church_id, source_id, source_anchor)
);

INSERT INTO churches (id, name, location_place_id)
VALUES ('027', 'Церковь Николы Чудотворца', '00483');

UPDATE key_sequences
SET last_number = MAX(last_number, 27)
WHERE entity = 'churches' AND parent_id = '';

INSERT INTO supplementary_church_mentions (church_id, source_id, source_anchor, source_name)
VALUES
  ('024', '0007', '0007-0004', 'церковь Успленье Пречистые'),
  ('027', '0007', '0007-0004', 'церковь Никола Чюдотворец');
