UPDATE book_documents
SET html = REPLACE(html, 'Того ж села пустоши старые пустоты', 'Того ж села пустоши, старые пустоты')
WHERE book_id = '0005';
