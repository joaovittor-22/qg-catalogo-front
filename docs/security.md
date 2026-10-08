# Segurança

## Resolvido no frontend/BFF

- JWT administrativo armazenado apenas em cookie `HttpOnly`, `SameSite=Lax` e `Secure` em produção.
- Base da API restrita ao runtime privado do Nuxt.
- Redirect após login aceita somente caminhos internos.
- Carrinho isolado por slug; troca de tenant limpa o estado em memória antes de hidratar.
- URLs externas de WhatsApp são limitadas aos hosts esperados.
- Sem `v-html`, logs de credenciais ou dados comerciais embutidos no código.
- Headers de proteção contra MIME sniffing, framing, referrer excessivo e APIs sensíveis.
- Erros exibidos ao usuário são genéricos; detalhes internos permanecem no servidor.

## Depende do backend

- Autorização, isolamento multi-tenant, validação de preços/totais, rate limiting e idempotência.
- Política de renovação/revogação de sessão e proteção adicional contra CSRF.
- Validação e armazenamento seguro de arquivos caso endpoints de upload sejam adicionados.

## Depende da infraestrutura

- HTTPS obrigatório, HSTS, CSP compatível com os assets do ambiente e rotação de secrets.
- CORS limitado às origens oficiais, observabilidade e retenção segura de logs.

## Pendente

- Confirmar com a API a política formal de CSRF e expiração de sessões.
- Executar auditoria de dependências e DAST no pipeline de release do ambiente.
