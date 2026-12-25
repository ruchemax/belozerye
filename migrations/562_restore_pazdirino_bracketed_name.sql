UPDATE book_documents
SET html = REPLACE(html, 'Деревня Паздириль?</', 'Деревня Паздириль? [Паздирино]</')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Паздириль? [Паздирино]'
WHERE id = '0005-0354-0001' AND place_id = '00431';
