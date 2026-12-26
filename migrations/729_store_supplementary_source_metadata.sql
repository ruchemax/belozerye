CREATE TABLE supplementary_sources (
  slug TEXT PRIMARY KEY NOT NULL CHECK (length(slug) > 0 AND slug NOT GLOB '*[^a-z0-9-]*'),
  year TEXT NOT NULL,
  short_title TEXT NOT NULL,
  full_title TEXT NOT NULL,
  archive_reference TEXT NOT NULL
);

INSERT INTO supplementary_sources (slug, year, short_title, full_title, archive_reference)
VALUES (
  '1549-voronina-gramota',
  '1549',
  'Правая грамота о починке Середников',
  '1549 г. февраля 15. — Правая грамота суда боярина и дворецкого Данилы Романовича старцу игумену Успенской Ворониной белозерской пустыни Кассиану с братьею по тяжбе между старцем Германом и крестьянином Иваном Анисимовым сыном о земле поч. Середник на Середнем ручье в Белозерском уезде.',
  'ГКЭ. № 796/95'
);
