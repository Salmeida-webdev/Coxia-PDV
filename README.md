# Coxia PDV · Autopeças

Sistema demonstrativo de ponto de venda, caixa e estoque para uma loja fictícia de autopeças. A interface é entregue pela Netlify; a API executa em Cloudflare Workers com dados persistidos no Cloudflare D1.

## O que está incluído

- Frente de caixa com pesquisa por descrição, SKU e código de barras, carrinho, desconto por perfil, pagamentos combinados e comprovante imprimível.
- Abertura, suprimento, sangria e fechamento do caixa com conferência separada de dinheiro, Pix e cartão.
- Catálogo com SKU, código de barras, categoria, variante, compatibilidade, preço, custo e estoque mínimo.
- Entradas e ajustes rastreáveis; o sistema bloqueia venda acima do saldo disponível.
- Devolução e cancelamento vinculados à venda original, com motivo e reposição de estoque.
- Painel, giro de produtos, alertas de reposição, vendas por período e diferenças de caixas fechados.
- Seletor de três perfis para demonstrar as permissões de operador, gerente e administrador.

## Arquitetura

- `app/index.html`: interface responsiva.
- `assets/`: imagens otimizadas de autopeças e logotipos transparentes.
- `worker/handler.mjs`: API e seed idempotente de dados fictícios.
- `drizzle/0000_schema.sql`: esquema do D1, ligado ao Worker pelo binding `DB`.
- `netlify.toml`: build estático, proxy de `/api/*` para o Worker e Edge Function com CSP baseada em nonce.
- `scripts/build-netlify.mjs`: gera o diretório `dist/site` publicado pela Netlify e o artefato `dist/coxia-pdv-api.mjs` do Worker.

A API está configurada como `coxia-pdv-api` e o D1 como `coxia-pdv-db`. A Edge Function gera um nonce por resposta e usa `strict-dynamic` para impedir execução de scripts sem autorização, incluindo scripts injetados pela plataforma de hospedagem.

## Regras iniciais

- Limite de desconto: operador 5%, gerente 15%, administrador 30%; administrador pode ajustar entre 0% e 30%.
- Qualquer perfil pode abrir e fechar o próprio caixa e registrar entrada ou saída com justificativa.
- Ajuste de saldo, devolução, cancelamento e criação de produto exigem gerente ou administrador.
- Cancelamento direto fica limitado a 24 horas; devoluções parciais preservam o histórico e recompõem apenas as unidades devolvidas.
- Pagamentos e leitura de código funcionam em modo demonstrativo; não há gateway ou cobrança real.

## Desenvolvimento

```bash
npm run build:netlify
npm run validate:netlify
```
