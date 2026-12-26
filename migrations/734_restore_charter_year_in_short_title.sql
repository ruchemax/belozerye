UPDATE supplementary_sources
SET short_title = short_title || ' (' || year || ' г.)'
WHERE slug = '1549-voronina-gramota'
  AND short_title NOT LIKE '%(' || year || ' г.)';
