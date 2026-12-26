UPDATE supplementary_place_mentions
SET administrative_label = CASE place_id
  WHEN '00409' THEN 'Пошехонский уезд · Арбужевская волость'
  WHEN '00497' THEN 'Пошехонский уезд · Арбужевская волость'
END
WHERE source_id = '0007' AND evidence_year = '1541'
  AND place_id IN ('00409', '00497');
