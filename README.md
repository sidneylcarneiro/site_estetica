# Lumière Estética Avançada — Landing Page

Landing page institucional e de conversão (página única) para o nicho de **clínica de estética avançada e bem-estar**, construída como peça de portfólio. Foco em carregamento instantâneo em 4G/mobile, visual clean em tons neutros e conversão via WhatsApp.

> ⚠️ **Conteúdo fictício**: marca, endereço, telefone, depoimentos e redes sociais são exemplos. Substitua antes de qualquer uso comercial.

## 🎯 Objetivo de negócio

- **Meta primária:** agendamento de avaliação pelo WhatsApp, com mensagem pré-preenchida por procedimento (`data-procedure`).
- **Meta secundária:** formulário leve (nome, WhatsApp, procedimento, mensagem) que valida no cliente e abre o WhatsApp já com a mensagem montada.
- **Público:** tráfego mobile (Instagram Ads / bio) → mobile-first real (360px).

## 🧱 Stack

| Camada | Escolha |
|---|---|
| Marcação | HTML5 semântico, acessível (`aria-*`, skip link, foco visível) |
| Estilos | CSS próprio com design tokens (`:root`) + componentes; **sem Tailwind CDN** (ver decisão abaixo) |
| Comportamento | JavaScript vanilla, **ES Modules** (`type="module"`), sem dependências |
| Ícones | Sprite SVG inline (`<use>`) — zero requisições extras |
| Fontes | Google Fonts (Playfair Display + Plus Jakarta Sans), `preconnect` + `preload` |
| Imagens | `.webp` com `width`/`height` explícitos |
| Hospedagem | Estática gratuita (GitHub Pages com workflow pronto; compatível com Vercel/Netlify) |

### Decisão de arquitetura: por que não usamos Tailwind via CDN

O `cdn.tailwindcss.com` é um **compilador JIT em runtime**: baixa ~100 KB de JS, compila o CSS no navegador (FOUC + piora de LCP) e exige um `<script>` inline com `tailwind.config`, o que **conflita com duas diretrizes deste projeto** (zero JS inline e CSP sem `'unsafe-inline'`). Como não há etapa de build (projeto 100% estático, sem `node_modules`), a solução foi manter as classes utilitárias/componentes em `src/styles/main.css` com os mesmos tokens de cor e tipografia. Resultado: CSP estrita (`script-src 'self'`), nenhum JS de terceiros e controle total do CSS crítico.

## 📁 Estrutura

```
.
├── .github/workflows/deploy.yml   # Deploy automático no GitHub Pages
├── .gitignore
├── .clinerules                    # Regras persistentes de arquitetura/estilo
├── README.md
├── index.html                     # Documento único (SEO + JSON-LD + todo o conteúdo)
└── src/
    ├── assets/
    │   ├── images/                # hero-clinica.webp, ambiente-clinica.webp, og-image.webp
    │   └── icons/                 # favicon.svg
    ├── styles/
    │   └── main.css               # Tokens, reset, layout, componentes, animações
    └── scripts/
        ├── main.js                # Orquestração dos módulos + reveal on scroll
        ├── navigation.js          # Drawer mobile (focus trap), header no scroll, seção ativa
        ├── faq.js                 # Acordeão acessível (aria-expanded/aria-hidden)
        └── whatsapp.js            # URLs wa.me seguras + validação do formulário
```

## 📱 Seções da página

1. **Header fixo/translúcido** — logotipo tipográfico, navegação âncora, CTA “Agendar Avaliação” e menu drawer no mobile.
2. **Hero** — headline orientada a benefício, subheadline, CTA WhatsApp + CTA secundário, 3 selos de autoridade e imagem `eager` + `fetchpriority="high"`.
3. **Procedimentos** — 6 cards (Harmonização Facial Natural, Bioestimuladores de Colágeno, Toxina Botulínica Preventiva, Limpeza de Pele Profunda & Peeling, Drenagem Linfática Pós-Operatória, Laser Lavieen) com descrição, indicação e link “Agendar este procedimento” já contextualizado.
4. **A Clínica** — 3 pilares (atendimento humanizado, equipamentos de ponta, protocolos sem exageros) + foto do ambiente (`loading="lazy"`).
5. **Depoimentos** — 3 relatos com estrelas (`role="img"` + `aria-label`), sem fotos de antes/depois.
6. **FAQ** — 5 perguntas em acordeão acessível (um aberto por vez, navegação por setas/Home/End).
7. **Contato** — formulário validado + endereço, horários e rota (link para Google Maps, sem iframe de terceiros).
8. **Rodapé** — navegação, contatos, redes, aviso legal e créditos.
9. **Botão flutuante do WhatsApp** — acesso permanente à conversão.

## 🎨 Design tokens

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#FAF8F5` | Fundo principal (areia suave) |
| `--color-surface` | `#FFFFFF` | Cards e superfícies |
| `--color-border` | `#EAE4DC` | Bordas sutis |
| `--color-ink` | `#2C2623` | Texto principal |
| `--color-ink-soft` | `#6E655F` | Texto secundário (contraste AA sobre bg e surface) |
| `--color-accent` | `#8C6D53` | CTA principal (hover `#735842`) |
| `--color-whatsapp` | `#1F7A4C` | CTA/botão flutuante do WhatsApp |

Tipografia: `--font-heading: "Playfair Display"` (títulos, com itálico de destaque) e `--font-body: "Plus Jakarta Sans"` (texto), com `clamp()` para escala fluida.

## 🔒 Segurança front-end

- **XSS:** nenhum `innerHTML`/`insertAdjacentHTML`; mensagens montadas com `textContent` e `encodeURIComponent`. Nome de procedimento passa por allowlist de caracteres e limite de 80 chars; texto livre por remoção de caracteres de controle e limite de 500 chars.
- **Links externos:** sempre `target="_blank" rel="noopener noreferrer"` (verificado em todos os 12 links `wa.me`, Maps e redes).
- **Formulário:** `required`, `pattern`, `maxlength`, `inputmode`, honeypot off-screen (com `aria-hidden="true"` e `tabindex="-1"`), validação em JS com `aria-invalid` e foco no primeiro campo inválido. Bot que preenche o honeypot é ignorado em silêncio.
- **CSP:** `default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action 'self'` — **sem `'unsafe-inline'`**.
- **Segredos:** nada de chave de API no repositório. Se for usar Web3Forms/Formspree, coloque a chave em variável de build/secret e mantenha o fallback via WhatsApp.

## ⚡ Performance e SEO

- Único HTML, um CSS e quatro módulos JS (`~3 KB` cada), sem bibliotecas.
- Imagens `.webp` (hero 4,6 KB / ambiente 3,1 KB / OG 14 KB) com `width`/`height` → sem CLS.
- `loading="eager"` + `fetchpriority="high"` apenas no hero; `loading="lazy"` + `decoding="async"` no restante.
- Fontes com `preconnect` (incluindo `crossorigin`) e `preload` do CSS; `display=swap`.
- SEO: `title`, `description`, `canonical`, Open Graph completo (com `og:image` 1200×630), Twitter Card, `theme-color` e JSON-LD `HealthAndBeautyBusiness` (endereço, geo, horários e catálogo com os 6 serviços).
- Acessibilidade: skip link, foco visível, `aria-expanded`/`aria-controls`/`aria-hidden` no acordeão e no drawer, focus trap no drawer, `role="status"` + `aria-live` no retorno do formulário, `prefers-reduced-motion` respeitado.

## 🛠️ Rodando localmente

Por usar ES Modules, é necessário servir via HTTP (abrir `file://` bloqueia `import`):

```bash
# opção 1 — Python (já disponível na maioria dos sistemas)
python3 -m http.server 8123
# abra http://127.0.0.1:8123

# opção 2 — Node
npx serve .
```

## 🚀 Deploy

- **GitHub Pages:** o workflow `.github/workflows/deploy.yml` publica a raiz do repositório a cada push em `main`. Em *Settings → Pages*, selecione **Source: GitHub Actions**.
- **Vercel / Netlify:** projeto estático, sem build command (output = raiz). Recomendado adicionar o header `Content-Security-Policy` (a versão em `<meta>` não cobre `frame-ancestors`) e cache longo para `/src/assets`.

## 🔧 O que trocar antes de publicar

| Item | Onde |
|---|---|
| Número do WhatsApp | `WHATSAPP_PHONE` em `src/scripts/whatsapp.js` + `href` estáticos do `index.html` (buscar `wa.me/5511999998888`) |
| Domínio | já aponta para `https://sidneylcarneiro.github.io/site_estetica/` em `canonical`, `og:url`, `og:image`/`twitter:image` e JSON-LD (`@id`, `url`, `image`) — troque se usar domínio próprio |
| Endereço, horários, e-mail | seção `#contato`, rodapé e JSON-LD |
| Depoimentos | seção `#depoimentos` |
| Redes sociais | `href` dos ícones do rodapé (hoje apontam para as home pages das plataformas) |
| Imagens | substituir os `.webp` em `src/assets/images/` mantendo os mesmos nomes (ou atualizar `width`/`height`) |

## 🧪 Validações executadas

- HTML: tags balanceadas, IDs únicos, `aria-controls`/`label for` sem órfãos, zero `style=`/`on*`/`<script>` inline.
- Imagens: todas com `alt`, `width`, `height`, `loading` e arquivo existente.
- Links: 12 `wa.me` (nenhum com `+` no número) + Maps/redes — todos com `rel="noopener noreferrer"`.
- Runtime (Chromium headless, 390px e 1280px): console sem erros de JS nem violações de CSP.
- Comportamento (teste de integração via iframe): reescrita dos links por `data-procedure`, FAQ exclusivo, drawer com foco inicial/trap/restauração, submit inválido bloqueado, submit válido gerando `wa.me` codificado, honeypot ignorando bots e reveal on scroll.

## 🧭 Próximos passos sugeridos

- Adicionar `FAQPage` JSON-LD (rich results) e `robots.txt`/`sitemap.xml`.
- Trocar as imagens ilustrativas por fotos reais otimizadas (mesma proporção) e um `og-image` com a marca final.
- Plugar Web3Forms/Formspree (via `fetch` com chave em secret) mantendo o WhatsApp como caminho principal.

## 📌 Comandos Git (Conventional Commits)

Estado atual do repositório: `git init -b main` já executado, sem commits. A sequência abaixo cria o histórico semântico em commits atômicos e não vazios (o `index.html` já está íntegro, por isso ele entra em um único commit de UI/conteúdo):

```bash
git init -b main   # já executado neste projeto

# 1. estrutura, documentação e CI
git add .gitignore .clinerules README.md .github src/assets/icons
git commit -m "chore: init project structure, gitignore and architecture docs"

# 2. base HTML semântica + SEO/OG/Schema + design tokens + assets webp
git add index.html src/styles/main.css src/assets/images
git commit -m "feat(ui): add semantic html, seo head, design tokens and landing sections"

# 3. comportamento modular
git add src/scripts
git commit -m "feat(scripts): implement modular navigation, faq toggle and whatsapp builder"

git remote add origin <url-do-repositorio>
git push -u origin main
```

Sequência granular usada durante a construção (referência, caso queira versionar incrementalmente em mudanças futuras):

```text
chore: init project structure, gitignore and architecture docs
feat(seo): add semantic html head, meta tags, open graph and schema
feat(ui): implement responsive header and hero section
feat(sections): add treatments grid, differentials and testimonials
feat(sections): add accessible faq accordion and footer
feat(scripts): implement modular navigation, faq toggle and whatsapp builder
perf(assets): optimize images to webp and configure lazy loading
docs: update readme with live demo link and project overview
```

## 📄 Licença

Projeto de demonstração para portfólio — conteúdo e marca fictícios.

