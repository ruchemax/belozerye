INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
SELECT '0005-0219-0002', administrative_unit_id, context_key, display_label
FROM mention_administrative_units
WHERE mention_id = '0005-0219-0001';
