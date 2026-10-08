# Arquitetura

Nuxt 4 com SSR, pages finas e organização orientada a features. `app/components/ui` contém primitives sem regra de domínio; `app/components/common` contém composições reutilizáveis; `shared/api` concentra contrato e transporte HTTP. Pinia fica reservado a estado cliente entre rotas, como carrinho futuro; dados remotos não são copiados para stores por padrão.

Os layouts `storefront`, `admin` e `auth` isolam shells e permitem code splitting natural por rota. O BFF/Nitro mantém a base da API e os tokens fora do browser, cria sessões públicas e encaminha as operações administrativas autenticadas.
