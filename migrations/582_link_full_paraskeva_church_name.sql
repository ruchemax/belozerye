UPDATE book_documents
SET html = REPLACE(
  html,
  'href="../../churches/022/">церковь с трапезою Поросковьеи</a></span>, нарицаемыя Пятьницы',
  'href="../../churches/022/">церковь с трапезою Поросковьеи, нарицаемыя Пятьницы</a></span>'
)
WHERE book_id = '0005';
