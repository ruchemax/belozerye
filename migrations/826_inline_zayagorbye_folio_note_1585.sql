UPDATE book_documents
SET html = replace(
  replace(
    html,
    '<sup><a href="#zayagorbye-note">х)</a></sup>',
    ' [В рукописи количество десятин не указано.]'
  ),
  '<p class="record-prose"><small id="zayagorbye-note">х) В рукописи количество десятин не указано.</small></p>' || char(10),
  ''
)
WHERE book_id = '0003';
