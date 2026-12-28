UPDATE book_documents
SET html = replace(
  html,
  '<a href="../../churches/004/">церковь Богоявления Господа Бога и Спаса нашего Иисуса Христа</a>',
  '<span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/004/">церковь Богоявления Господа Бога и Спаса нашего Иисуса Христа</a></span>'
)
WHERE book_id = '0005';
