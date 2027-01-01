# Release

## Preparação

1. Use Node.js 22 e pnpm fixado no `package.json`.
2. Configure `NUXT_API_BASE`, `NUXT_STOREFRONT_ALIAS` e `NUXT_STOREFRONT_TENANT` no ambiente.
3. Execute `pnpm install --frozen-lockfile`.
4. Execute `pnpm lint`, `pnpm typecheck`, `pnpm test:run` e `pnpm build`.

## Deploy

- Publique a saída Nuxt/Nitro em um runtime Node compatível.
- Não exponha `NUXT_API_BASE` como variável pública.
- Configure HTTPS, health check HTTP e os secrets na plataforma, nunca no repositório.

## Smoke tests

- A home e uma loja válida abrem sem erro de hidratação.
- Catálogo e imagem/placeholder renderizam; busca e categorias respondem.
- Carrinho persiste somente para a loja atual e checkout abre.
- Login funciona; `/admin` exige sessão e uma consulta administrativa responde.
- Criação de pedido deve ser validada apenas em ambiente seguro para transações.

## Pós-deploy e rollback

- Verifique erros 4xx/5xx, latência do BFF e carregamento no mobile.
- Em regressão, restaure o artefato frontend anterior e as variáveis daquela versão.
- Mudanças de banco/API são responsabilidade do backend; confirme compatibilidade antes de promover.

## Deploy

O app roda na VPS como serviço systemd (`cardapio-web`) na porta 3100, atrás
do nginx com TLS em `pediumercado.com.br` (principal) e `cardapio-web.boranerd.com.br`,
que continua abrindo para não quebrar links já enviados. `www.pediumercado.com.br` leva ao
endereço sem www. O endereço principal fica em `NUXT_PUBLIC_SITE_URL`
(`/opt/cardapio-web/cardapio-web.env`): é o que vai no canonical, no sitemap e no robots.txt.

Não é site estático: as rotas em `server/api/` (o BFF que guarda o token em
cookie httpOnly) exigem o servidor Nitro.

### Automático

`.github/workflows/cd.yml` publica a cada push em `main`: roda lint, tipos e
testes de novo, builda, envia o `.output` e reinicia o serviço. Se o health
check não passar em 90s, volta para a versão anterior.

Secrets necessários em Settings > Secrets and variables > Actions:

| Secret        | Valor                                  |
| ------------- | -------------------------------------- |
| `VPS_HOST`    | endereço do servidor (não versionar)   |
| `VPS_USER`    | `root`                                 |
| `VPS_SSH_KEY` | chave privada de deploy, com BEGIN/END |
| `WEB_DOMINIO` | `pediumercado.com.br`                  |
| `API_BASE`    | opcional; padrão é a API de produção   |

### Na mão

```bash
pnpm build
tar -czf web.tar.gz -C .output .
scp web.tar.gz root@VPS:/opt/cardapio-web/
ssh root@VPS 'cd /opt/cardapio-web && rm -rf anterior && mv atual anterior \
  && mkdir atual && tar -xzf web.tar.gz -C atual && systemctl restart cardapio-web'
```

### Operação

```bash
systemctl status cardapio-web
journalctl -u cardapio-web -f
tail -f /var/log/cardapio-web.log
```

As variáveis de ambiente ficam em `/opt/cardapio-web/cardapio-web.env`.
