# Shopify-

Repositório para sincronizar o tema da loja Shopify com o GitHub.

## Para que serve

A Shopify conecta um tema do painel (Loja virtual → Temas → menu do tema → conectar ao GitHub) a um repositório e a um branch. Este repositório já tem o branch `main` criado, então a conexão pode ser feita.

## Estrutura mínima de tema

- `layout/theme.liquid` — o esqueleto de todas as páginas
- `config/settings_schema.json` — informações do tema no editor
- `templates/index.json` — a página inicial
- `sections/hello-world.liquid` — uma seção simples de boas-vindas

Quando a loja for conectada, a Shopify envia os arquivos do tema real para este repositório e substitui este esqueleto.

## Próximo passo

Baixar o tema da loja (Loja virtual → Temas → "..." → Baixar arquivo do tema), descompactar e enviar os arquivos aqui, ou conectar o tema pelo painel da Shopify.
