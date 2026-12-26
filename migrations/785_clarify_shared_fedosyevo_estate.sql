UPDATE mentions
SET match_reason = replace(
  match_reason,
  'Поэтому обе записи могут относиться к одной церковной вотчине.',
  'Обе записи относятся к одной церковной вотчине.'
)
WHERE place_id = '00412'
  AND source_name = 'села Воскресенского'
  AND fragment_id IN (
    SELECT id FROM fragments
    WHERE book_id = '0003'
      AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  );
