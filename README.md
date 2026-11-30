# PRÁTIKO — tema Shopify

Tema Online Store 2.0 da PRÁTIKO — *soluções práticas para o teu dia a dia*.
Escrito em português europeu, com preços em euros (EUR), CSS próprio e JavaScript mínimo,
sem bibliotecas externas.

Este repositório está ligado ao tema da loja: cada commit no `main` é sincronizado com o
tema na Shopify. Nada é publicado na loja sem autorização.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `layout/theme.liquid` | Esqueleto de todas as páginas: SEO, fontes, cores, cabeçalho, rodapé e avisos. |
| `config/settings_schema.json` | Definições globais (cores, tipografia, logótipo, redes sociais, notas de loja). |
| `config/settings_data.json` | Valores guardados das definições globais. |
| `templates/*.json` | Templates JSON: `index`, `collection`, `product`, `cart`, `page`, `page.about`, `page.contact`, `search`, `404`. |
| `sections/*.liquid` | Secções editáveis no editor de tema (cada uma com o seu `schema`). |
| `snippets/` | Partes reutilizáveis: cartão de produto, preço, ícones, paginação, redes sociais. |
| `assets/base.css` | Todo o estilo do tema. |
| `assets/theme.js` | Variantes, carrinho por Ajax e galeria. |
| `locales/pt-PT.default.json` | Textos de interface (botões, carrinho, pesquisa, mensagens). |

### Secções incluídas

- **Barra de anúncio** e **Cabeçalho** (menu, pesquisa, conta, carrinho, menu móvel).
- **Destaque principal** (hero com imagem e destaques).
- **Grelha de categorias** (blocos com coleção, imagem e título).
- **Produtos em destaque** (coleção + número de produtos).
- **Faixa de benefícios** (envio, devoluções, apoio — blocos com ícone).
- **Como funciona** (3 passos).
- **Newsletter** (formulário nativo da Shopify).
- **Texto com imagem**.
- **Coleção** (filtros por categoria, ordenação por preço, paginação, estado vazio).
- **Produto** (galeria, variantes, quantidade, compra, acordeões, dados estruturados).
- **Produtos relacionados**, **Carrinho**, **Página**, **Pesquisa**, **404**, **Formulário de contacto**.
- **Rodapé** (menus, texto, contactos, redes sociais, métodos de pagamento).

## Editar no editor de tema

1. Na Shopify: **Loja online → Temas → Personalizar**.
2. **Definições do tema** (ícone de engrenagem) — cores, tipografia, logótipo, favicon,
   redes sociais, email de apoio e notas de envio/devolução.
3. Na página inicial, adiciona ou reordena secções e preenche os blocos:
   nas **categorias** escolhe uma coleção por bloco; em **produtos em destaque** escolhe a coleção.
4. Na **coleção**, os filtros de categoria são blocos: adiciona um bloco por coleção.
   A ordenação usa as opções nativas da Shopify (preço crescente/decrescente, novidades, etc.).
5. No **produto**, os acordeões são blocos: `Descrição` (usa a descrição do produto),
   `Características` (uma por linha) e `Texto livre` (envio/devoluções).

## Páginas a criar

Em **Loja online → Páginas**, cria estas páginas e escolhe o template indicado:

| Página | Template |
| --- | --- |
| Sobre | `page.about` |
| Contacto | `page.contact` |
| Política de Privacidade | `page` (predefinido) |
| Termos e Condições | `page` (predefinido) |
| Envios e Devoluções | `page` (predefinido) |

O texto legal é escrito no conteúdo de cada página, no painel da Shopify. Os modelos não
inventam condições comerciais.

## Menus recomendados

- **main-menu**: Início, todas as categorias (ou as principais), Sobre, Contacto.
- **footer**: Sobre, Contacto, Política de Privacidade, Termos, Envios e Devoluções.

O rodapé usa o menu de informação legal definido nas definições da secção **Rodapé**.

## Notas técnicas

- **Variantes**: seletores em pastilhas; sem JavaScript, a página mostra ligações para cada variante.
- **Carrinho**: quantidades e remoção atualizadas por Ajax (`/cart/change.js`) com Section
  Rendering API; há sempre um envio de formulário clássico como alternativa.
- **Preços**: `money`, moeda da loja (EUR). O preço comparativo aparece riscado com etiqueta de promoção.
- **Acessibilidade**: ligação para saltar para o conteúdo, foco visível, contraste de texto,
  `aria-label` nos ícones e `alt` nas imagens do tema.
- **SEO**: título e meta descrição por página, Open Graph, `Organization` e `Product` (JSON-LD com
  preço, moeda, disponibilidade e vendedor).
- **Imagens**: todas usam `image_url` com larguras responsivas e `loading="lazy"` (exceto a principal).

## Validação

Antes de cada envio, os ficheiros são verificados localmente: JSON de templates, definições e
traduções; `schema` de cada secção; referências entre templates, secções e snippets; chaves de
tradução; IDs de definições; e equilíbrio das etiquetas Liquid.

A validação final na Shopify deve ser feita com **Pré-visualizar** ou duplicando o tema, antes de
publicar. Este repositório não publica nada automaticamente.
