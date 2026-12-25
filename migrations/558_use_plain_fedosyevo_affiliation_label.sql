UPDATE mention_administrative_units
SET display_label = NULL
WHERE context_key = 'selo'
  AND display_label = 'село Федосьево (по записи № 230)'
  AND administrative_unit_id IN (
    SELECT id FROM administrative_units WHERE kind = 'selo' AND name = 'Федосьево'
  );
