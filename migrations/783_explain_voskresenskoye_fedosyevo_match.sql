UPDATE mentions
SET match_reliability = 'probable',
    match_reason = 'Сопоставление села Воскресенского с Федосьевым предположительное. В 1585 году у села Воскресенского указана митрополичья принадлежность, а в 1626/27 году у Федосьева — патриаршая. В непосредственной близости от Федосьева расположен Воскресенский монастырь.'
WHERE place_id = '00412'
  AND source_name = 'села Воскресенского'
  AND fragment_id IN (
    SELECT id FROM fragments
    WHERE book_id = '0003'
      AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  );
