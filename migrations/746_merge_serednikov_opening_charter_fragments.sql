ALTER TABLE supplementary_place_mentions
ADD COLUMN merge_with_previous INTEGER NOT NULL DEFAULT 0 CHECK (merge_with_previous IN (0, 1));

UPDATE supplementary_place_mentions
SET merge_with_previous = 1
WHERE place_id = '00408' AND source_id = '0007' AND source_anchor = '0007-testimony-2';
