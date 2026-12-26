UPDATE supplementary_sources
SET short_title = short_title || ' (1549 г. февраля 15)',
    full_title = substr(full_title, length('1549 г. февраля 15. — ') + 1)
WHERE slug = '1549-voronina-gramota'
  AND full_title LIKE '1549 г. февраля 15. — %';
