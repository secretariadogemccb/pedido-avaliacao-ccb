# Roteiro de testes
- Abrir o sistema em localhost; conferir se o logo surge, não há console de erros e a data inicial é hoje.
- Selecionar Músico e Organista; verificar a cor vermelha e a mudança do título da prévia.
- Preencher todos os campos com acentos e gerar o PDF. Abrir o arquivo e conferir as duas vias, nomes nos campos correspondentes e azul caneta.
- Recarregar a página; conferir a restauração dos dados.
- Após a indicação "Pronto para uso offline", simular offline no DevTools, recarregar a página e gerar o PDF novamente.
- Testar campo obrigatório vazio e texto muito longo; o PDF não pode ser gerado silenciosamente com dados ausentes ou cortados.
- Clicar em Refazer, cancelar uma vez; clicar novamente e confirmar. Verificar que todos os campos estão em branco e permanecem assim após recarregar.
- Verificar em modo mobile de 375px que os campos e botões cabem na tela sem rolagem horizontal.
