UPDATE book_documents
SET html = REPLACE(html, '>Деревня Большой Двор</', '>Большой Двор</')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Большой Двор'
WHERE id = '0005-0322-0001' AND place_id = '00399';
