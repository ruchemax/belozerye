UPDATE mentions
SET match_reliability = 'probable',
    match_reason = 'Сопоставление Череповского яма с Никольским предположительное. Никольское расположено рядом с перевозом через Шексну, который соединял участки ямской дороги на обоих берегах. В пользу сопоставления говорит и другое название Никольского — Ямская слобода.'
WHERE place_id = '00327'
  AND source_name = 'Череповского яму'
  AND fragment_id IN (
    SELECT id FROM fragments
    WHERE book_id = '0003'
      AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  );
