UPDATE administrative_units
SET kind = 'subdivision'
WHERE id = '0025' AND kind = 'selo' AND name = 'Федосьево';

UPDATE mention_administrative_units
SET context_key = 'subdivision'
WHERE administrative_unit_id = '0025' AND context_key = 'selo';

UPDATE fragment_administrative_units
SET context_key = 'subdivision'
WHERE administrative_unit_id = '0025' AND context_key = 'selo';
