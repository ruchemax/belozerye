UPDATE book_documents
SET html = replace(
  html,
  'href="../../churches/025/">церковь Архангела Михаила вверх клетцки</a>',
  'href="../../churches/025/">церковь Архангела Михаила</a> вверх клетцки'
)
WHERE book_id = '0005';
