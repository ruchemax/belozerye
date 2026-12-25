UPDATE book_documents
SET html = REPLACE(html, 'и ризы, ко клепало приходных людей.', 'и ризы, и клепало приходных людей.')
WHERE book_id = '0005';
