# Pedido de Avaliação de Músicos e Organistas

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
- Data inicial sugerida: hoje no fuso do dispositivo. Pode ser alterada.
- Encarregados regional e local em campos separados, impressos em duas linhas no único campo correspondente do modelo.
- Prévia automática de uma via; exportação PDF A4 paisagem com duas vias preenchidas.
- Validação dos campos obrigatórios, redução automática da fonte quando necessário e verificação de textos longos.
- **Refazer** pede confirmação e apaga os campos inclusive seleção e data; o formulário vazio é mantido ao recarregar.
- Dados armazenados somente no navegador (localStorage), sem envio a terceiros.
- Service worker e todos os recursos locais: funciona offline após a primeira carga bem-sucedida; também é instalável como PWA em navegadores compatíveis.

## Observações sobre o modelo e a fonte
- O arquivo `assets/modelo-musico.pdf` é exatamente o PDF fornecido, com duas vias em A4 paisagem.
- Como não foi fornecido um PDF específico de organista, `assets/modelo-organista.pdf` é uma **adaptação não oficial** do modelo de músico. Confira a validade com o Ministério antes de utilizá-lo ou substitua-o pelo modelo oficial, revisando as coordenadas e a imagem de prévia.
- PDF original não contém campos AcroForm: o preenchimento é feito por sobreposição vetorial de texto, em azul caneta (#1645A6). A fonte da interface e prévia usa Arial quando instalada. Na exportação PDF, usa-se Helvetica padrão, alternativa visualmente semelhante à Arial, pois o arquivo de fonte Arial não foi fornecido.
- A data e localidade informadas são inseridas no quadro Resultado. Não se assume que data/local de emissão no cabeçalho sejam os mesmos do teste; os campos do cabeçalho permanecem em branco. Nomes de avaliadores no quadro Resultado, aptidão e assinaturas também ficam em branco, para preenchimento manual.
- A imagem da marca foi recortada da referência enviada, pois não foi fornecido um PNG separado. Substitua `assets/logo.png` e os ícones quadrados por PNGs oficiais de alta definição quando disponíveis.
- Os símbolos musicais ♭ e ♯ são convertidos para b e #, para compatibilidade com a fonte PDF.
- Os dados do formulário ficam associados a este navegador e endereço de hospedagem. Não são sincronizados entre dispositivos; limpeza de dados do site, navegação privada ou configurações do navegador podem apagá-los. Baixe o PDF como cópia e limpe os dados quando terminar, principalmente em computadores compartilhados.
- A primeira abertura exige conexão, e alguns navegadores podem desalojar o cache offline para liberar espaço. Não utilize a página por file:// para testar persistência e PWA.

## Organização
```
index.html                 Interface e formulário
css/style.css              Visual responsivo
js/app.js                  Formulário, armazenamento, eventos e PWA
js/pdf.js                  Coordenadas, prévia e preenchimento dos PDFs
assets/                    Modelos, prévias e logotipo
vendor/pdf-lib.js           Biblioteca PDF local (MIT)
vendor/licenses/           Licenças das bibliotecas incorporadas
manifest.webmanifest       Metadados da PWA
sw.js                      Cache offline
tests/                     Roteiro de validação
```

Não existe back-end remoto: o equivalente ao back-end (armazenamento, validação e geração PDF) executa diretamente no JavaScript do navegador, porque GitHub Pages é uma hospedagem de páginas estáticas. Nenhuma informação pessoal deve ser colocada em arquivos do repositório.

Ao atualizar ativos, altere a versão de `CACHE` em `sw.js`, para que o navegador descarte a versão antiga.

## Testes
Os testes automatizados do PDF e da estratégia de cache podem ser executados com Node.js 18 ou posterior: `node tests/pdf-smoke.cjs` e `node tests/offline-smoke.cjs`. Não é necessário instalar Node.js para usar o sistema. O teste de cache é uma simulação, e o roteiro manual complementa a verificação em um navegador real.
