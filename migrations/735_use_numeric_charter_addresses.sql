ALTER TABLE supplementary_sources RENAME COLUMN slug TO id;
ALTER TABLE supplementary_place_mentions RENAME COLUMN source_slug TO source_id;

PRAGMA defer_foreign_keys = ON;

UPDATE supplementary_sources
SET id = '0007'
WHERE id = '1549-voronina-gramota';

UPDATE supplementary_place_mentions
SET source_id = '0007',
    source_anchor = CASE source_anchor WHEN 'shubatskaya' THEN '0007-0001-0001' ELSE source_anchor END
WHERE source_id = '1549-voronina-gramota';
