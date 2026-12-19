# Histórico de versões

## v5.0.0

- Removido o botão Hoje; o campo da data do teste permanece editável, com máscara DD/MM/AAAA e centralizado.
- Prévia fixa de uma única carta em qualquer tamanho de tela, sem seleção de visualização.
- Após Gerar PDF, a prévia continua em uma carta; a exportação permanece com uma página A4 paisagem e duas cartas idênticas.
- Cache e página de atualização versionados para v5.0.0.
- Mantidas as correções da V4, logomarca, data de emissão automática e dados locais.

## v4.0.0 — 18/12/2026

- Preenchimento preto confirmado nas duas vias, tanto na prévia como no PDF.
- Limpeza de prefixos dos encarregados, inclusive valores digitados ou recuperados de versões antigas.
- Emissão automática com Rio de Janeiro, dia, mês por extenso e ano da geração; mantém a data do teste independente.
- URLs versionadas, novo cache isolado por repositório e validação da versão publicada.
- Página `atualizar-v4.html` para resolver instalações com arquivos anteriores, preservando os dados.
- Identificação de v4.0.0 no rodapé, nome do PDF e metadados do PDF.
- Testes reforçados para os dois modelos, cache antigo e uso offline.

## v3.0.0 — 18/12/2026

- Nova logo CCB transparente, ampliada para 2272 × 1152 pixels, no site, ícones e cabeçalho das cartas.
- Todos os campos preenchidos em preto no PDF e na prévia.
- Nomes dos encarregados sem prefixos: regional acima do local; permitido informar apenas um.
- Cabeçalho automático: Rio de Janeiro, dia de mês de ano, conforme a data da geração no fuso do Rio de Janeiro.
- Mantém a data do teste independente, as duas vias idênticas, os dados locais e o funcionamento offline.
- Cache atualizado para v3.0.0.

## v2.0.0 — 18/12/2026

### Corrigido
- Campo de data mobile sem dependência do seletor de calendário nativo.
- Exibição em DD/MM/AAAA com máscara, teclado numérico e validação de data real.
- Exportação A4 paisagem de uma página: a mesma carta preenchida é incorporada duas vezes.
- Cache offline atualizado sem apagar os dados já salvos.

### Adicionado
- Atalho Hoje, opção de conferir a folha completa e links alternativos para abrir/baixar o PDF no celular.
- Compartilhamento PDF em aparelhos compatíveis.
- Migração da data da versão anterior, preservando os campos.
- Testes automatizados de data, formato A4, duplicação vetorial e cache.

### Mantido
- Layout, modelos de músico/organista, azul-caneta, dados locais, PWA e hospedagem GitHub Pages.
