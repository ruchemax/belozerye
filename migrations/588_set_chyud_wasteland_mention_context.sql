WITH source_mentions(new_id, existing_id) AS (
  SELECT mentions.id, CASE mentions.place_id WHEN '00482' THEN '0005-0405-0001' ELSE '0005-0404-0001' END
  FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
  WHERE fragments.book_id = '0005'
    AND json_extract(fragments.raw_json, '$.source_context_heading_id') = '0005-0201-place-055'
    AND mentions.place_id IN ('00482', '00481')
)
INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
SELECT source_mentions.new_id, units.administrative_unit_id, units.context_key, units.display_label
FROM source_mentions
JOIN mention_administrative_units AS units ON units.mention_id = source_mentions.existing_id;

WITH source_mentions(new_id, existing_id) AS (
  SELECT mentions.id, CASE mentions.place_id WHEN '00482' THEN '0005-0405-0001' ELSE '0005-0404-0001' END
  FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
  WHERE fragments.book_id = '0005'
    AND json_extract(fragments.raw_json, '$.source_context_heading_id') = '0005-0201-place-055'
    AND mentions.place_id IN ('00482', '00481')
)
INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
SELECT source_mentions.new_id, categories.position, categories.code, categories.label, categories.display_period
FROM source_mentions
JOIN mention_land_categories AS categories ON categories.mention_id = source_mentions.existing_id;
