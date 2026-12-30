# PRIORIZA — Site oficial

Site institucional e central pública do **PRIORIZA**.

> Pessoas, não aplicativos.

## Estrutura

- `/` — apresentação do produto
- `/privacidade/` — Política de Privacidade
- `/termos/` — Termos de Uso
- `/ajuda/` — Central de Ajuda
- `/suporte/` — Suporte

O site é estático e pode ser publicado pelo GitHub Pages.

## Verificação local

Com Node.js instalado, execute na raiz do repositório:

```sh
node --test tests/site.test.cjs
```

Os testes verificam navegação, links internos e recursos, metadados, sitemap, busca da Central de Ajuda e comportamento do menu móvel. Para validar o layout visual, sirva o diretório do projeto por HTTP e abra as cinco páginas em um navegador, incluindo larguras de celular e tablet.
