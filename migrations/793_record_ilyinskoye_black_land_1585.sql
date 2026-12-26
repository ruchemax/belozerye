UPDATE mention_land_categories
SET code = 'black', label = 'Чёрная'
WHERE position = 0
  AND mention_id IN (
    SELECT mentions.id
    FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE mentions.place_id = '00419'
      AND mentions.source_name = 'Ильинского приходу'
      AND fragments.book_id = '0003'
      AND json_extract(fragments.raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  );
