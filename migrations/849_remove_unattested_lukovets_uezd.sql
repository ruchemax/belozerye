DELETE FROM mention_administrative_units
WHERE mention_id = '0005-0428-0001' AND context_key = 'uezd'
  AND administrative_unit_id IN (
    SELECT id FROM administrative_units WHERE kind = 'uezd' AND name = 'Белозерский'
  )
  AND EXISTS (
    SELECT 1 FROM mentions WHERE id = '0005-0428-0001' AND place_id = '00518'
  );
