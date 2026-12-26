DELETE FROM place_name_states
WHERE place_id = '00408' AND observed_year = '1549'
  AND id IN ('00408-0008', '00408-0011');

UPDATE place_names
SET name = 'Середнекова'
WHERE id = '00408-0006' AND place_id = '00408';

UPDATE place_name_states
SET position = 7
WHERE id = '00408-0010' AND place_id = '00408';

INSERT INTO place_names (id, place_id, name, name_kind)
VALUES ('00408-0008', '00408', 'Шубатцкая', 'attested');

INSERT INTO place_name_states
  (id, place_id, place_name_id, type_code, observed_year, display_period, assertion_kind, position)
VALUES ('00408-0012', '00408', '00408-0008', 'village', '1549', '1549', 'observed', 9);

INSERT INTO supplementary_place_name_sources (state_id, place_id, source_id, source_anchor)
VALUES ('00408-0012', '00408', '0007', '0007-0001-0001');

UPDATE key_sequences
SET last_number = MAX(last_number, CASE entity WHEN 'place_names' THEN 8 ELSE 12 END)
WHERE parent_id = '00408' AND entity IN ('place_names', 'place_name_states');
