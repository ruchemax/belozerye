UPDATE supplementary_place_mentions
SET administrative_label = 'Белозерский уезд · Череповская волость'
WHERE place_id = '00408'
  AND source_id = '0007'
  AND source_anchor = '0007-verdict'
  AND evidence_year = '1549'
  AND administrative_label = 'Белозерский уезд';
