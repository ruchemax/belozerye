UPDATE book_documents
SET html = replace(html, 'Деревня Онтонова, Есифская то же', 'Деревня Онтонова, Есифская тоже')
WHERE book_id = '0003';

UPDATE mentions
SET source_name = 'Деревня Онтонова, Есифская тоже'
WHERE id = '0003-0059-0001' AND place_id = '00500'
  AND source_name = 'Деревня Онтонова, Есифская то же';
