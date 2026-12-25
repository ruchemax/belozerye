UPDATE book_documents
SET html = REPLACE(html, '>Деревня Губнина</', '>Деревня Гульбина</')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Гульбина'
WHERE id = '0005-0371-0001' AND place_id = '00448';

UPDATE places SET name = 'Гульбина' WHERE id = '00448';
UPDATE place_names SET name = 'Гульбина' WHERE id = '00448-0001' AND place_id = '00448';

UPDATE place_geometries
SET location_note = REPLACE(location_note,
  'Предположительное соответствие деревни Губниной деревне Гульбине.',
  'Предположительное сопоставление по названию.')
WHERE place_id = '00448';
