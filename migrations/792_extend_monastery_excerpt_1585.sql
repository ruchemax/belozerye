UPDATE fragments
SET raw_json = json_remove(
  json_set(raw_json, '$.source_context_end_paragraph_id', 'sheksna-ferry-1585'),
  '$.source_context_paragraph_only'
)
WHERE book_id = '0003'
  AND json_extract(raw_json, '$.source_context_paragraph_id') = 'cherepovets-monastery-1585'
  AND id IN (SELECT fragment_id FROM mentions WHERE place_id = '00417');
