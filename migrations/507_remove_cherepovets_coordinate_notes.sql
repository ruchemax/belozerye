UPDATE place_geometries
SET location_note = NULL
WHERE place_id >= '00300'
  AND place_id <= '00408'
  AND location_note LIKE 'База «Белозерский уезд», NasPunkt, OBJECTID %';
