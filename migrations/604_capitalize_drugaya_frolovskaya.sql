UPDATE book_documents
SET html = REPLACE(html, 'Деревня другая Фроловская', 'Деревня Другая Фроловская')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Другая Фроловская'
WHERE id = '0005-0391-0001' AND place_id = '00468';
