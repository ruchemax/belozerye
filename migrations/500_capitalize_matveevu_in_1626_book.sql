UPDATE book_documents
SET html = replace(html, 'на матвееву половину', 'на Матвееву половину')
WHERE book_id = '0005';
