DELETE FROM mention_administrative_units
WHERE context_key = 'selo'
  AND administrative_unit_id IN (
    SELECT id FROM administrative_units WHERE kind = 'selo' AND name = 'Федосьево'
  )
  AND mention_id IN (SELECT id FROM mentions WHERE place_id <> '00418');

DELETE FROM fragment_administrative_units
WHERE context_key = 'selo'
  AND administrative_unit_id IN (
    SELECT id FROM administrative_units WHERE kind = 'selo' AND name = 'Федосьево'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM mentions AS mention
    JOIN mention_administrative_units AS affiliation ON affiliation.mention_id = mention.id
    WHERE mention.fragment_id = fragment_administrative_units.fragment_id
      AND affiliation.administrative_unit_id = fragment_administrative_units.administrative_unit_id
      AND affiliation.context_key = 'selo'
  );
