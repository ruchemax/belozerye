UPDATE fragments
SET raw_json = json_set(raw_json, '$.administrative_context_partial', json('true'))
WHERE book_id = '0003'
  AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585';

INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
SELECT mentions.id, units.id, 'uezd'
FROM mentions
JOIN fragments ON fragments.id = mentions.fragment_id
JOIN administrative_units AS units ON units.kind = 'uezd' AND units.name = 'Белозерский'
WHERE mentions.place_id = '00327' AND fragments.book_id = '0003'
  AND json_extract(fragments.raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585';

INSERT INTO mention_land_categories (mention_id, position, label)
SELECT mentions.id, 0, 'Не указана'
FROM mentions
JOIN fragments ON fragments.id = mentions.fragment_id
WHERE mentions.place_id = '00327' AND fragments.book_id = '0003'
  AND json_extract(fragments.raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585';
