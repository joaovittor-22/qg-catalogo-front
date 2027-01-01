# Pediu Mercado — roteiro de testes pelas telas

Como entrar com cada perfil e testar cada feature pela interface, usando a loja de demonstração. Os prints de cada passo estão em [`doc_telas/`](doc_telas/README.md).

> Mantenha este arquivo e o `doc_telas` em dia: toda feature nova ou tela alterada entra aqui e ganha print (ver `CLAUDE.md`).

## Sumário

1. [Preparar o ambiente](#1-preparar-o-ambiente)
2. [Acessos da demonstração](#2-acessos-da-demonstração)
3. [Cliente: fazer um pedido](#3-cliente-fazer-um-pedido)
4. [Loja: confirmar e gerenciar o pedido](#4-loja-confirmar-e-gerenciar-o-pedido)
5. [Entregador: app de entregas](#5-entregador-app-de-entregas)
6. [Acompanhar a entrega (cliente e painel)](#6-acompanhar-a-entrega-cliente-e-painel)
7. [Atendente](#7-atendente)
8. [Admin da loja: cadastros e configurações](#8-admin-da-loja-cadastros-e-configurações)
9. [Plano, limite de pedidos e pagamentos](#9-plano-limite-de-pedidos-e-pagamentos)
10. [Super admin (plataforma)](#10-super-admin-plataforma)
11. [Conta: cadastro do lojista, senha e termos](#11-conta-cadastro-do-lojista-senha-e-termos)
12. [Roteiro rápido de ponta a ponta](#12-roteiro-rápido-de-ponta-a-ponta)
13. [Testes automáticos (e2e)](#13-testes-automáticos-e2e)

---

## 1. Preparar o ambiente

| Peça                                  | Como subir                                                                                                                        | Endereço                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| API (`back/`)                         | `mvn spring-boot:run` com `SPRING_PROFILES_ACTIVE=dev` e `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_SENHA` (ver `back/README.md`) | `http://localhost:8080` (Swagger em `/swagger-ui.html`) |
| Web (`cardapio-web/`)                 | `NUXT_API_BASE=http://localhost:8080 pnpm dev`                                                                                    | `http://localhost:3000`                                 |
| App do entregador (`entregador-app/`) | `flutter run --dart-define=MOCK=false` (emulador Android: a API local é `http://10.0.2.2:8080`)                                   | —                                                       |

Para testar a contratação de planos sem cobrar ninguém, suba a API com `BILLING_PROVEDOR=simulado`. Com `EMAIL_PROVEDOR=log` (padrão) os e-mails, inclusive o link de redefinição de senha e o código de entrada dos admins, aparecem no log da API. Para não procurar o código a cada entrada, suba a API com `LOGIN_CODIGO_DE_TESTE=246810` (ela não sobe com isso se o e-mail for de verdade).

### Criar a loja de demonstração

Com a API no ar, rode uma vez:

```bash
cd back
PLATAFORMA_EMAIL=<BOOTSTRAP_ADMIN_EMAIL> PLATAFORMA_SENHA=<BOOTSTRAP_ADMIN_SENHA> CODIGO_LOGIN=246810 \
  python3 ops/demo/criar-demo.py
```

O script ([`back/ops/demo/criar-demo.py`](../back/ops/demo/criar-demo.py)) usa só a API e pode rodar de novo. Ele cria ou completa:

- a loja **Mercado Demonstração** (`mercado-demo`), aberta todos os dias, com pedido mínimo de R$ 20, retirada no local e Pix, dinheiro, crédito e débito;
- 8 produtos em 3 categorias;
- os ícones das seções ligados, a seção própria _Hora do café_, 3 banners (dois do carrossel e a capa do Natal) e 2 cupons (R$ 10 acima de R$ 79 e R$ 30 acima de R$ 199). As seções e a capa só aparecem com 25 produtos ou mais à venda: importe mais do catálogo global;
- o entregador **Carlos Moto** e a atendente **Carla Mendes**;
- três pedidos novos a cada execução: um **novo** (já confirmado, com um item que tem troca escolhida, para treinar _Substituto também em falta_), um **pronto para entrega** (em separação, aparece na fila do app) e um **pendente** (para treinar a confirmação pelo número).

No fim ele imprime o código da empresa, os números dos pedidos e o link do cliente do pedido pendente.

Fora de `localhost` o script pede `--confirmar`, porque a loja demo fica pública no cardápio. Em produção, não rode.

## 2. Acessos da demonstração

| Perfil                 | Onde entra                                       | Credenciais                                                                                                      |
| ---------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **Super admin**        | `/login`, aba **Lojista** → cai em `/plataforma` | `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_SENHA` da API                                                         |
| **Admin da loja demo** | `/login`, aba **Lojista** → `/admin`             | `loja@local.dev` / `Senha-12345`                                                                                 |
| **Atendente**          | `/login`, aba **Atendente**                      | Código da empresa (impresso pelo script e em _Admin → Atendentes_) · usuário `carla.caixa` · senha `Senha-12345` |
| **Entregador**         | App do entregador                                | Empresa: o mesmo código (ou `mercado-demo`) · acesso: `carlos` · senha `Segredo-123`                             |
| **Cliente**            | `/mercado-demo`                                  | Não faz login: informa nome e telefone no checkout                                                               |

A senha do admin e da atendente muda com `DEMO_SENHA`. Depois de 5 senhas erradas, **a rede que errou** espera 15 minutos; o dono da conta, em outra rede, continua entrando ([print](doc_telas/admin/04-login-bloqueado-tentativas.png)).

**Super admin e admin da loja entram em dois passos:**

1. E-mail e senha. A senha sozinha não abre o painel.
2. **Só no primeiro acesso:** informe um e-mail que você abre; os códigos e o link de senha nova vão para ele ([print](doc_telas/admin/93-login-informar-email.png)). O login continua o mesmo.
3. Digite o código de 6 números do e-mail ([print](doc_telas/admin/94-login-codigo.png)). Ele vale 15 minutos, 5 tentativas e uma vez; a tela não mostra para onde foi. Teste um código errado ([print](doc_telas/admin/95-login-codigo-errado.png)) e **Enviar outro código**.

O atendente e o entregador não têm e-mail cadastrado: entram só com a senha.

![Login](doc_telas/admin/02-login.png)

---

## 3. Cliente: fazer um pedido

1. Abra `http://localhost:3000/mercado-demo`. Busque um produto, abra os detalhes e adicione à sacola ([cardápio](doc_telas/cliente/01-cardapio.png), [busca](doc_telas/cliente/02-cardapio-busca.png), [busca sem acento](doc_telas/cliente/36-cardapio-busca-sem-acento.png), [busca por tipo](doc_telas/cliente/40-cardapio-busca-por-tipo.png), [detalhe](doc_telas/cliente/04-produto-detalhe-dialogo.png)).
2. Abra a **sacola** e siga para o checkout ([sacola](doc_telas/cliente/07-carrinho.png)).
3. **Passo 1:** nome, telefone, e-mail (opcional, para receber os avisos) e endereço (o CEP preenche a rua) ou **retirada no local**. Quem já pediu nesse aparelho com o mesmo telefone vê **Usados neste aparelho** e preenche com um toque ([print](doc_telas/cliente/28-checkout-endereco-salvo.png)). Escolha a forma de pagamento ([preenchido](doc_telas/cliente/10-checkout-preenchido.png), [erros](doc_telas/cliente/09-checkout-erros.png)).
4. **Passo 2:** para cada item, o que fazer se faltar: **Substituir por** (os mais parecidos já aparecem, e a **busca** acha qualquer produto da mesma categoria, sem precisar de acento; [busca](doc_telas/cliente/39-checkout-buscar-substituto.png)), **Produto similar, de qualquer marca** (a loja escolhe um parecido) ou **Retirar da lista** (se faltar, não é incluído no total) ([passo 2](doc_telas/cliente/11-checkout-passo-2.png), [similar](doc_telas/cliente/37-checkout-produto-similar.png)). A escolha vai na mensagem do WhatsApp. Produto que a loja não troca (na demo, **Salgados Sortidos 500g**) só tem **Retirar da lista** (se faltar, não é incluído no total), mesmo tocando em _Similar em todos_ ([print](doc_telas/cliente/41-checkout-sem-substituto.png)).
5. **Passo 3:** revise o pedido. A loja demo é **privada** (vende), então a tela não pede número: **Quem recebe o pedido** é a própria loja, no WhatsApp cadastrado em _Admin → Empresa_ (na demo, +55 (62) 99999-0000). Toque em **Criar pedido e abrir WhatsApp** ([revisão](doc_telas/cliente/12-checkout-revisao.png)). O pedido é gravado como **pendente** e o WhatsApp abre com a lista e o número do pedido. A mensagem vai **sem preços**: o valor do cardápio é só uma estimativa.
6. A página do pedido mostra _Aguardando a loja confirmar_ ([print](doc_telas/cliente/14-pedido-aguardando-confirmacao.png)). Enquanto a loja não confirma, dá para voltar e editar o pedido: mesmo número, mesmo link.

O que conferir:

- **Página inicial em seções:** _Oferta do dia_, a época do ano (em dezembro, _Especial de Natal_) e as categorias, cada uma com uma fileira de até 10 produtos que muda a cada dia ([print](doc_telas/cliente/01-cardapio.png), [desktop](doc_telas/cliente/18-cardapio-desktop.png)). **Ver todos** abre a seção ([Natal](doc_telas/cliente/43-cardapio-secao-natal.png)). A oferta sai só de produto com **preço promocional** em _Admin → Produtos_: tire o preço promocional de todos e a seção some. Loja com menos de 25 produtos mostra a lista direto, sem seções.
- **Ícones das seções:** no alto do cardápio, um círculo por seção que a loja ligou em _Admin → Página inicial_. Aparecem duas linhas, e **Tudo** abre o resto ([print](doc_telas/cliente/45-cardapio-todos-os-icones.png)). Tocar abre a seção. Loja sem ícone ligado mostra a lista de categorias, cada uma com um desenho escolhido pelo nome (nome que o sistema não conhece recebe um desenho neutro) ([print](doc_telas/cliente/52-cardapio-categorias-com-icone.png)).
- **Carrossel e capa de seção:** as imagens cadastradas em _Admin → Banners_. O carrossel fica acima das seções e não anda sozinho; a capa é o primeiro cartão da fileira ([print](doc_telas/cliente/01-cardapio.png)). Tocar leva à seção, à categoria ou ao produto escolhido. Loja sem banner não mostra nada no lugar.
- **Cupom por valor mínimo (só loja privada que cadastrou):** o topo mostra _Economize R$ 10 · Acima de R$ 79_, e a barra da sacola diz quanto falta. Ao passar do valor, o desconto entra sozinho na sacola ([print](doc_telas/cliente/46-carrinho-com-cupom.png)), na revisão e na página do pedido ([print](doc_telas/cliente/47-pedido-com-cupom.png)). Vale um cupom por pedido, o de maior desconto. Quem calcula é a API: um desconto mandado pelo navegador é ignorado. A loja pública não tem cupom. O teste automático dos quatro itens é `tests/e2e/divulgacao-da-loja.spec.ts`.
- **Seção separada por tipo:** abrir _Bebidas_ mostra _Cervejas_, _Refrigerantes_, _Sucos e néctares_..., cada um com uma fileira de até 10 produtos que alterna as marcas ([print](doc_telas/cliente/53-cardapio-categoria-por-tipo.png)). A lista completa só aparece na **busca**, no **Ver todos** de um tipo ([print](doc_telas/cliente/54-cardapio-tipo-aberto.png)) ou no **Ver tudo em Bebidas**, no fim da página. O tipo sai do nome do produto: a loja não cadastra nada. O que não tem tipo fica em _Outros_. Seção com menos de 25 produtos, ou toda do mesmo tipo, continua em lista.
- **Montador de lista:** na página inicial, o botão **Lista inteligente**, no alto da loja (o **i** ao lado explica o que ele faz, [print](doc_telas/cliente/55-cardapio-lista-inteligente.png)), abre um formulário: duração em dias ou semanas, pessoas, foco, o que priorizar, categorias e, se quiser, marcas e gasto máximo ([print](doc_telas/cliente/56-montar-lista.png)). **Montar e ir para o carrinho** põe os produtos na sacola, onde a pessoa muda quantidades, tira itens ou toca em **Adicionar produtos** ([print](doc_telas/cliente/57-lista-no-carrinho.png)). O aviso no alto diz o que estraga antes, o que não coube no orçamento e o que a pessoa talvez já tenha em casa. As marcas saem de uma lista com busca, em **Escolher marcas**: o modal conta quantas foram selecionadas, até 20 ([print](doc_telas/cliente/62-escolher-marcas.png)), e acha até a digitada errado, como _neslte_ ([print](doc_telas/cliente/63-marca-digitada-errado.png)). No formulário ficam as escolhidas, com **Ver todas** quando passam de duas linhas ([print](doc_telas/cliente/64-marcas-no-formulario.png)). Só aparecem marcas de produtos que podem entrar na lista. Com a sacola cheia, pergunta se adiciona ou substitui ([print](doc_telas/cliente/58-lista-juntar-ou-trocar.png)). Confira: gasto máximo de R$ 60 nunca passa disso; _Saudável_ não traz refrigerante; dobrar as pessoas aumenta as quantidades. São só regras, sem IA. O convite aparece só em loja com pelo menos 12 itens de mercado (e pode levar até 10 minutos depois do cadastro). O teste automático é `tests/e2e/montador-de-lista.spec.ts`.
- **Listas salvas e pedidos anteriores (sem login):** no carrinho, **Salvar lista** guarda os produtos com um nome ([print](doc_telas/cliente/59-salvar-lista.png)); repetir o nome troca a lista. **Importar lista** abre as listas e os pedidos já feitos naquele aparelho, com os produtos a preço de hoje ([print](doc_telas/cliente/60-listas-salvas.png)), e pergunta se adiciona ou substitui o carrinho ([print](doc_telas/cliente/61-importar-lista.png)). O que saiu da loja é avisado e não entra. As listas com nome (até 20) ficam no armazenamento do aparelho. Os pedidos (os 10 últimos, por até 180 dias) ficam em cookies que o código da página não lê, só com códigos, quantidades e data, sem nome, telefone ou endereço. Os produtos dos dois ganham preferência no montador de lista, e a pessoa pode desmarcar isso no formulário. Confira: quem só abre o link do pedido, em outro aparelho, não ganha esse histórico. O teste automático é `tests/e2e/listas-salvas.spec.ts`.
- **Lista por partes:** a lista de um tipo e a busca mostram 24 produtos; o resto vem no botão **Ver mais produtos** ([print](doc_telas/cliente/42-cardapio-categoria-ver-mais.png)). O cliente não vê quantos produtos a loja tem, nem no topo da lista nem no fim dela. Recarregar fica na mesma categoria, e o **voltar** do navegador devolve a tela anterior onde ela estava. O teste automático é `tests/e2e/pagina-inicial.spec.ts`.
- **Preço por quilo, 100 g, litro ou metro:** o cartão mostra _R$ 6,99/kg_ e _500 g por vez_ ([print](doc_telas/cliente/48-cardapio-preco-por-quilo.png)). Cada toque no **+** soma o peso que a loja cadastrou, e a quantidade aparece em peso: _1,5 kg_ ([produto](doc_telas/cliente/49-produto-por-quilo.png), [sacola](doc_telas/cliente/50-carrinho-por-peso.png)). A conta é o preço cadastrado vezes o peso, na sacola, na revisão, no pedido e no painel. Na mensagem vai _1,5 kg de Banana Prata_. Na demo: Banana Prata, Tomate e Batata Inglesa (kg), Amendoim Torrado a Granel (100 g) e Corda para Varal (metro). O teste automático é `tests/e2e/unidade-de-venda.spec.ts`.
- **Preço de atacado (só loja privada):** na demo, o _Café Torrado e Moído 500g_ custa R$ 19,90, ou R$ 18,50 a partir da 3ª unidade, para todas as unidades do pedido ([cardápio](doc_telas/cliente/65-cardapio-preco-de-atacado.png), [produto](doc_telas/cliente/04-produto-detalhe-dialogo.png)). A sacola diz quantas faltam ([print](doc_telas/cliente/67-carrinho-falta-para-o-atacado.png)) e troca o preço sozinha ([print](doc_telas/cliente/68-carrinho-preco-de-atacado.png)). Quem calcula é a API. Loja pública não mostra atacado. O teste automático é `tests/e2e/atacado-e-recomendacao.spec.ts`.
- **Peça também e Sobre o produto (nos dois tipos de loja):** no fim da tela do produto, o que combina com ele, por regras fixas, e as informações que a loja cadastrou ([print](doc_telas/cliente/66-produto-peca-tambem-e-sobre-dialogo.png), [página](doc_telas/cliente/06-produto-pagina.png)). Produto sem informação não mostra a seção.
- **Observação do cliente:** o campo _Alguma observação?_ só aparece no que a loja prepara, corta ou pesa: bolos, salgados, pães de fabricação própria, carnes do açougue, frutas e verduras, e produto com adicionais ([print](doc_telas/cliente/77-produto-observacao.png)). Industrializado não tem ([print](doc_telas/cliente/06-produto-pagina.png)). O admin muda produto a produto em **Observação do cliente** ([print](doc_telas/admin/109-produto-atacado-e-sobre.png)). O teste automático é `tests/e2e/produto-painel.spec.ts`.
- **Menu da loja:** o botão de três pontos ao lado do nome ([print](doc_telas/cliente/69-menu-da-loja-dialogo.png)). A loja privada tem perfil ([print](doc_telas/cliente/70-menu-perfil-da-loja-dialogo.png)), formas de pagamento ([print](doc_telas/cliente/71-menu-formas-de-pagamento-dialogo.png)), avaliações ([print](doc_telas/cliente/72-menu-avaliacoes-dialogo.png)), horários ([print](doc_telas/cliente/73-menu-horarios-dialogo.png)), compartilhar e favoritos. A pública não tem pagamento, avaliações nem horários. As favoritas ficam só no aparelho, em `/favoritas` ([print](doc_telas/cliente/74-lojas-favoritas.png)).
- **Avaliar a compra (só loja privada):** pedido confirmado por atendente e concluído recebe o link por e-mail e na página do pedido ([convite](doc_telas/cliente/75-pedido-convite-para-avaliar.png), [avaliação](doc_telas/cliente/76-avaliar-a-compra.png)). Na demo, use o `linkParaAvaliar` que o `criar-demo.py` imprime. Vale uma nota por pedido, por 30 dias. Loja pública, pedido pendente ou cancelado e link alterado são recusados. O teste automático é `tests/e2e/menu-e-avaliacoes.spec.ts`.
- **Palavra digitada errada:** `refrigerente`, `cocacola` e `assucar` mostram o que a pessoa quis dizer, com o aviso _Não achamos “…”_ ([print](doc_telas/cliente/44-cardapio-busca-corrigida.png)).
- **Busca na loja inteira:** com uma categoria ou seção aberta, digitar na busca desmarca a seleção, porque o resultado é de todos os produtos. Apagar o texto, o **voltar** do celular ou _Voltar para Bebidas_ devolvem a seção.
- **Ordem da busca:** o mais relevante primeiro. `leite` começa pelo leite, não pelo biscoito de leite.
- **Busca sem acento:** `liquido`, `líquido` e `LÍQUIDO` acham os mesmos produtos, no cardápio e nas telas de produtos, categorias e importação do painel.
- **Busca por tipo, marca e categoria:** a busca do cardápio não olha só o título. `refrigerante` acha a Coca-Cola, `hortifruti` traz a categoria inteira, e `sabão omo` cruza o tipo com a marca. Quem tem a palavra no nome aparece primeiro, e o nome de uma categoria traz os produtos dela no topo ([print](doc_telas/cliente/40-cardapio-busca-por-tipo.png)).
- O pedido pendente **não aparece** para a loja nem para o entregador até alguém digitar o número no painel (seção 4).
- **Endereço salvo fica só no aparelho:** faça um pedido com entrega, abra o checkout em outra aba e digite o mesmo telefone: o endereço é oferecido. Numa janela anônima, com o mesmo telefone, nada aparece: o telefone sozinho não revela onde a pessoa mora. **Apagar deste aparelho** remove os endereços guardados. O teste automático é `tests/e2e/seguranca.spec.ts`.
- O **pedido mínimo é o que a loja definiu** em _Admin → Empresa_ (na demo, R$ 20). Abaixo dele, o checkout mostra o valor e não deixa seguir ([print](doc_telas/cliente/22-checkout-pedido-minimo.png)); se a loja subir o mínimo com o cardápio aberto, a API recusa e o checkout mostra o motivo.
- Com a loja sem franquia de pedidos no mês, o checkout avisa que a loja não está recebendo pedidos ([print](doc_telas/cliente/21-checkout-limite-do-plano.png)). Ver a seção 9.
- **Fora do horário de funcionamento** (_Admin → Empresa → Horários_), o cardápio continua no ar com _Fechado · abre amanhã às 08:00_ no topo e o aviso de que os pedidos só são aceitos com a loja aberta; o checkout não deixa criar o pedido e a API também recusa. O horário é a hora local da loja, no fuso escolhido em _Empresa_ (padrão: Brasília). O teste automático é `tests/e2e/horario-loja.spec.ts` ([cardápio](doc_telas/cliente/24-cardapio-loja-fechada.png), [checkout](doc_telas/cliente/25-checkout-loja-fechada.png)).
- **Loja privada (vende, é o padrão):** o pedido vai sempre para o WhatsApp cadastrado pela loja, e a API recusa outro número. Sem WhatsApp cadastrado, o checkout avisa que a loja ainda não tem para onde receber e não deixa continuar. O teste automático é `tests/e2e/whatsapp-loja.spec.ts`.
- **Loja pública (não vende, só ajuda no pedido a terceiros):** quem define é o super admin, em _Plataforma → Lojas → Tornar pública_ ([diálogo](doc_telas/superadmin/26-loja-tornar-publica-dialogo.png)); não depende do nome nem do endereço da loja. Para ver na demo, torne a loja demo pública e depois volte para privada. O que muda:
  - O topo do cardápio não mostra _Aberto agora_ nem o prazo de entrega, e o resumo enviado ao cliente também vai sem prazo. Fora do horário, o aviso de loja fechada continua.
  - No cardápio, cada preço tem um **i** ao lado; tocar nele explica que o preço é uma estimativa pelo valor médio em lojas e que a página não vende ([dica](doc_telas/cliente/32-cardapio-dica-do-preco.png)). Tocar de novo, fora ou Esc fecha. A página do produto, a sacola e a revisão mostram o aviso escrito ([sacola](doc_telas/cliente/33-carrinho-aviso-precos.png), [revisão](doc_telas/cliente/34-checkout-aviso-precos.png)).
  - **Sem cupom:** o cardápio não mostra nem aplica cupom, e o painel dela não tem o menu _Cupons_. Os cupons cadastrados antes ficam guardados e voltam se a loja voltar a ser privada.
  - Só nela a revisão pede o **WhatsApp da loja** que vai receber a lista. Vazio ou sem DDD não envia nada ([vazio](doc_telas/cliente/26-checkout-whatsapp-da-loja-obrigatorio.png), [digitado](doc_telas/cliente/27-checkout-whatsapp-da-loja-digitado.png)). O botão **Enviar pelo WhatsApp** da página do pedido usa o mesmo número.
  - **Os preços estimados não vão no pedido:** nem na mensagem, nem na página do pedido, nem nos avisos por e-mail ([pedido](doc_telas/cliente/35-pedido-sem-precos-loja-publica.png)). Só aparecem os preços que o atendente digitar ao abrir o link de conferência, na resposta dele pelo WhatsApp.
  - Os testes automáticos são `tests/e2e/tipo-da-loja.spec.ts` e `tests/e2e/whatsapp-loja.spec.ts`.
- A mensagem do WhatsApp traz o número sozinho numa linha, em fonte monoespaçada (` Numero do pedido: ```K7M2P9``` `), e o link _Confirmar no painel_ (só na loja privada; na pública ele não vai, porque quem recebe a lista não tem painel).
- O link do pedido também abre a política de privacidade de quem compra ([print](doc_telas/cliente/16-privacidade-para-quem-compra.png)).

### Quem recebeu a lista: conferir sem login

1. Na mensagem, abra o link **Conferir os itens e responder**. Não pede conta nem senha ([página](doc_telas/cliente/29-conferencia-aberta.png)).
2. Em cada item, marque **Encontrado**, **Encontrado o substituto** (só quando o cliente escolheu um), **Encontrado um similar** (só quando ele aceitou qualquer marca, [print](doc_telas/cliente/38-conferencia-produto-similar.png)) ou **Não encontrado**. Se o cliente escolheu retirar da lista, só há encontrado e não encontrado.
3. Se quiser, informe o **preço de cada** produto encontrado ([preenchida](doc_telas/cliente/30-conferencia-preenchida.png)). Em produto por peso, o campo é **Preço do kg**, e a conta usa o peso do pedido ([print](doc_telas/cliente/51-conferencia-preco-do-quilo.png)).
4. Toque em **Responder no WhatsApp**: abre a conversa com o cliente, com o que foi encontrado, trocado e não encontrado, e o total quando todos os itens têm preço.
5. Confira outro pedido no mesmo dia e aparelho: o preço já informado aparece como **Usar R$ …** ([sugestão](doc_telas/cliente/31-conferencia-preco-sugerido.png)).

O que conferir:

- O nome do mercado, no alto da página, abre a loja.
- As marcações e os preços ficam só no aparelho de quem confere: sair e voltar não perde nada, e outro aparelho não vê. A sugestão de preço fica num cookie que vence à meia-noite.
- O link não muda o pedido no painel (itens, preço, status). O cliente também vê o link na mensagem que enviou; se gravasse, ele poderia mudar o próprio preço. A conferência oficial continua no painel (seção 4).
- Sem a chave do link, ou com a do acompanhamento, o pedido não abre. Pedido enviado, concluído, cancelado ou expirado também não.
- O teste automático é `tests/e2e/conferencia-publica.spec.ts`.

## 4. Loja: confirmar e gerenciar o pedido

Funciona igual para o **admin** e para o **atendente**.

### Confirmar pelo número

1. Em **Pedidos**, no quadro _Confirmar pedido_, digite o número que chegou no WhatsApp (ou cole o link inteiro) e toque em **Buscar** ([print](doc_telas/admin/18-pedidos.png)). Vale também colar a linha copiada da mensagem (` Numero do pedido: ```K7M2P9``` `) ou digitar o número ditado em dois grupos (`k7m 2p9`).
   - Pelo link **Confirmar no painel** da mensagem (`/p/K7M2P9`), o painel abre com o número preenchido e o resumo carregado, mas **não confirma sozinho**. Deslogado, passa pelo login e volta ([print](doc_telas/admin/90-pedido-confirmar-pelo-link.png)).
2. Confira o resumo (cliente, itens, total) com a mensagem e toque em **Confirmar recebimento**. O pedido entra na lista como **Novo** e o cliente recebe o aviso.

Respostas esperadas:

- número de outra loja ou inexistente: _Nenhum pedido com este número nesta loja_;
- confirmado de novo: _Este pedido já foi confirmado_;
- pendente há mais de 24 h: expirado, peça ao cliente para refazer;
- franquia do mês cheia: mensagem do limite (seção 9) e o pedido continua pendente.

Não existe aba de pendentes: o pedido só aparece para a loja depois que alguém digita o número.

### Gerenciar

Abra o pedido na lista ([detalhe](doc_telas/admin/19-pedido-detalhe.png)):

- **Conferência:** marque cada item como **Encontrado** ou **Faltou** (ou o substituto escolhido pelo cliente) e toque em **Salvar conferência**. O total é recalculado; se mudou algo para o cliente, ele é avisado.
- **Substituto também em falta:** num item com troca escolhida pelo cliente, marque **Faltou** e toque em **Substituto também em falta**. O item não é incluído no total, que cai na hora, aparece o aviso logo abaixo do item e o cliente é avisado do novo total. Se o cliente aceitou **produto similar**, marcar **Faltou** mantém o valor do item (vai um parecido pelo mesmo preço) e o botão vira **Similar também em falta** ([print](doc_telas/admin/97-pedido-similar-em-falta.png)). O teste automático é o último de `tests/e2e/pedido-gestao.spec.ts` ([print](doc_telas/admin/89-pedido-substituto-em-falta.png)).
- **Enviar resumo:** abre o WhatsApp com o resumo conferido.
- **Status:** **Iniciar separação** → **Saiu para entrega** → **Concluir pedido**. Em separação, o pedido de entrega entra na fila do app.
- **Cancelar pedido:** pede o motivo, que o cliente vê ([diálogo](doc_telas/admin/20-pedido-cancelar-dialogo.png)).
- **Avisos ao cliente:** à direita, o histórico do que foi enviado por e-mail e WhatsApp.
- **Entrega:** com um entregador na rua, o cartão mostra quem está levando, a hora em que saiu, o mapa ao vivo e a **última posição** (seção 6). Depois de entregue, aparece a hora da entrega, a **observação do entregador** e o comprovante de pagamento, se ele enviou ([print](doc_telas/admin/21-pedido-entregue-com-comprovante.png)).
- **Devolvido pelo entregador:** o cartão mostra _Devolvida pelo entregador_, o **motivo** e que o pedido voltou para a fila. Quando outro entregador pega, a devolução continua em _Devoluções anteriores_ ([print](doc_telas/admin/87-pedido-entrega-devolvida-pelo-entregador.png)).
- **O app do entregador falhou** (admin e atendente): com a corrida em andamento, **Marcar como entregue** (observação opcional) conclui o pedido e avisa o cliente; **Liberar para outro entregador** (motivo opcional) devolve o pedido à fila e solta o entregador. O cartão passa a dizer _Marcada como entregue por …_ ou _Liberada por …_, com o nome de quem fez. O teste automático é `tests/e2e/entrega-loja.spec.ts` ([ações](doc_telas/admin/83-pedido-entrega-acoes-da-loja.png), [marcar como entregue](doc_telas/admin/84-pedido-marcar-entregue-dialogo.png), [liberar](doc_telas/admin/85-pedido-liberar-entrega-dialogo.png), [liberada](doc_telas/admin/86-pedido-entrega-liberada-pela-loja.png), [entregue pela loja](doc_telas/admin/88-pedido-entregue-pela-loja.png)).

As abas da lista (Novos, Em separação, Saiu para entrega, Concluídos, Cancelados) mostram as contagens.

## 5. Entregador: app de entregas

1. **Login:** empresa (código numérico ou `mercado-demo`), acesso (`carlos`; também valem o ID gerado, celular, CPF ou e-mail) e senha `Segredo-123`.
2. **Primeiro acesso:** marque **Li e aceito os termos** (o link abre os termos e volta). Sem marcar, o login não acontece. Depois do primeiro acesso a caixa some; volta se trocar a empresa ou se os termos mudarem ([print](doc_telas/entregador/01-login-primeiro-acesso.png), [termos atualizados](doc_telas/entregador/21-login-termos-atualizados.png)).
3. **Fila:** pedidos em separação, com distância e o selo _Mais próximo_. O pedido pronto do script já aparece aqui ([print](doc_telas/entregador/07-fila.png)).
4. **Iniciar rota:** abre a corrida com endereço, itens, pagamento e troco, e botões de mapa, ligar e WhatsApp. O app passa a enviar a posição ([print](doc_telas/entregador/10-corrida-em-andamento.png)).
5. **Concluir:** a menos de 150 m aparece **Concluir entrega**; longe dali, **Já entreguei o pedido**. Os dois pedem confirmação, com uma **observação opcional para a loja** (toques rápidos: _Entregue na portaria_, _Entregue a outra pessoa da casa_…), que aparece no pedido do painel ([print](doc_telas/entregador/30-concluir-com-observacao-dialogo.png)). Dá para anexar a foto do comprovante.
6. **Devolver à fila:** desiste da corrida e o pedido volta para outro entregador. O **motivo é obrigatório**: o botão _Devolver pedido_ fica apagado até haver um motivo (toques rápidos: _Cliente ausente_, _Endereço não encontrado_…) ([print](doc_telas/entregador/29-devolver-motivo-obrigatorio-dialogo.png)).
   - **Outro entregador já pegou** o pedido, ou a loja o cancelou: ao tocar em **Iniciar rota**, o app avisa _Outro entregador já pegou o pedido #… Escolha outro da fila_ (ou _não está mais disponível_) e tira o cartão da lista, sem erro técnico ([print](doc_telas/entregador/31-fila-pedido-ja-pego.png)). Se já houver uma corrida sua em andamento, o app abre direto nela.
7. **Conta e termos:** ler os termos e **excluir a conta**, que remove os dados só desta loja e pede a senha ([print](doc_telas/entregador/17-excluir-conta-dialogo.png)).
8. **Sem internet** (no emulador: `adb shell cmd connectivity airplane-mode enable`; para voltar, `disable`):
   - feche e abra o app: a fila aparece do aparelho, com _Mostrando a lista das HH:MM_ ([print](doc_telas/entregador/23-fila-sem-internet-lista-guardada.png)); **Iniciar rota** avisa que precisa de conexão, porque outro entregador pode pegar o mesmo pedido ([print](doc_telas/entregador/24-iniciar-rota-sem-internet.png));
   - com uma entrega em andamento, a corrida reabre do aparelho, com endereço, itens e troco, e as posições ficam guardadas ([print](doc_telas/entregador/28-corrida-aberta-sem-internet.png));
   - **Já entreguei** sem rede conclui no aparelho e volta à fila com o aviso de que a ação vai chegar à loja ([print](doc_telas/entregador/25-fila-entrega-concluida-sem-internet.png)). O aviso continua depois de fechar o app. **Sair** pede confirmação, porque apagaria a ação ([print](doc_telas/entregador/26-sair-sem-enviar-dialogo.png));
   - volte a rede: em segundos chega _Tudo o que você fez sem internet chegou à loja_ e a fila volta ([print](doc_telas/entregador/27-fila-acoes-enviadas.png)). Confira em _Entregas de hoje_ que a hora da entrega é a do toque, não a da volta da rede.

Sem o app, dá para simular o entregador pela API: veja `tests/e2e/rastreio-tempo-real.spec.ts`, que faz login, inicia a rota e envia posições pelas mesmas rotas do app.

## 6. Acompanhar a entrega (cliente e painel)

- **Cliente:** o link do pedido mostra o andamento. Com a corrida em andamento, o botão **Ver _nome do entregador_ no mapa** abre a moto, a rota, a previsão e o primeiro nome do entregador ([status](doc_telas/cliente/19-pedido-saiu-para-entrega.png), [mapa](doc_telas/cliente/20-pedido-rastreio-mapa.png)).
- **Painel (admin e atendente):** no pedido, o cartão da entrega mostra o nome completo do entregador, o mapa ao vivo e a distância que falta. Atualiza a cada 3 s ([desktop](doc_telas/admin/75-pedido-rastreio-no-painel.png), [celular](doc_telas/admin/76-celular-pedido-rastreio.png)).

## 7. Atendente

O atendente vê o painel inteiro da loja (pedidos, produtos, categorias, importação, entrega, entregadores, empresa), **menos o plano** (Pagamentos: contratar, trocar, cancelar) e **o cadastro de atendentes**.

1. **Cadastro (admin):** _Admin → Atendentes_ mostra o **código da empresa** e a lista. Cadastre com nome, usuário e senha inicial ([lista](doc_telas/admin/68-atendentes.png), [novo](doc_telas/admin/69-atendente-novo-preenchido.png)). O usuário é único dentro da loja.
2. **Entrar:** em `/login`, aba **Atendente**: código da empresa (ou `mercado-demo`), usuário e senha ([print](doc_telas/admin/66-login-atendente.png)). Empresa, usuário ou senha errados dão a mesma mensagem ([print](doc_telas/admin/67-login-atendente-erro.png)).
3. **Painel:** a barra lateral diz _Painel do atendente_ e não tem Pagamentos nem Atendentes ([print](doc_telas/admin/74-painel-atendente-pedidos.png)). Abrir `/admin/pagamentos` ou `/admin/atendentes` pelo endereço volta para Pedidos.
4. **Auditoria:** a confirmação feita pelo atendente fica registrada com o id dele.
5. **Editar, desativar e excluir (admin):** trocar a senha ou desativar encerra a sessão aberta do atendente na hora. Excluir tira o acesso; os pedidos confirmados por ele continuam ([editar](doc_telas/admin/71-atendente-editar.png), [excluir](doc_telas/admin/72-atendente-excluir-dialogo.png)).

O atendente não recupera a senha por e-mail: o admin define uma nova.

## 8. Admin da loja: cadastros e configurações

| Tela               | O que testar                                                                                                                                                                                                                                                                                                                                                                                                                       | Prints                                                                                                                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Início**         | Atalhos para pedidos, produtos, dados da loja, página inicial, banners e cupons                                                                                                                                                                                                                                                                                                                                                    | [painel](doc_telas/admin/17-painel-inicio.png)                                                                                                                                                                                                                                                        |
| **Produtos**       | Criar, editar, foto, promoção, ativar/desativar, **Sem substituto se faltar** ([print](doc_telas/admin/98-produto-sem-substituto.png)); **O preço é por** unidade, quilo, 100 gramas, litro ou metro, e **Entra por vez** diz quanto cada toque soma ([print](doc_telas/admin/105-produto-preco-por-quilo.png), [opções](doc_telas/admin/106-produto-unidades-de-venda.png)); selecionar vários e remover (mostra o impacto antes) | [lista](doc_telas/admin/22-produtos.png), [novo](doc_telas/admin/25-produto-novo.png), [remover](doc_telas/admin/24-produtos-remover-dialogo.png); **Preço de atacado** e **A partir de quantos** (só loja privada), e **Sobre o produto** ([print](doc_telas/admin/109-produto-atacado-e-sobre.png)) |
| **Categorias**     | Criar, renomear e remover                                                                                                                                                                                                                                                                                                                                                                                                          | [print](doc_telas/admin/27-categorias.png)                                                                                                                                                                                                                                                            |
| **Importar**       | Trazer produtos e categorias do catálogo global da plataforma                                                                                                                                                                                                                                                                                                                                                                      | [produtos](doc_telas/admin/29-importar-produtos.png), [categorias](doc_telas/admin/30-importar-categorias.png)                                                                                                                                                                                        |
| **Sazonais**       | Em que época panetones e chester inteiro (padrão: 1º de dezembro a 15 de janeiro) e ovos de Páscoa (1º de março a 15 de abril) aparecem no cardápio. Mude as datas, salve e confira: fora da época o produto some do cardápio, da busca e dos substitutos, e em **Produtos** ganha o selo _Fora de época_. Produto novo é marcado pelo nome; para mudar, abra o produto e troque **Aparece no cardápio**                           | [print](doc_telas/admin/107-produtos-sazonais.png), [celular](doc_telas/admin/108-celular-produtos-sazonais.png)                                                                                                                                                                                      |
| **Página inicial** | Escolher as seções do cardápio: ligar/desligar, nome, ordem, ícone e imagem do ícone; criar seção própria com as palavras da busca (na demo, _Hora do café_). **Ligar todos os ícones** liga de uma vez. Precisa de 25 produtos à venda                                                                                                                                                                                            | [print](doc_telas/admin/99-pagina-inicial-secoes.png), [celular](doc_telas/admin/103-celular-pagina-inicial-secoes.png)                                                                                                                                                                               |
| **Banners**        | Imagem do carrossel ou capa de uma seção, com descrição, para onde leva, período e ordem. Só aceita foto de verdade (JPG, PNG ou WebP)                                                                                                                                                                                                                                                                                             | [print](doc_telas/admin/100-banners.png)                                                                                                                                                                                                                                                              |
| **Cupons**         | Desconto e valor mínimo, com período; só na loja privada. Na demo, R$ 10 acima de R$ 79 e R$ 30 acima de R$ 199. O pedido mostra o cupom no resumo                                                                                                                                                                                                                                                                                 | [print](doc_telas/admin/101-cupons.png), [pedido](doc_telas/admin/102-pedido-com-cupom.png)                                                                                                                                                                                                           |
| **Avaliações**     | Média, notas e comentários ([print](doc_telas/admin/110-avaliacoes.png)); o admin oculta um comentário, mas a nota continua na média. **Receber avaliações** desliga tudo na loja sem apagar nada: ao religar, o histórico volta ([print](doc_telas/admin/111-avaliacoes-desligadas.png)). O atendente só lê. A tela do pedido mostra a nota ou envia o link pelo WhatsApp ([print](doc_telas/admin/112-pedido-com-avaliacao.png)) |
| **Empresa**        | Dados do cardápio, endereço e coordenadas, horários e **fuso horário da loja** (padrão: Brasília), formas de pagamento, pedido mínimo, abrir/fechar a loja, **avisos ao cliente** (e-mail, WhatsApp ou os dois)                                                                                                                                                                                                                    | [print](doc_telas/admin/31-empresa.png)                                                                                                                                                                                                                                                               |
| **Entrega**        | Faixas de distância com frete e prazo                                                                                                                                                                                                                                                                                                                                                                                              | [print](doc_telas/admin/32-entrega.png)                                                                                                                                                                                                                                                               |
| **Entregadores**   | Código da empresa do app; cadastrar (nome e senha obrigatórios; usuário, celular, CPF e e-mail são formas extras de entrar), editar, desativar (com corrida em andamento pede confirmação)                                                                                                                                                                                                                                         | [lista](doc_telas/admin/33-entregadores.png), [em entrega](doc_telas/admin/34-entregador-em-entrega-dialogo.png)                                                                                                                                                                                      |
| **Atendentes**     | Seção 7                                                                                                                                                                                                                                                                                                                                                                                                                            | [print](doc_telas/admin/68-atendentes.png)                                                                                                                                                                                                                                                            |
| **Pagamentos**     | Seção 9                                                                                                                                                                                                                                                                                                                                                                                                                            | [print](doc_telas/admin/35-pagamentos.png)                                                                                                                                                                                                                                                            |

No celular o painel tem barra inferior ([print](doc_telas/admin/36-celular-painel.png)).

## 9. Plano, limite de pedidos e pagamentos

- Toda loja sem assinatura está no **plano Grátis: 25 pedidos confirmados por mês**. Pendente não conta; cancelado e expirado devolvem a vaga. _Pagamentos_ mostra o uso (ex.: 11 de 25).
- **Testar o limite:** crie uma loja nova (seção 10), faça 26 pedidos e confirme 25. Ao confirmar o 26º, o painel mostra _Limite do plano Grátis atingido: 25 de 25 pedidos confirmados neste mês. O pedido #X não foi confirmado e continua pendente. A franquia renova em 1º de …_, e o admin vê o link **Ver planos** ([print](doc_telas/admin/79-pedido-limite-do-plano.png)). O cardápio passa a recusar pedido novo com o motivo ([print](doc_telas/cliente/21-checkout-limite-do-plano.png)). O teste automático é `tests/e2e/limite-plano.spec.ts`.
- O limite vale por padrão. `BILLING_APLICAR_LIMITE=false` desliga.
- **Contratar** (só com `BILLING_PROVEDOR=simulado` no ambiente de teste): escolha o plano, mensal ou anual, e pague por Pix, boleto ou cartão. No simulado, Pix e boleto têm o botão **Simular pagamento**. Cartões de teste: final `1111` aprovado e `0002` recusado ([planos](doc_telas/admin/44-pagamentos-mensal.png), [Pix](doc_telas/admin/56-pagamento-pix-gerado.png), [cartão](doc_telas/admin/53-checkout-cartao-completo-12x.png), [plano ativo](doc_telas/admin/59-pagamentos-plano-ativo.png)).
- Com `BILLING_PROVEDOR=nenhum` (padrão), contratar fica indisponível.
- **Renovação automática por e-mail** (_Pagamentos → Renovação_, só o admin): nasce ligada na primeira contratação, com a forma usada (cartão vira Pix), o dia de hoje e o e-mail do pagador. O lojista muda o **dia do vencimento** (1 a 28), **Pix ou boleto**, quem paga e o **e-mail**, e vê o próximo vencimento ([print](doc_telas/admin/81-pagamentos-renovacao.png)). 5 dias antes do vencimento chega um e-mail com o **link para pagar no painel** (o código Pix ou do boleto nunca vai no e-mail) e um alerta contra golpe; no dia vai um lembrete e depois um aviso de atraso; a assinatura vale por mais 3 dias de carência. Para ver os e-mails no ambiente local, use `EMAIL_PROVEDOR=log` e acompanhe o log da API; a tarefa roda às 8h (`RENOVACAO_CRON`). O link do e-mail abre a tela de pagamento da renovação, com o Pix e o prazo de validade ([print](doc_telas/admin/82-pagamento-renovacao-pix.png)); o pagamento também aparece no topo de _Pagamentos_.

## 10. Super admin (plataforma)

Entre com o `BOOTSTRAP_ADMIN_*` na aba **Lojista**; o painel é `/plataforma`.

| Tela                     | O que testar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Prints                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Visão geral**          | Números da plataforma e atalhos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | [print](doc_telas/superadmin/01-visao-geral.png)                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Lojas**                | Listar, **criar loja** (endereço do cardápio, nome e o admin da loja; as **seções sugeridas** da página inicial já vêm prontas e dá para mudar antes de criar), **desativar/ativar** e **tornar pública/privada**, com confirmação. Privada (padrão) vende e recebe os pedidos no WhatsApp dela; pública só ajuda no pedido a terceiros (seção 3). Desativada: o cardápio mostra _Esta loja está indisponível no momento_; o lojista, os atendentes e os entregadores continuam entrando, e o painel mostra o aviso _Loja desativada pela plataforma_ | [lista](doc_telas/superadmin/02-lojas.png), [nova](doc_telas/superadmin/03-loja-nova.png), [seções sugeridas](doc_telas/superadmin/27-loja-nova-secoes-sugeridas.png), [tornar pública](doc_telas/superadmin/26-loja-tornar-publica-dialogo.png), [desativar](doc_telas/superadmin/24-loja-desativar-dialogo.png), [cardápio indisponível](doc_telas/cliente/23-loja-indisponivel.png), [aviso no painel](doc_telas/admin/80-aviso-loja-desativada.png) |
| **Catálogo global**      | Produtos e categorias que as lojas importam. O produto global também tem **O preço é por** e **Entra por vez** ([print](doc_telas/superadmin/28-produto-global-por-quilo.png)); quem importa recebe os dois                                                                                                                                                                                                                                                                                                                                           | [produtos](doc_telas/superadmin/04-produtos-globais.png), [categorias](doc_telas/superadmin/08-categorias-globais.png). **Sobre o produto** também vai para quem importa ([print](doc_telas/superadmin/29-produto-global-sobre-o-produto.png))                                                                                                                                                                                                          |
| **Planos**               | Criar plano (limite de pedidos ou ilimitado, domínio próprio, cores, preço mensal e anual); o Grátis não tem preço e não é desativado                                                                                                                                                                                                                                                                                                                                                                                                                 | [lista](doc_telas/superadmin/20-planos.png), [novo](doc_telas/superadmin/22-novo-plano-preenchido.png)                                                                                                                                                                                                                                                                                                                                                  |
| **Termos e privacidade** | Editar, pré-visualizar e publicar versões dos termos de uso, política de privacidade, privacidade de quem compra e termos do entregador. Publicar os termos do entregador pede o aceite de novo no app                                                                                                                                                                                                                                                                                                                                                | [editar](doc_telas/superadmin/13-termos-editando.png), [publicar](doc_telas/superadmin/15-termos-publicar-dialogo.png), [histórico](doc_telas/superadmin/16-termos-publicado-e-historico.png)                                                                                                                                                                                                                                                           |

## 11. Conta: cadastro do lojista, senha e termos

- **Cadastro do lojista:** `/cadastro` (link _Criar minha conta_ no login). CNPJ válido, dados da loja, endereço do cardápio (mostra se está livre), **fuso horário** (Brasília por padrão; o estado do endereço sugere outro, como Manaus para AM, até a pessoa escolher), responsável e aceite dos termos ([print](doc_telas/admin/16-cadastro-preenchido.png)). **Continuar** manda um código para o e-mail do responsável, e a loja só nasce, no plano Grátis, quando ele é confirmado ([print](doc_telas/admin/96-cadastro-codigo.png)).
- **Seções sugeridas no cadastro:** _Página inicial do cardápio_ traz um conjunto pronto (Oferta do dia, épocas do ano, Feira, Bebidas…). Dá para desligar, renomear e mudar a ordem antes de criar a loja ([print](doc_telas/admin/104-cadastro-secoes-sugeridas.png)); quem não mexe fica com o conjunto pronto.
- **O cadastro não revela quem é cliente:** repita com um CNPJ ou e-mail que já existe. A tela é a mesma; em vez do código, o e-mail (no log da API) explica o que fazer, e nenhum código serve.
- **Regra da senha nova:** 8 caracteres ou mais, com maiúscula, minúscula, número e símbolo; a lista abaixo do campo marca cada item ao digitar. Vale no cadastro, na redefinição, na loja criada pelo super admin, nos atendentes e nos entregadores. Quem já tem conta continua entrando com a senha atual ([print](doc_telas/admin/08-redefinir-senha-erro.png)).
- **Esqueci minha senha:** `/esqueci-senha`. O link vai para o e-mail confirmado na entrada; conta que ainda não confirmou um não recebe. Com `EMAIL_PROVEDOR=log`, o link aparece no log da API. O link vale uma vez e derruba as sessões antigas ([print](doc_telas/admin/07-redefinir-senha.png)).
- **Sair encerra a sessão de verdade:** depois de _Sair_, uma cópia do cookie da sessão responde 401. Entrar em outro aparelho continua valendo (`tests/e2e/seguranca.spec.ts`).
- **Termos e privacidade públicos:** `/termos`, `/privacidade` e `/privacidade-clientes`.

## 12. Roteiro rápido de ponta a ponta

1. Rode `criar-demo.py` e anote o código da empresa e o número do pedido pendente.
2. **Atendente:** entre (aba Atendente) e confirme o pedido pendente pelo número.
3. Abra o pedido, faça a conferência e toque em **Iniciar separação**.
4. **Entregador:** no app, o pedido aparece na fila; inicie a rota.
5. **Cliente:** abra o link do pedido, depois **Ver Carlos no mapa**.
6. **Painel:** no pedido, veja o entregador e o mapa ao vivo.
7. **Entregador:** conclua a entrega. O cliente vê _Pedido finalizado_ e o painel mostra _Entregue_.
8. **Admin:** em _Pagamentos_, confira o uso do mês; em _Atendentes_, troque a senha da atendente e veja a sessão dela cair.

## 13. Testes automáticos (e2e)

O mesmo roteiro roda sozinho no Playwright. `tests/e2e/jornada-completa.spec.ts` faz a jornada inteira pelas telas:

1. o super admin cria a loja;
2. o lojista configura a empresa (WhatsApp, horários, loja aberta), cadastra categoria e produto, importa um produto do catálogo global e cadastra entregador e atendente;
3. o cliente faz o pedido pelo cardápio (o WhatsApp não abre: o teste só guarda o número);
4. a atendente entra pela empresa, confirma pelo número, confere e inicia a separação;
5. o entregador, pelas rotas do app, pega o pedido na fila e sai;
6. a loja e o cliente acompanham, o pedido é entregue e o uso do plano conta 1.

Os outros specs cobrem cada área a fundo:

- `divulgacao-da-loja.spec.ts`: seções, ícones, banners e cupons do painel ao cardápio, e a loja pública sem cupom
- `atacado-e-recomendacao.spec.ts`: preço de atacado do cadastro ao pedido, Peça também e Sobre o produto nos dois tipos de loja
- `menu-e-avaliacoes.spec.ts`: menu da loja privada e da pública, link de avaliação, e desligar sem perder o histórico
- `produtos-sazonais.spec.ts`: a época do panetone mudada no painel tira e devolve o produto ao cardápio
- `unidade-de-venda.spec.ts`: produto por quilo, do cadastro à conferência e ao painel
- `pagina-inicial.spec.ts`: página inicial em seções e lista por partes
- `pedido-gestao.spec.ts`: retirada no local, cliente edita o pedido pendente (mesmo número), conferência com item em falta, enviar resumo, status até concluir e cancelamento com motivo;
- `lojista-cadastros.spec.ts`: categorias (renomear, desativar, remover, importar), produtos (editar com promoção, desativar, remover), faixas de entrega, entregadores e atendentes (editar, desativar, reativar, excluir);
- `superadmin-catalogo.spec.ts`: produto do catálogo global (criar, editar, abrir direto pelo endereço, remover), categoria global e planos;
- `conferencia-publica.spec.ts`: quem recebeu a lista confere sem login, responde no WhatsApp e recebe a sugestão de preço no pedido seguinte;
- `segundo-fator.spec.ts`: a senha sozinha não abre o painel, código errado e reenvio, e o e-mail informado no primeiro acesso;
- `seguranca.spec.ts`: endereço só no aparelho de quem pediu, sair encerra a sessão, login sem desvio para outro site, política de conteúdo sem erro no console;
- e ainda cadastro, login, termos, billing e renovação, limite do plano, pedido mínimo, loja ativa/inativa, atendente, rastreio em tempo real e cardápio.

```bash
cd cardapio-web
scripts/e2e.sh                                    # tudo, em ambiente isolado, gravando vídeo
scripts/e2e.sh tests/e2e/jornada-completa.spec.ts --project=desktop-chromium
scripts/e2e.sh --ambiente-atual                   # contra a API/web já no ar; apaga os dados e2e no fim
scripts/e2e.sh --so-limpar                        # só apaga as lojas e2e- do banco local
scripts/e2e.sh --sem-gravar                       # sem vídeo
```

- **Ambiente isolado (padrão):** o script sobe um Postgres descartável, a API e a web em portas livres, com admin da plataforma e catálogo global mínimo próprios. Roda os testes e derruba tudo no fim, sem tocar o banco de desenvolvimento. Compila o back e a web antes se o código mudou.
- **Vídeos:** cada teste é gravado (um vídeo por janela: lojista, cliente, atendente). Os vídeos e o `resultado.txt` vão para `~/Downloads/cardapio-web-testes/<data-hora>/`.
- **Limpeza:** no modo `--ambiente-atual` e no `--so-limpar`, apaga as lojas `e2e-*` (schema, usuários, assinaturas, cobranças e rastro) e os planos `Plano E2E*`. O catálogo global e a loja demo não são tocados.
