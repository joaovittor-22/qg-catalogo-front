# Cobertura do contrato da API

Auditoria do OpenAPI realizada em 07/10/2026. As 51 operações publicadas possuem integração no frontend/BFF. “BFF” indica uma operação de sessão ou transporte sem tela própria.

## Plataforma (9/9)

| Operação                                        | Interface                             |
| ----------------------------------------------- | ------------------------------------- |
| `GET /api/plataforma/tenants`                   | `/plataforma` e `/plataforma/tenants` |
| `POST /api/plataforma/tenants`                  | `/plataforma/tenants/novo`            |
| `GET /api/plataforma/catalogo/produtos`         | `/plataforma/catalogo/produtos`       |
| `POST /api/plataforma/catalogo/produtos`        | `/plataforma/catalogo/produtos/novo`  |
| `PUT /api/plataforma/catalogo/produtos/{id}`    | `/plataforma/catalogo/produtos/{id}`  |
| `DELETE /api/plataforma/catalogo/produtos/{id}` | lista de produtos globais             |
| `GET /api/plataforma/catalogo/categorias`       | `/plataforma/catalogo/categorias`     |
| `POST /api/plataforma/catalogo/categorias`      | formulário de categorias globais      |
| `PUT /api/plataforma/catalogo/categorias/{id}`  | formulário de categorias globais      |

## Administração da loja (31/31)

| Operações                                                         | Interface                         |
| ----------------------------------------------------------------- | --------------------------------- |
| `GET, POST /api/admin/produtos`                                   | lista e cadastro de produtos      |
| `GET, PUT /api/admin/produtos/{id}`                               | detalhe e edição de produto       |
| `PATCH /api/admin/produtos/ativacao`                              | ações em lote de produtos         |
| `POST /api/admin/produtos/previa-remocao`                         | confirmação de remoção            |
| `POST /api/admin/produtos/remocao`                                | remoção de produtos               |
| `GET, POST /api/admin/categorias`                                 | lista e cadastro de categorias    |
| `PUT /api/admin/categorias/{id}`                                  | edição de categoria               |
| `PATCH /api/admin/categorias/ativacao`                            | ações em lote de categorias       |
| `POST /api/admin/categorias/previa-remocao`                       | confirmação de remoção            |
| `POST /api/admin/categorias/remocao`                              | remoção de categorias             |
| `GET /api/admin/importar/produtos`                                | seleção de produtos globais       |
| `POST /api/admin/importar/produtos`                               | importação de produtos            |
| `GET /api/admin/importar/categorias`                              | seleção de categorias globais     |
| `POST /api/admin/importar/categorias`                             | importação de categorias          |
| `GET /api/admin/pedidos`                                          | quadro de pedidos                 |
| `GET /api/admin/pedidos/contagem`                                 | contadores do quadro              |
| `GET /api/admin/pedidos/{id}`                                     | detalhe do pedido                 |
| `PATCH /api/admin/pedidos/{id}/status`                            | mudança de etapa                  |
| `POST /api/admin/pedidos/{id}/cancelamento`                       | cancelamento                      |
| `GET /api/admin/pedidos/{id}/conferencia`                         | conferência do pedido             |
| `POST /api/admin/pedidos/{id}/conferencia`                        | confirmação de itens              |
| `POST /api/admin/pedidos/{id}/itens/{itemId}/substituto-em-falta` | substituição em falta             |
| `GET, PUT /api/admin/empresa`                                     | dados da empresa                  |
| `PATCH /api/admin/empresa/status`                                 | abrir/pausar loja                 |
| `GET, PUT /api/admin/empresa/busca`                               | tipo de comércio e loja no Google |
| `GET, POST /api/admin/empresa/faixas-entrega`                     | lista e criação de faixas         |
| `DELETE /api/admin/empresa/faixas-entrega/{id}`                   | remoção de faixa                  |

## Loja pública e autenticação (11/11)

| Operações                                              | Interface                         |
| ------------------------------------------------------ | --------------------------------- |
| `POST /api/public/{slug}/sessao`                       | BFF: inicialização segura da loja |
| `GET /api/public/{slug}/loja`                          | cabeçalho e informações da loja   |
| `GET /api/public/{slug}/categorias`                    | navegação do cardápio             |
| `GET /api/public/{slug}/produtos`                      | cardápio e busca                  |
| `GET /api/public/{slug}/produtos/{id}`                 | detalhe do produto                |
| `GET /api/public/{slug}/produtos/{id}/substitutos`     | preferências por falta            |
| `GET /api/public/{slug}/formas-pagamento`              | checkout                          |
| `POST /api/public/{slug}/pedidos`                      | envio do pedido                   |
| `GET /api/public/{slug}/pedidos/{numero}/conferencia`  | itens para conferir, sem login    |
| `POST /api/public/{slug}/pedidos/{numero}/conferencia` | resposta pronta para o cliente    |
| `POST /api/auth/login`                                 | login, via BFF e cookie HttpOnly  |
| `GET /api/auth/eu`                                     | sessão e autorização do painel    |
| `POST /api/auth/sair`                                  | encerra a sessão ao sair          |

## Limites reais do contrato

Não há operações publicadas para editar/remover tenant, remover categoria global, upload de imagem, consulta de CEP, simulação de frete, atualização de faixa, refresh token ou logout/revogação no servidor. A interface não simula essas capacidades. O logout local apaga apenas o cookie HttpOnly do BFF.

## Confirmação, entregadores e acompanhamento (12/10/2026)

Operações acrescentadas depois da auditoria acima. As rotas de `/api/entregador/**` são do app Flutter e não têm tela no web.

| Operações                                                | Interface                                    |
| -------------------------------------------------------- | -------------------------------------------- |
| `POST /api/admin/pedidos/confirmar`                      | campo "Confirmar pedido" em `/admin/pedidos` |
| `GET /api/admin/pedidos/pendentes/{numero}`              | resumo antes de confirmar                    |
| `GET, POST /api/admin/entregadores`, `PUT /{id}`         | `/admin/entregadores`                        |
| `PATCH /api/admin/entregadores/{id}/ativo`               | ativar e desativar entregador                |
| `GET /api/admin/entregadores/acesso-app`                 | código da empresa em `/admin/entregadores`   |
| `PUT /api/public/{slug}/pedidos/{numero}`                | checkout, ao editar um pedido pendente       |
| `GET /api/public/{slug}/pedidos/{numero}/acompanhamento` | `/{loja}/pedido/{numero}`                    |
| `GET /api/public/{slug}/pedidos/{numero}/rastreio`       | `/{loja}/pedido/{numero}/rastreio`           |
| `POST /api/public/{slug}/produtos/achar`                 | importar planilha em `/{loja}/listas`        |
| `POST /api/admin/pedidos/{id}/liberar-entrega`           | sem tela ainda                               |
