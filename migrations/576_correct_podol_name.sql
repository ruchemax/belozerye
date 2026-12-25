UPDATE book_documents
SET html = REPLACE(html, '>Деревня Подоль</', '>Подол</')
WHERE book_id = '0005';

UPDATE mentions SET source_name = 'Подол'
WHERE id = '0005-0381-0001' AND place_id = '00458';

UPDATE places SET name = 'Подол' WHERE id = '00458';
UPDATE place_names SET name = 'Подол' WHERE id = '00458-0001' AND place_id = '00458';
