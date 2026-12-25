UPDATE book_documents
SET html = replace(html, '>Подол</', '>Деревня Подол</')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Подол'
WHERE id = '0005-0381-0001' AND place_id = '00458';
