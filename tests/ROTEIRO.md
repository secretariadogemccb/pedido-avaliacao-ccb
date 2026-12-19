# Roteiro de testes
- Abrir o sistema em localhost; conferir se o logo surge, não há console de erros e a data inicial é hoje.
- Selecionar Músico e Organista; verificar a cor vermelha e a mudança do título da prévia.
- Preencher todos os campos com acentos e gerar o PDF. Abrir o arquivo e conferir as duas vias, nomes nos campos correspondentes e letras pretas.
- Recarregar a página; conferir a restauração dos dados.
- Após a indicação "Pronto para uso offline", simular offline no DevTools, recarregar a página e gerar o PDF novamente.
- Testar campo obrigatório vazio e texto muito longo; o PDF não pode ser gerado silenciosamente com dados ausentes ou cortados.
- Clicar em Refazer, cancelar uma vez; clicar novamente e confirmar. Verificar que todos os campos estão em branco e permanecem assim após recarregar.
- Verificar em modo mobile de 375px que os campos e botões cabem na tela sem rolagem horizontal.

## V2.0.0
- Em uma tela de 320px ou 375px, o campo de data deve caber por completo, sem ultrapassar as bordas.
- Digitar oito algarismos e conferir a máscara DD/MM/AAAA. Apagar e editar no meio da data; rejeitar 31/02/2026 e aceitar 29/02/2028.
- Em instalação anterior, conferir a recuperação de uma data ISO salva pela v1 e sua conversão para DD/MM/AAAA.
- Conferir a prévia de uma carta e as duas vias idênticas no PDF.
- Após exportar em um celular, abrir o arquivo pelo link Abrir PDF e conferir que ele tem exatamente uma página A4 paisagem e duas cartas. Testar Baixar e Compartilhar (quando o navegador oferecer suporte).

## V3.0.0
- Conferir a nova marca sem fundo no cabeçalho do site e sua reprodução nas duas cartas.
- Preencher ambos os encarregados: somente os nomes aparecem, regional acima do local. Testar também um único encarregado e bloquear a exportação sem nenhum dos dois.
- Confirmar que a emissão automática usa Rio de Janeiro e a data civil atual do Rio de Janeiro, com mês por extenso, independentemente da data do teste.
- Conferir a cor preta na prévia e no PDF.
- Recarregar no modo offline após a primeira visita e gerar novamente; preservar os dados da versão anterior.


## V4.0.0
- Publicar sobre a versão anterior, abrir atualizar-v4.html e clicar em Atualizar agora.
- Confirmar o rodapé v4.0.0 e os dados salvos anteriores.
- Digitar "Regional: Pedro dos Santos" e "Local: Marcos Pereira"; conferir apenas os nomes no PDF, ambos em preto.
- Gerar os dois tipos com data do teste diferente da data do dia; verificar o cabeçalho Rio de Janeiro, dia de mês por extenso de ano.
- Conferir que o PDF recém-gerado termina em -2-vias-v4.0.0.pdf, em vez de abrir um download antigo.
- Após aparecer "Pronto para uso offline", desligar a rede e carregar/gerar novamente.

## V5.0.0
- Confirmar que a data do teste aparece sozinha e centralizada, sem botão Hoje.
- Confirmar que não existem botões Uma carta ou Folha A4 na prévia.
- Preencher o formulário, gerar o PDF e confirmar que a prévia permanece em uma única carta.
- Abrir o PDF e confirmar uma folha A4 paisagem contendo duas cartas idênticas.
- Atualizar com atualizar-v5.html e conferir rodapé v5.0.0 e os dados anteriores.
