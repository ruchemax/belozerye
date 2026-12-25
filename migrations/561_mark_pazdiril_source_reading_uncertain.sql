UPDATE book_documents
SET html = REPLACE(html, 'Паздириль [Паздирино]', 'Паздириль?')
WHERE book_id = '0005';

UPDATE mentions
SET source_name = 'Деревня Паздириль?'
WHERE id = '0005-0354-0001' AND place_id = '00431';
