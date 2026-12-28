UPDATE book_documents
SET html = replace(
  html,
  'href="../../churches/029/">Воздвижение чеснаго креста</a>',
  'href="../../churches/029/">Воздвижение Чеснаго Креста</a>'
)
WHERE book_id = '0003';
