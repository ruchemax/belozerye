INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
SELECT mentions.id, '0001', 'uezd'
FROM mentions
WHERE place_id BETWEEN '00300' AND '00409'
  AND NOT EXISTS (
    SELECT 1 FROM mention_administrative_units a
    WHERE a.mention_id = mentions.id AND a.administrative_unit_id = '0001' AND a.context_key = 'uezd'
  );

INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
SELECT mentions.id, '0003', 'stan'
FROM mentions
WHERE place_id BETWEEN '00300' AND '00409'
  AND NOT EXISTS (
    SELECT 1 FROM mention_administrative_units a
    WHERE a.mention_id = mentions.id AND a.administrative_unit_id = '0003' AND a.context_key = 'stan'
  );

INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
SELECT mentions.id, '0023', 'volost'
FROM mentions
WHERE place_id BETWEEN '00300' AND '00409'
  AND NOT EXISTS (
    SELECT 1 FROM mention_administrative_units a
    WHERE a.mention_id = mentions.id AND a.administrative_unit_id = '0023' AND a.context_key = 'volost'
  );
