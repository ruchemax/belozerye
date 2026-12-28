UPDATE book_documents
SET html = replace(
  html,
  '<strong class="person-name">Пятуньки же Титова</strong>',
  '<strong class="person-name">Пятуньки</strong> же <strong class="person-name">Титова</strong>'
)
WHERE book_id = '0003';
