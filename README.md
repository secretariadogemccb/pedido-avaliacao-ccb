# Pedido de Avaliação de Músicos e Organistas — v5.0.0

Aplicação web estática para preencher pedidos de avaliação para oficialização. Feita em HTML, CSS e JavaScript, sem servidor, banco de dados, npm, Maven ou dependências de rede.

## Executar no IntelliJ IDEA
1. Extraia o ZIP e abra a pasta `pedido-avaliacao-ccb` no IntelliJ IDEA.
2. Selecione `index.html` e use **Open in Browser** (servidor local do IntelliJ). A URL deve ser HTTP em localhost; não use `file://`.
3. Caso o servidor da IDE não funcione, abra o terminal nesta pasta e execute `python -m http.server 8000`. Acesse `http://localhost:8000`.
4. Selecione a categoria, preencha os dados, confira a prévia e clique em **Gerar PDF**. O navegador baixa o arquivo automaticamente.

## Hospedar no GitHub Pages
1. Crie um repositório no GitHub, por exemplo `pedido-avaliacao-ccb`.
2. Envie o **conteúdo** desta pasta para a raiz do repositório (index.html, css, js, assets, vendor, manifest.webmanifest, sw.js, .nojekyll e README.md).
3. No repositório, abra **Settings → Pages**. Em Build and deployment, selecione **Deploy from a branch**, branch `main`, diretório `/ (root)`, e salve.
4. Acesse o endereço disponibilizado pelo GitHub Pages (normalmente `https://SEU-USUARIO.github.io/pedido-avaliacao-ccb/`).
5. Faça a primeira visita com internet e aguarde a mensagem **Pronto para uso offline**.

As rotas são relativas, de modo que o projeto pode ser hospedado em um subdiretório do GitHub Pages.

## Recursos
- Seleção exclusiva de Músico ou Organista, destacada em vermelho.
- Nome, congregação, instrumento e tonalidade, ministério local, data e localidade do teste.
- Data inicial sugerida: hoje no fuso do dispositivo. Campo DD/MM/AAAA com máscara, teclado numérico no celular, validação de dias e anos bissextos ; campo único centralizado, sem botão Hoje.
- Encarregados regional e local em campos separados. Informe pelo menos um; se ambos forem preenchidos, o regional aparece na linha superior e o local na inferior, somente com os nomes. O sistema também remove prefixos eventualmente digitados ou salvos por versões antigas.
- Prévia automática de uma única carta em celulares e computadores, antes e depois de gerar o PDF. Exportação vetorial em uma única página A4 paisagem (29,7 × 21 cm), incorporando a mesma carta preenchida duas vezes, sem recorte do conteúdo nem redução de tamanho.
- O PDF baixado ou aberto pelo celular contém as mesmas duas vias. Após a geração, aparecem as opções Baixar, Abrir e, quando suportada, Compartilhar.
- Validação dos campos obrigatórios, redução automática da fonte quando necessário e verificação de textos longos.
- **Refazer** pede confirmação e apaga os campos inclusive seleção e data; o formulário vazio é mantido ao recarregar.
- Dados armazenados somente no navegador (localStorage), sem envio a terceiros. Os dados salvos na v1.0.0 são preservados; a data ISO antiga é convertida para o formato brasileiro.
- Service worker e todos os recursos locais: funciona offline após a primeira carga bem-sucedida; também é instalável como PWA em navegadores compatíveis.

## Observações sobre o modelo e a fonte
- O arquivo `assets/modelo-musico.pdf` preserva todo o formulário original fornecido, com duas vias em A4 paisagem, e substitui somente a marca antiga do cabeçalho pela nova logo.
- Como não foi fornecido um PDF específico de organista, `assets/modelo-organista.pdf` é uma **adaptação não oficial** do modelo de músico. Confira a validade com o Ministério antes de utilizá-lo ou substitua-o pelo modelo oficial, revisando as coordenadas e a imagem de prévia.
- PDF original não contém campos AcroForm: o preenchimento é feito por sobreposição vetorial de texto, em preto (#000000). A fonte da interface e prévia usa Arial quando instalada. Na exportação PDF, usa-se Helvetica padrão, alternativa visualmente semelhante à Arial, pois o arquivo de fonte Arial não foi fornecido.
- A data e localidade do teste são inseridas no quadro Resultado. No cabeçalho, o sistema preenche automaticamente **Rio de Janeiro, dia de mês de ano** usando a data civil no fuso America/Sao_Paulo no instante da geração do PDF. O mês aparece por extenso em português. As duas cartas têm a mesma emissão; a data da avaliação é independente. Nomes de avaliadores no quadro Resultado, aptidão e assinaturas ficam em branco, para preenchimento manual.
- A marca original fornecida nesta atualização foi convertida para PNG transparente e ampliada proporcionalmente para 2272 × 1152 pixels, preservando o desenho e a transparência originais. Está no cabeçalho do site, ícones PWA e nos dois modelos de documento. A ampliação não cria detalhes ausentes no original.
- Os símbolos musicais ♭ e ♯ são convertidos para b e #, para compatibilidade com a fonte PDF.
- Os dados do formulário ficam associados a este navegador e endereço de hospedagem. Não são sincronizados entre dispositivos; limpeza de dados do site, navegação privada ou configurações do navegador podem apagá-los. Baixe o PDF como cópia e limpe os dados quando terminar, principalmente em computadores compartilhados.
- A primeira abertura exige conexão, e alguns navegadores podem desalojar o cache offline para liberar espaço. Não utilize a página por file:// para testar persistência e PWA.

## Organização
```
index.html                 Interface e formulário
css/style.css              Visual responsivo
js/app.js                  Formulário, armazenamento, eventos e PWA
js/date.js                 Máscara, validação e data automática de emissão no fuso do Rio
js/pdf.js                  Coordenadas, prévia e preenchimento dos PDFs
assets/                    Modelos, prévias e logotipo
vendor/pdf-lib.js           Biblioteca PDF local (MIT)
vendor/licenses/           Licenças das bibliotecas incorporadas
manifest.webmanifest       Metadados da PWA
atualizar-v5.html           Recuperação e atualização do cache antigo
sw.js                      Cache offline
tests/                     Roteiro de validação
```

Não existe back-end remoto: o equivalente ao back-end (armazenamento, validação e geração PDF) executa diretamente no JavaScript do navegador, porque GitHub Pages é uma hospedagem de páginas estáticas. Nenhuma informação pessoal deve ser colocada em arquivos do repositório.

## Atualização da V1, V2, V3 ou V4 para V5

1. Extraia o ZIP e copie **o conteúdo da pasta `pedido-avaliacao-ccb`** para a raiz do repositório existente. Substitua os arquivos antigos, inclusive `index.html`, `sw.js`, `manifest.webmanifest` e tudo em `js/` e `assets/`.
2. Aguarde até o GitHub Pages concluir a publicação.
3. Com internet, abra o endereço do site acrescentando `atualizar-v5.html` no final. Por exemplo: `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/atualizar-v5.html`.
4. Clique em **Atualizar agora**. O sistema verifica se a hospedagem já publicou a V5, desregistra o cache antigo deste repositório e reabre a página atual, sem apagar os dados do formulário em localStorage.
5. Confira o rodapé **v5.0.0**. Ao gerar um novo PDF, o nome do arquivo termina em `-2-vias-v5.0.0.pdf`. Não reutilize um PDF baixado anteriormente. Se necessário, feche outras abas do aplicativo e reabra.

A V5 mantém URLs de recursos versionadas, cache separado por repositório, verificação do HTML antes da ativação do cache e uma página de recuperação para instalações que ainda exibem a versão antiga. A data de emissão é calculada no instante da geração e o texto vem em preto, inclusive quando os dados antigos dos encarregados contêm os prefixos "Regional:" ou "Local:".



## Testes
Os testes automatizados da data, do PDF, do formulário e da estratégia de cache podem ser executados com Node.js 18 ou posterior: `node tests/date-smoke.cjs`, `node tests/pdf-smoke.cjs`, `node tests/app-smoke.cjs` e `node tests/offline-smoke.cjs`. O teste do PDF confere o tamanho da página e verifica que as duas cartas são desenhadas a partir do mesmo objeto vetorial. Não é necessário instalar Node.js para usar o sistema. Os testes do formulário e de cache são simulações, e o roteiro manual complementa a verificação em um navegador real.

## Impressão
Abra o PDF e configure papel A4, orientação paisagem, tamanho real (100%) e apenas uma cópia. As duas cartas já estão na mesma folha. Não selecione a opção de imprimir várias páginas por folha.
