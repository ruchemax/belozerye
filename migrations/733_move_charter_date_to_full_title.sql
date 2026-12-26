UPDATE supplementary_sources
SET short_title = substr(short_title, 1, length(short_title) - length(' (1549 г. февраля 15)')),
    full_title = rtrim(full_title, '.') || ' (1549 г. февраля 15).'
WHERE slug = '1549-voronina-gramota'
  AND short_title LIKE '% (1549 г. февраля 15)';
