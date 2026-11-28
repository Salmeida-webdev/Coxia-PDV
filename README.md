# Coxia PDV · Autopeças

Sistema demonstrativo de ponto de venda, caixa e estoque para uma loja fictícia de autopeças. A interface é entregue pela Netlify; a API executa em Cloudflare Workers com dados persistidos no Cloudflare D1.

## O que dá para explorar

- Frente de caixa com pesquisa por descrição, SKU e código de barras, carrinho, quantidade, desconto por perfil, pagamentos combinados e comprovante imprimível.
- Abertura, suprimento, sangria e fechamento do caixa com conferência separada de dinheiro, Pix e cartão.
- Produtos com SKU, código de barras, categoria, variante, compatibilidade, preço, custo e estoque mínimo.
- Entradas e ajustes rastreáveis; o sistema bloqueia venda acima do saldo disponível.
- Devolução e cancelamento vinculados à venda original, com motivo e reposição de estoque.
- Painel, giro de produtos, alertas de reposição, vendas por período e diferenças dos caixas fechados.
- Seletor de três perfis de demonstração para percorrer as permissões de operador, gerente e administrador.

## Regras do ambiente de demonstração

- Limites iniciais de desconto: operador 5%, gerente 15% e administrador 30%; administrador pode ajustá-los entre 0% e 30%.
- Qualquer perfil pode abrir e fechar o próprio caixa e registrar entrada ou saída com justificativa.
- Ajuste de saldo, devolução, cancelamento e criação de produto exigem gerente ou administrador.
- Cancelamento direto fica limitado a 24 horas; devoluções parciais preservam o histórico e só recompõem as unidades devolvidas.
- Pagamentos e leitor de código são simulados. O fluxo não chama gateway, adquirente ou API externa de pagamento.

## Arquitetura e publicação

- `app/index.html` contém a interface responsiva.
- `assets/` guarda as imagens otimizadas e exclusivas das peças e os logotipos PNG transparentes.
- `worker/handler.mjs` implementa as operações da API e o seed idempotente dos dados fictícios.
- `drizzle/0000_schema.sql` define o banco; o Worker usa o binding D1 `DB`.
- `netlify.toml` configura o build estático, o proxy `/api/*` para o Worker e a Edge Function de CSP com nonce por resposta.

O Worker da API está configurado como `coxia-pdv-api` com a base D1 `coxia-pdv-db`. A Edge Function define `script-src` com nonce e `strict-dynamic` para bloquear scripts injetados sem autorização, incluindo o selo de atribuição da hospedagem.

## Desenvolvimento

```bash
npm run build:netlify
npm run validate:netlify
```

O diretório publicado é `dist/site`. O artefato `dist/coxia-pdv-api.mjs` é a entrada isolada do Worker Cloudflare; não é enviado como arquivo público da Netlify.
