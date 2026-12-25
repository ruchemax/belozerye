UPDATE book_documents
SET html = REPLACE(
  html,
  'деревни <a class="place-mention place-name" href="../../places/00402/" target="_top">Погорелки</a>',
  '<a class="place-mention place-name" href="../../places/00402/" target="_top">деревни Погорелки</a>'
)
WHERE book_id = '0005';
