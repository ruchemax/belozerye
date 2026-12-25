UPDATE fragments
SET raw_json = json_set(
  json_remove(raw_json, '$.administrative_context_unknown_place_ids'),
  '$.source_only_mention_ids', json_array('0005-0419-0003')
)
WHERE id = '0005-0419' AND book_id = '0005';
