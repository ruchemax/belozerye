UPDATE mentions
SET match_reason = NULL
WHERE place_id BETWEEN '00300' AND '00409'
  AND match_reliability = 'probable'
  AND match_reason IS NOT NULL;
