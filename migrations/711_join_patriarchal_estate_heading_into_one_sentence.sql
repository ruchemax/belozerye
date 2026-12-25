UPDATE book_documents
SET html = replace(
  html,
  'Московского и всеа Русии. В Череповской волости',
  'Московского и всеа Русии в Череповской волости'
)
WHERE book_id = '0005';
