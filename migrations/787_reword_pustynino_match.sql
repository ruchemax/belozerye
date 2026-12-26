UPDATE mentions
SET match_reason = 'Сопоставление деревень Пустынино и Пустыня предполагается на основании сходства названий.'
WHERE place_id = '00364'
  AND source_name = 'деревни Пустынина'
  AND fragment_id IN (
    SELECT id FROM fragments
    WHERE book_id = '0003'
      AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  );
