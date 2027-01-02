export interface paths {
    "/api/public/{slug}/pedidos/{numero}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Edita um pedido ainda nao confirmado
         * @description Troca endereco, pagamento e itens enquanto a loja nao confirmou.
         *     Numero e link continuam os mesmos. Depois da confirmacao: **409**.
         */
        put: operations["editarPedido"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/catalogo/produtos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizarProduto"];
        post?: never;
        delete: operations["removerProduto"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/catalogo/categorias/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizarCategoria"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/billing/planos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["update"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}/rota": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["rota"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/secoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * As secoes da loja, na ordem da pagina
         * @description Loja que nunca salvou recebe as sugeridas, com os icones desligados.
         */
        get: operations["listar"];
        /**
         * Grava a lista inteira, na ordem enviada
         * @description Para criar uma secao propria, mande sem `chave` e com `busca` (ex.: titulo "Natal
         *     Neugebauer", busca "neugebauer"). Secao propria que nao vier na lista e apagada.
         */
        put: operations["salvar"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/sazonais": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Em que epoca do ano a loja mostra panetone, chester inteiro e ovo de Pascoa
         * @description Loja que nunca mudou recebe o padrao: 01/12 a 15/01 e, no ovo, 01/03 a 15/04.
         */
        get: operations["listar_1"];
        /**
         * Troca o periodo dos tipos enviados
         * @description Datas `MM-dd`, as duas incluidas, validas todo ano; `12-01` a `01-15` passa pela virada
         *     do ano, e `01-01` a `12-31` mostra sempre. Fora do periodo o produto some do cardapio e
         *     nao entra em pedido novo, mas continua ativo no painel.
         */
        put: operations["salvar_1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/produtos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["buscar"];
        put: operations["atualizar"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notificacoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Canais usados para avisar o cliente (e-mail, WhatsApp ou os dois) */
        get: operations["buscar_1"];
        /**
         * Escolhe os canais
         * @description O cliente é avisado quando o pedido é confirmado, ajustado na conferência, sai para entrega, é concluído ou cancelado. O e-mail só vai a quem informou o endereço no pedido.
         */
        put: operations["salvar_2"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/fornecedores/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizar_1"];
        post?: never;
        delete: operations["remover"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/entregadores/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizar_2"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/entregadores/codigo-entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["codigoEntrega"];
        put: operations["mudarCodigoEntrega"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/empresa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["buscar_2"];
        put: operations["salvar_3"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/empresa/busca": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tipo de comércio e presença no Google */
        get: operations["buscar_3"];
        /**
         * Muda o tipo de comércio e a presença no Google
         * @description Só o admin da loja muda. Com `naBusca` verdadeiro, a página da loja entra no
         *     mapa do site e conta ao Google o nome, o tipo de comércio, o endereço, o
         *     telefone e os horários. Falso, ela pede para ficar fora do Google.
         */
        put: operations["salvar_4"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cupons/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizar_3"];
        post?: never;
        delete: operations["remover_1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/produtos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["produto"];
        put: operations["salvarProduto"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["buscar_4"];
        put: operations["atualizar_4"];
        post?: never;
        delete: operations["remover_2"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/categorias/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizar_5"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/renovacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Como a loja recebe o pagamento da renovação
         * @description 204 enquanto a loja nunca contratou um plano pago (a configuração nasce
         *     na primeira contratação, com a forma e o pagador usados nela).
         */
        get: operations["get"];
        /**
         * Define o dia do vencimento, a forma e o e-mail da renovação
         * @description Alguns dias antes do vencimento (`leadDays`) a plataforma gera o pagamento
         *     da renovação (Pix ou boleto) e manda o código para o e-mail. No dia do
         *     vencimento vai um lembrete; depois, um aviso de atraso. A assinatura vale
         *     até o fim da carência (`graceDays`). `enabled=false` para de enviar.
         */
        put: operations["configure"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/banners/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["atualizar_6"];
        post?: never;
        delete: operations["remover_3"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/avaliacoes/ativas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Liga ou desliga as avaliacoes da loja
         * @description Desligadas, somem da loja e nenhum link e enviado; as que existem ficam guardadas e voltam ao religar. So o administrador da loja.
         */
        put: operations["ativar"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/atendentes/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Edita o atendente
         * @description Trocar a senha ou desativar encerra as sessoes abertas dele.
         */
        put: operations["atualizar_7"];
        post?: never;
        delete: operations["excluir"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/site/visita": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Conta uma visita ao site da plataforma
         * @description Soma um no total do dia da origem (anuncio, busca, artigo...). Nao grava IP nem nada que
         *     identifique a pessoa. Robo e quem passa do limite por IP recebem o mesmo **204**, sem contar.
         */
        post: operations["visitou"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/uso": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Conta um uso da loja
         * @description Soma nos totais do dia: loja aberta (`VISITA`), produto aberto (`PRODUTO`), posto no
         *     carrinho (`CARRINHO`) ou busca feita (`BUSCA`, com quantos `resultados` achou).
         *
         *     Nao grava IP nem nada que identifique a pessoa. Robo e quem passa do limite por IP
         *     recebem o mesmo **204**, sem contar.
         */
        post: operations["registrar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/sessao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Abre a sessao do cardapio e devolve o token da loja
         * @description O cliente final nao faz login: ao entrar no cardapio ele recebe
         *     um token anonimo, valido **somente** para o slug desta loja.
         *     Usar o token em outra loja devolve 401; slug inexistente, 404.
         *
         *     E a unica rota publica aberta — todas as outras de
         *     `/api/public/{slug}/**` exigem esse token.
         *     Vale 24 horas.
         *
         *     Para testar aqui: copie o `token`, clique em **Authorize** e
         *     cole em `sessaoPublica`.
         *
         *     ```bash
         *     curl -X POST "$API/api/public/{slug}/sessao"
         *     ```
         */
        post: operations["sessao"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/produtos/achar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Acha na loja os produtos de uma planilha
         * @description Recebe ate 200 linhas com `codigo`, `nome` ou os dois, e devolve um resultado para cada, na
         *     mesma ordem. Nada e gravado. O codigo so vale se o nome for o mesmo, porque a planilha
         *     pode ser de outra loja. Com `certo` falso, `produto` e so o mais parecido pelo nome.
         */
        post: operations["acharProdutos"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/pedidos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Grava o pedido e devolve o link do WhatsApp
         * @description O pedido nasce **pendente**: so entra na lista da loja quando o
         *     atendente confirma o recebimento pelo numero.
         *
         *     A resposta traz `acompanhamentoToken`, a chave do link do pedido
         *     (`/{slug}/pedido/{numero}?t={token}` no cardapio web). Ela e
         *     derivada do pedido e da sessao que o criou; a rede e o aparelho
         *     de origem ficam registrados no pedido.
         */
        post: operations["criarPedido"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/pedidos/{numero}/conferencia": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Itens para quem recebeu a lista conferir, sem login
         * @description Aberta pelo link da mensagem do WhatsApp. Exige a chave de conferencia no
         *     cabecalho `X-Conferencia-Token`; a do acompanhamento nao serve, nem o
         *     contrario. Numero errado e chave errada respondem o mesmo **404**; pedido
         *     ja enviado, concluido, cancelado ou expirado, **409**.
         */
        get: operations["conferencia"];
        put?: never;
        /**
         * Devolve a conversa com o cliente, com o resultado da conferencia
         * @description Nada e gravado no pedido: o cliente tambem ve o link na mensagem que
         *     enviou, e nao pode mudar situacao, preco ou total da loja por ele. A
         *     conferencia oficial continua no painel. Se o cliente mudou os itens
         *     depois de a pagina abrir: **409**.
         */
        post: operations["concluirConferencia"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/pedidos/{numero}/avaliacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * O pedido a avaliar
         * @description Exige a chave do link de avaliacao no cabecalho `X-Avaliacao-Token`; a do
         *     acompanhamento nao serve. O pedido precisa ter sido confirmado por um atendente
         *     e concluido. Fora disso, numero errado e chave errada respondem o mesmo **404**.
         */
        get: operations["abrir"];
        put?: never;
        /**
         * Avalia a compra
         * @description Uma vez por pedido; a segunda responde **409**.
         */
        post: operations["avaliar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/lista": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Monta uma lista de compras com os produtos da loja
         * @description Recebe quanto tempo a compra precisa durar, quantas pessoas, o foco, o que priorizar e
         *     as categorias, e devolve produtos com quantidade para por no carrinho. Nada e gravado.
         *
         *     As regras ficam em `busca/lista-de-compras.txt`. Com `orcamento`, o total nunca passa dele:
         *     troca pelos mais baratos e, se ainda nao couber, tira o que e menos essencial e conta
         *     em `ficouDeFora`. So ofereca quando `/vitrine` disser `montaLista`.
         */
        post: operations["montarLista"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/tenants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listarTenants"];
        put?: never;
        /**
         * Cadastra uma loja nova
         * @description Cria o schema da loja a partir do modelo versionado, com todas
         *     as tabelas, e cadastra o administrador dela.
         *
         *     O **slug** e o endereco do cardapio (`/api/public/{slug}/...`):
         *     minusculas, numeros e hifen, de 3 a 63 caracteres, sem comecar
         *     nem terminar com hifen. A senha do admin precisa de 8+ caracteres.
         *
         *     A loja nasce **fechada e sem produtos**: o admin dela ainda
         *     precisa preencher os dados da empresa, importar do catalogo e
         *     ativar os produtos.
         *
         *     ```bash
         *     curl -X POST "$API/api/plataforma/tenants"   -H 'Content-Type: application/json'   -H "Authorization: Bearer $TOKEN_PLATAFORMA"   -d '{
         *         "slug": "padaria-do-bairro",
         *         "nome": "Padaria do Bairro",
         *         "adminNome": "Admin Padaria",
         *         "adminEmail": "admin@padaria-do-bairro.com.br",
         *         "adminSenha": "SUA_SENHA"
         *       }'
         *     ```
         */
        post: operations["criarTenant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/documentos-legais/{tipo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Texto em vigor de um documento (`termos` ou `privacidade`) */
        get: operations["atual"];
        put?: never;
        /**
         * Publica o texto como a próxima versão
         * @description A versão publicada nunca muda: o aceite de cada lojista aponta para o texto que ele leu. Quem se cadastrar a partir de agora aceita esta versão.
         */
        post: operations["publicar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/catalogo/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listarProdutos"];
        put?: never;
        post: operations["criarProduto"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/catalogo/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listarCategorias"];
        put?: never;
        post: operations["criarCategoria"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/billing/planos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list"];
        put?: never;
        /**
         * Cria um plano pago
         * @description Defina o escopo (limite de pedidos, dominio proprio, cores) e o valor mensal, o anual ou os dois. O plano gratuito ja existe.
         */
        post: operations["create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/fila/{pedidoId}/iniciar-rota": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pega o pedido e inicia a rota
         * @description Atomico: se outro entregador tocou primeiro, responde **409**
         *     com mensagem pronta para mostrar. Tambem 409 quando ja existe
         *     uma corrida em andamento. O pedido passa a `saiu_para_entrega`.
         */
        post: operations["iniciarRota"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}/posicoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia posicoes em lote
         * @description So grava com a corrida em andamento. Depois de concluida a
         *     resposta traz `rastreioAtivo: false` e o app para de enviar.
         */
        post: operations["posicoes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}/devolver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["devolver"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}/concluir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["concluir"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}/comprovante": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["comprovante"];
        put?: never;
        /**
         * Envia a foto do comprovante de pagamento (opcional)
         * @description Multipart com o campo `arquivo` (JPEG, PNG ou WebP, ate 5 MB).
         *     Vale com a corrida em andamento ou ja concluida; enviar de novo
         *     troca a foto. Entrega devolvida responde **409**. A foto nao tem
         *     URL publica: so sai pelas rotas autenticadas.
         */
        post: operations["enviarComprovante"];
        delete: operations["removerComprovante"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/conta/excluir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Exclui a conta do entregador (só na loja em que ele está logado)
         * @description Pede a senha. Os dados pessoais saem **da loja do token, e só dela**: ficam
         *     um registro inativo e anônimo, para o histórico das entregas, e a loja não
         *     pode reativá-lo. As outras lojas da mesma pessoa não são afetadas. **422**
         *     com entrega em andamento ou senha errada. Depois disso, o token deixa de
         *     valer.
         */
        post: operations["excluirConta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Entra no app do entregador
         * @description Tres campos:
         *
         *     - `empresa` — o **codigo numerico** da empresa (ou o slug da loja);
         *     - `identificador` — celular, usuario, e-mail, CPF **ou** o ID
         *       gerado pelo sistema, todos no mesmo campo;
         *     - `senha`.
         *
         *     Credencial errada devolve sempre o mesmo **401**, sem dizer qual
         *     campo falhou.
         *
         *     `termosVersao` é a versão dos termos do app (`GET /api/legal/entregador`)
         *     que a pessoa marcou que leu e aceita. Sem o aceite da versão em vigor, o
         *     login responde **422** com `codigo` = `TERMOS_PENDENTES` (primeiro acesso a
         *     esta empresa ou termos novos); quem já aceitou entra sem mandar. Depois de 5 erros seguidos para o mesmo
         *     identificador, **429** por 15 minutos.
         *
         *     O token abre apenas `/api/entregador/**` — em `/api/admin/**`
         *     ele recebe 403.
         *
         *     ```bash
         *     curl -X POST "$API/api/entregador/auth/login" \
         *       -H 'Content-Type: application/json' \
         *       -d '{"empresa":"482913","identificador":"62988887777","senha":"SuaSenha"}'
         *     ```
         */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/billing/webhook/{name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Aviso de pagamento do provedor
         * @description Cadastre esta URL no painel do provedor: `POST /api/billing/webhook/{nome-do-provedor}`.
         */
        post: operations["receive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/senha/validar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confere se o link ainda vale
         * @description **204** vale; **422** inválido ou expirado.
         */
        post: operations["validar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/senha/redefinir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Define a senha nova
         * @description Usa o link uma vez. As sessões abertas antes da troca deixam de valer.
         */
        post: operations["redefinir"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/senha/esqueci": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia o link de redefinição de senha por e-mail
         * @description Responde **204** sempre, exista o e-mail ou não (ninguém descobre quem tem conta). **429** quando a mesma origem pede demais. O link vale 1 hora.
         */
        post: operations["esqueci"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/sair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Encerra a sessao deste token
         * @description **204** sempre. As outras sessoes da pessoa continuam abertas.
         */
        post: operations["sair"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Primeiro passo da entrada do admin: a senha
         * @description Serve para o **admin da loja** (`ADMIN_LOJA`) e o **admin da plataforma**
         *     (`ADMIN_PLATAFORMA`). A senha certa **nao abre a sessao**: devolve um
         *     `desafio` e a `etapa` que falta.
         *
         *     - `CODIGO`: um codigo de 6 numeros foi para o e-mail confirmado da conta.
         *       Mande `desafio` e `codigo` em `/api/auth/codigo` para receber o token.
         *     - `INFORMAR_EMAIL`: a conta ainda nao confirmou um e-mail. Informe um em
         *       `/api/auth/codigo/email`; o codigo vai para ele.
         *     - `SESSAO`: saida de emergencia ligada no servidor; o token vem em `sessao`.
         *
         *     **401** senha errada; **429** tentativas demais desta rede; **503** envio de
         *     e-mail fora do ar.
         */
        post: operations["login_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/codigo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Segundo passo: confere o codigo e devolve o token
         * @description O codigo vale 15 minutos, 5 tentativas e uma vez so. O token vale 8 horas:
         *     copie o campo `token`, clique em **Authorize** e cole em `bearerAuth`.
         *     **422** para codigo errado, vencido ou ja usado (sem dizer qual).
         */
        post: operations["confirmarCodigo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/codigo/reenviar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Manda outro codigo
         * @description **204** sempre. Ate 3 reenvios por entrada.
         */
        post: operations["reenviarCodigo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/codigo/email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Primeiro acesso: informa o e-mail que recebe os codigos
         * @description So na etapa `INFORMAR_EMAIL`. O e-mail fica valendo quando o codigo for confirmado.
         */
        post: operations["informarEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/cadastro": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Primeiro passo do cadastro: os dados da loja e do responsável
         * @description Guarda os dados por 15 minutos e manda um código de 6 números para o e-mail
         *     do responsável. **202** com o `desafio`; confirme em
         *     `/api/auth/cadastro/confirmar`.
         *
         *     A resposta é a mesma quando o e-mail ou o CNPJ já têm cadastro: nesse caso
         *     quem recebe a explicação é só o dono do e-mail informado.
         *
         *     Erros: `422` para dado inválido (CNPJ, CPF, telefone, CEP, endereço do
         *     cardápio), `409` se os termos mudaram e `429` quando a mesma origem tenta
         *     demais em pouco tempo.
         */
        post: operations["cadastrar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/cadastro/confirmar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Segundo passo: confirma o código, cria a loja e abre a sessão
         * @description Resposta igual à do login confirmado: o `token` abre as rotas `/api/admin/**`.
         *     A loja nasce no **plano grátis**, **fechada e sem produtos**.
         *     **422** para código errado, vencido ou já usado.
         */
        post: operations["confirmar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/atendente/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Entra no painel do atendente e devolve o token
         * @description Como o login do entregador no app: a **empresa** (codigo ou endereco do
         *     cardapio), o **usuario** que o admin da loja cadastrou e a senha. O token
         *     abre as rotas `/api/admin/**`, menos o plano (`/api/admin/billing/**`) e o
         *     cadastro de atendentes (`/api/admin/atendentes/**`), que respondem 403.
         *
         *     - **401** — empresa, usuario ou senha invalidos (sem dizer qual)
         *     - **429** — tentativas demais; aguarde alguns minutos
         */
        post: operations["loginAtendente"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/secoes/{chave}/icone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia ou troca a imagem do icone
         * @description Campo `arquivo`: JPEG, PNG ou WebP, ate 5 MB. Medida: 240 x 240.
         */
        post: operations["icone"];
        /** Tira a imagem do icone: volta a foto de um produto da secao */
        delete: operations["removerIcone"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_2"];
        put?: never;
        post: operations["criar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/produtos/{id}/foto": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia a foto de um produto
         * @description Recebe o arquivo em `multipart/form-data` (campo `arquivo`),
         *     guarda no servidor e grava a URL em `fotoUrl` do produto.
         *
         *     Aceita **JPEG, PNG e WebP**, ate **5 MB**, com o formato conferido
         *     pela assinatura do arquivo. A foto anterior e apagada — exceto
         *     quando vinha do catalogo publico, que e compartilhado e nao pode
         *     ser alterado por uma loja.
         *
         *     ```bash
         *     curl -X POST "$API/api/admin/produtos/12/foto"   -H "Authorization: Bearer $TOKEN_LOJA"   -F "arquivo=@pizza.jpg"
         *     ```
         */
        post: operations["enviarFoto"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/produtos/remocao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["remover_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/produtos/previa-remocao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["previaRemocao"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/liberar-entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["liberarEntrega"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/itens/{itemId}/substituto-em-falta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["substitutoEmFalta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/conferencia": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["resumo"];
        put?: never;
        post: operations["conferir"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/concluir-entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["concluirEntrega"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/cancelamento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancelar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/confirmar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirma o recebimento do pedido pelo numero
         * @description O pedido nasce `pendente` e fora da lista. Quando a mensagem
         *     chega no WhatsApp, o atendente informa o numero (ou cola o link)
         *     e o pedido passa a `novo`.
         *
         *     - **404** — numero inexistente nesta loja (inclusive de outra loja)
         *     - **409** — ja confirmado
         *     - **422** — expirou sem confirmacao
         *
         *     A partir daqui o cliente ve o link de acompanhamento.
         */
        post: operations["confirmar_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/importar/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["produtos"];
        put?: never;
        post: operations["importarProdutos"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/importar/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["categorias"];
        put?: never;
        post: operations["importarCategorias"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/fornecedores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_3"];
        put?: never;
        post: operations["criar_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/entregadores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_4"];
        put?: never;
        post: operations["criar_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/empresa/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baixa a logo da loja
         * @description Devolve o **arquivo** da logo, nao um JSON. O endereco e
         *     estavel — continua o mesmo depois de trocar a imagem.
         *
         *     O `logoUrl` em `GET /api/admin/empresa` continua existindo e
         *     aponta para o arquivo versionado, melhor para cache longo.
         *     Use este aqui quando quiser um endereco fixo.
         *
         *     Responde **404** quando a loja ainda nao tem logo.
         *
         *     ```bash
         *     curl "$API/api/admin/empresa/logo"   -H "Authorization: Bearer $TOKEN_LOJA" -o logo.png
         *     ```
         */
        get: operations["baixarLogo"];
        put?: never;
        /**
         * Envia a logo da loja
         * @description Recebe o arquivo em `multipart/form-data` (campo `arquivo`),
         *     guarda no servidor e grava a URL em `logoUrl` da empresa.
         *
         *     Aceita **JPEG, PNG e WebP**, ate **5 MB**. O formato e conferido
         *     pela assinatura do arquivo, nao pela extensao. Cada loja grava no
         *     proprio diretorio, e a logo anterior e apagada.
         *
         *     ```bash
         *     curl -X POST "$API/api/admin/empresa/logo"   -H "Authorization: Bearer $TOKEN_LOJA"   -F "arquivo=@minha-logo.png"
         *     ```
         *
         *     Resposta: `{"logoUrl": "https://.../imagens/loja_x/logo-a1b2c3d4.png"}`
         */
        post: operations["enviarLogo"];
        /** Remove a logo da loja */
        delete: operations["removerLogo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/empresa/faixas-entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listarFaixas"];
        put?: never;
        post: operations["criarFaixa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/cupons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_5"];
        put?: never;
        /**
         * Cria um cupom
         * @description Vale sozinho, sem codigo, quando os itens do pedido chegam em `minimo`. Com mais de
         *     um cupom ao alcance, entra o que mais desconta. Loja publica nao tem cupom (422).
         */
        post: operations["criar_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_6"];
        put?: never;
        post: operations["criar_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos/{id}/situacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["mudar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos/{id}/envio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["enviar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos/{id}/anexos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Anexa um arquivo ao pedido de compra
         * @description PDF, XML, JPEG, PNG ou WebP, conferido pelo conteudo; ate 5 MB cada e 15 por pedido.
         */
        post: operations["anexar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_7"];
        put?: never;
        post: operations["criar_5"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/categorias/remocao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["remover_5"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/categorias/previa-remocao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["previaRemocao_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/cobrancas/{id}/simular-pagamento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirma o pagamento (so no provedor simulado)
         * @description Existe so em desenvolvimento e teste; com provedor real responde 403.
         */
        post: operations["simulatePayment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/assinatura/contratar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Contrata um plano e gera o pagamento
         * @description Formas: `pix` (codigo copia e cola, vale 30 minutos), `boleto` (linha
         *     digitavel, vence em 3 dias uteis) e `cartao` (aprovado ou recusado na
         *     hora; no plano anual, em ate 12x sem juros). O plano so passa a valer
         *     quando o pagamento e confirmado. Responde **503** se nao ha provedor
         *     de pagamento configurado.
         */
        post: operations["subscribe"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/banners": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_8"];
        put?: never;
        /**
         * Cria um banner, ainda sem imagem
         * @description So aparece no cardapio depois de receber a imagem em `POST /{id}/imagem`.
         */
        post: operations["criar_6"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/banners/{id}/imagem": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia ou troca a imagem do banner
         * @description `multipart/form-data`, campo `arquivo`: JPEG, PNG ou WebP, ate 5 MB, com o formato
         *     conferido pelo conteudo. A imagem anterior e apagada.
         *
         *     Medidas: carrossel 1200 x 560; capa 600 x 900.
         */
        post: operations["imagem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/atendentes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_9"];
        put?: never;
        post: operations["criar_7"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/tenants/{id}/tipo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Define se a loja e publica ou privada
         * @description - `PRIVADA` (padrao): vendedora. O pedido vai sempre para o WhatsApp
         *       cadastrado pela loja; a tela nao pede numero e outro e recusado.
         *     - `PUBLICA`: nao vende, so ajuda no pedido a uma loja de terceiros. O
         *       cliente informa o WhatsApp de destino e o cardapio avisa que os precos
         *       sao de referencia.
         */
        patch: operations["alterarTipo"];
        trace?: never;
    };
    "/api/plataforma/tenants/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Ativa ou desativa a loja
         * @description Desativada, o cardápio público da loja (`/api/public/{slug}/**`) responde
         *     404 com `codigo: LOJA_INDISPONIVEL`. O painel da loja, o login do lojista,
         *     do atendente e do entregador continuam funcionando.
         */
        patch: operations["alterarStatus"];
        trace?: never;
    };
    "/api/admin/produtos/ativacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["alterarAtivacao"];
        trace?: never;
    };
    "/api/admin/pedidos/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["atualizarStatus"];
        trace?: never;
    };
    "/api/admin/entregadores/{id}/ativo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["alterarAtivo"];
        trace?: never;
    };
    "/api/admin/empresa/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["alterarStatus_1"];
        trace?: never;
    };
    "/api/admin/categorias/ativacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["alterarAtivacao_1"];
        trace?: never;
    };
    "/api/admin/avaliacoes/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Oculta ou volta a mostrar o comentario
         * @description So o texto: a nota continua na media. So o administrador da loja.
         */
        patch: operations["ocultar"];
        trace?: never;
    };
    "/api/public/{slug}/vitrine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Pagina inicial do cardapio em secoes
         * @description Oferta do dia (so com preco promocional cadastrado), epoca do ano (Natal,
         *     Pascoa, festa junina...) e uma secao por categoria, cada uma com ate 10
         *     produtos: o mais vendido de cada tipo. Traz tambem os banners da loja que estao no ar:
         *     `carrossel` no topo ou antes de uma secao, e `capa` na propria secao. `icone` diz quais
         *     secoes entram nos atalhos do alto da pagina.
         *
         *     Loja com menos de 25 produtos devolve `secoes` vazio: use `/produtos`.
         */
        get: operations["vitrine"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista os produtos do cardapio
         * @description Devolve apenas produtos **ativos** de categorias **ativas**,
         *     agrupaveis por categoria no cliente. Em cada categoria, os mais vendidos vem primeiro.
         *
         *     Filtros opcionais:
         *     - `busca` — nome, marca, tipo ou categoria, do mais para o menos relevante.
         *       Palavra digitada errada e trocada pela mais parecida, e a busca que valeu
         *       vem no cabecalho `X-Busca-Corrigida` (codificada para URL)
         *     - `categoriaId` — restringe a uma categoria
         *     - `secao` — os produtos de uma secao da `/vitrine` que nao e categoria
         *       (`oferta-do-dia`, `natal`); vazio quando ela nao esta no ar hoje
         *     - `grupo` — so um tipo de produto (`cervejas`), dos que `/grupos` devolve para a
         *       mesma `categoriaId` ou `secao`; vazio quando ele nao existe
         *     - `ids` — so estes produtos, ate 200, para conferir preco e venda de uma lista salva;
         *       o que saiu da loja nao vem, e os outros filtros sao ignorados
         *     - `secao=da-sua-regiao` — so os regionais que se acham no estado da pessoa
         *     - `limite` (1 a 100) e `pular` — so uma parte da lista. O total vem sempre
         *       no cabecalho `X-Total-Produtos`
         *
         *     Na loja PUBLICA, produto regional so vem para quem esta num estado em que ele se acha, pelo
         *     IP. Sem estado conhecido, so os nacionais.
         *     `ids` traz tambem os de outros estados.
         *
         *     ```bash
         *     TOKEN_SESSAO=$(curl -s -X POST "$API/api/public/{slug}/sessao"   | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
         *
         *     curl -s "$API/api/public/{slug}/produtos"   -H "Authorization: Bearer $TOKEN_SESSAO"
         *
         *     # com filtro
         *     curl -s "$API/api/public/{slug}/produtos?busca=arroz"   -H "Authorization: Bearer $TOKEN_SESSAO"
         *     ```
         */
        get: operations["produtos_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/produtos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["produto_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/produtos/{id}/substitutos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["substitutos"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/produtos/{id}/detalhes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * O que a tela do produto mostra abaixo dele
         * @description `informacoes` e o texto que a loja escreveu, ausente quando nao ha. `pecaTambem` traz ate
         *     10 produtos que costumam ir junto (cafe com acucar, filtro e leite), os mais vendidos de cada
         *     tipo; sem combinacao conhecida, outros da mesma categoria. Vale nas lojas PUBLICA e PRIVADA.
         */
        get: operations["detalhes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/pedidos/{numero}/rastreio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["rastreio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/pedidos/{numero}/acompanhamento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resumo e acompanhamento do pedido
         * @description O que o cliente ve no link do pedido. Exige, alem da sessao do
         *     cardapio, a chave do pedido no cabecalho `X-Pedido-Token`.
         *     Numero errado e chave errada respondem o mesmo **404**.
         *
         *     `rastreio` so vem com um entregador a caminho, e a posicao dele
         *     some assim que a entrega e concluida.
         */
        get: operations["acompanhamento"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/marcas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Marcas para preferir no montador de lista
         * @description Ate 40 marcas da loja, das que podem entrar numa lista. Sem `busca`, as que tem mais produtos.
         *     Se nenhuma tem o que foi digitado, vem as mais parecidas na escrita ou no som, com `parecidas`
         *     verdadeiro: "neslte" traz Nestle, para a pessoa confirmar.
         */
        get: operations["marcas"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/loja": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["loja"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Baixa a logo da loja
         * @description Devolve o **arquivo** da logo desta loja.
         *
         *     O `logoUrl` em `GET /api/public/{slug}/loja` continua disponivel
         *     e aponta para o arquivo versionado — melhor para cache longo.
         *     Use este endereco quando quiser um link fixo.
         *
         *     Responde **404** quando a loja nao tem logo.
         *
         *     ```bash
         *     curl "$API/api/public/catalogo/logo"   -H "Authorization: Bearer $TOKEN_SESSAO" -o logo.png
         *     ```
         */
        get: operations["logo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/grupos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Os produtos de uma secao separados por tipo
         * @description "Bebidas" vem em cervejas, refrigerantes, sucos... Informe `categoriaId` ou `secao`, como
         *     em `/produtos`. Cada grupo traz os 10 mais vendidos; a lista completa
         *     vem de `/produtos?categoriaId=&grupo=`. O que nao tem tipo fica em `outros`, no fim.
         *
         *     Com menos de 25 produtos, ou todos do mesmo tipo, a resposta e uma lista vazia: use `/produtos`.
         */
        get: operations["grupos"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/formas-pagamento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["formasPagamento"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["categorias_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/public/{slug}/avaliacoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Avaliacoes da loja, das mais novas para as mais antigas
         * @description Vinte por pagina, com a media e quantas ha em cada nota. Loja publica: **404**.
         */
        get: operations["listar_10"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/servidor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Saude do servidor e dos servicos
         * @description CPU, memoria, disco, servicos no ar e ocorrencias, da ultima verificacao do vigia.
         */
        get: operations["situacao"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/footprints": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lista o rastro de operações, do mais recente para o mais antigo
         * @description Filtre por loja, por usuário e/ou por ação (`CADASTRO_LOJISTA`, `LOJA_CRIADA`, `ASSINATURA_CONTRATADA`...). Cada linha traz o IP, o aparelho e a rota de onde a operação saiu.
         */
        get: operations["listar_11"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/documentos-legais/{tipo}/versoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Todas as versões publicadas, da mais nova para a mais antiga */
        get: operations["historico"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/documentos-legais/{tipo}/versoes/{versao}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Texto de uma versão antiga */
        get: operations["versao"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/billing/resumo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Numeros da plataforma
         * @description Lojas e usuarios cadastrados, lojas novas, lojas por plano e receita mensal estimada das assinaturas vigentes.
         */
        get: operations["summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/analises": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Uso das lojas num periodo
         * @description Visitas, buscas (e as que nao acharam nada), produtos mais vistos e mais postos no carrinho,
         *     estados, aparelhos e pedidos, com os mesmos totais do periodo anterior para comparar.
         *
         *     Sem `de` e `ate`, os ultimos 30 dias; no maximo 366. `loja` restringe a uma. Os dias sao os de
         *     Brasilia, com as duas pontas incluidas.
         */
        get: operations["analisar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/plataforma/analises/origens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * De onde vem as lojas novas
         * @description Visitas ao site da plataforma e lojas criadas, por origem, com as campanhas e as paginas que
         *     mais trouxeram lojas. Vale a primeira origem de cada pessoa. O periodo segue a mesma regra das
         *     analises.
         */
        get: operations["origens"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/planos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Planos disponíveis para contratar, com preços
         * @description Sem dados internos (quantas lojas assinam cada plano).
         */
        get: operations["list_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/lojas-publicas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lojas públicas no ar
         * @description Endereço, nome e tipo. A loja que vende só aparece se autorizou; a desativada, nunca.
         */
        get: operations["listar_12"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/legal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Versões em vigor dos termos e da política
         * @description Sem o texto. O cadastro usa estas versões e confere que a pessoa aceitou as atuais.
         */
        get: operations["atuais"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/legal/{tipo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Texto em vigor
         * @description `tipo`: `termos` ou `privacidade`.
         */
        get: operations["atual_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/historico": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["historico_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/fila": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Pedidos prontos para entrega
         * @description So entra aqui pedido **confirmado pela loja**, para entrega,
         *     ja em separacao e sem entregador. Com corrida em andamento a
         *     lista vem vazia e `corridaAtivaId` vem preenchido.
         *
         *     `latitude`/`longitude` sao do destino; o app mede a distancia a
         *     partir da posicao do entregador e marca o mais proximo.
         */
        get: operations["fila"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/eu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["eu"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/entregas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["detalhar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/entregador/corrida": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["corridaAtual"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/eu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["eu_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/cadastro/slug-disponivel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Confere se o endereço do cardápio está livre
         * @description Devolve `disponivel` e, quando não está, o `motivo`.
         */
        get: operations["slugDisponivel"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/cadastro/secoes-sugeridas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Seções sugeridas para a página inicial de uma loja nova
         * @description Quem cria a loja liga, desliga, renomeia e ordena, e manda em `secoes`.
         */
        get: operations["secoesSugeridas"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/cadastro/cupom": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Confere um cupom de indicação
         * @description Diz só se o cupom vale. **429** depois de muitos cupons errados da mesma origem.
         */
        get: operations["cupom"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_13"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["buscar_5"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/rastreio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Rastreio da entrega do pedido, para o painel da loja
         * @description Quem esta levando (nome inteiro), a posicao e a trilha com a corrida em
         *     andamento, e a rota planejada. Nulo enquanto nenhum entregador saiu.
         *     Com `aposId`, so as posicoes novas (para o mapa atualizar sem baixar tudo).
         */
        get: operations["rastreio_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["entrega"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/comprovante-entrega": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["comprovanteEntrega"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/{id}/avaliacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["doPedido"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/pendentes/{numero}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["pendente"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/pedidos/contagem": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["contagem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/notificacoes/pedidos/{pedidoId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** O que foi enviado ao cliente sobre um pedido (e por que algo não foi) */
        get: operations["doPedido_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/fornecedores/{id}/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["produtos_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/fornecedores/{id}/precos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["precos"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/entregadores/acesso-app": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["acessoApp"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/resultado": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lucro bruto estimado e produtos que mais saem
         * @description Conta os pedidos concluidos dos ultimos `dias` (1 a 366), sem o frete e ja com o cupom
         *     descontado. O lucro so soma o que tem preco de compra; `receitaComCusto` diz quanto da
         *     receita ele cobre. Vale o preco de compra do dia da venda.
         */
        get: operations["resultado"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["procurar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/compras/pedidos/{id}/anexos/{anexoId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["baixar"];
        put?: never;
        post?: never;
        delete: operations["removerAnexo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/planos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Planos que a loja pode contratar */
        get: operations["plans"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/indicacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Cupom de indicacao da loja
         * @description O cupom para passar a outras lojas e os descontos ganhos. **204** na loja publica ou quando nenhum plano aceita indicacao.
         */
        get: operations["referral"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/cobrancas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/cobrancas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Situacao de um pagamento
         * @description A tela consulta isto de tempos em tempos para detectar o Pix pago.
         */
        get: operations["charge"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/assinatura": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Plano atual, uso do mes e pagamento em aberto */
        get: operations["subscription"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/avaliacoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_14"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/atendentes/acesso": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Codigo da empresa que o atendente informa para entrar no painel */
        get: operations["acesso"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/empresa/faixas-entrega/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removerFaixa"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/billing/assinatura/pendente": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Desiste do Pix ou boleto em aberto */
        delete: operations["cancelPending"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AdicionalEscolhido: {
            nome: string;
            preco: number;
        };
        ClienteRequest: {
            nome: string;
            telefone: string;
            /** Format: email */
            email?: string;
        };
        CriarPedidoRequest: {
            cliente: components["schemas"]["ClienteRequest"];
            tipo: string;
            endereco?: components["schemas"]["EnderecoRequest"];
            formaPagamento: string;
            trocoPara?: number;
            observacao?: string;
            itens: components["schemas"]["ItemRequest"][];
            whatsappDestino?: string;
        };
        EnderecoRequest: {
            /** Format: int64 */
            id?: number;
            apelido?: string;
            cep?: string;
            rua?: string;
            numero?: string;
            complemento?: string;
            bairro?: string;
            cidade?: string;
            uf?: string;
            referencia?: string;
            latitude?: number;
            longitude?: number;
        };
        ItemRequest: {
            /** Format: int64 */
            produtoId: number;
            /** Format: int32 */
            qtd: number;
            adicionais?: components["schemas"]["AdicionalEscolhido"][];
            observacao?: string;
            preferenciaFalta?: string;
            /** Format: int64 */
            substitutoProdutoId?: number;
        };
        ItemResponse: {
            /** Format: int64 */
            id?: number;
            /** Format: int64 */
            produtoId?: number;
            nomeProduto?: string;
            /** Format: int32 */
            qtd?: number;
            precoUnit?: number;
            adicionais?: components["schemas"]["AdicionalEscolhido"][];
            observacao?: string;
            preferenciaFalta?: string;
            /** Format: int64 */
            substitutoProdutoId?: number;
            substitutoNome?: string;
            situacao?: string;
            valorFinal?: number;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
        };
        PedidoResponse: {
            /** Format: int64 */
            id?: number;
            numero?: string;
            tipo?: string;
            status?: string;
            clienteNome?: string;
            clienteTelefone?: string;
            enderecoResumo?: string;
            distanciaKm?: number;
            formaPagamento?: string;
            trocoPara?: number;
            subtotal?: number;
            ajustes?: number;
            frete?: number;
            totalAjustado?: number;
            /** Format: int32 */
            tempoMin?: number;
            /** Format: int32 */
            tempoMax?: number;
            instrucoes?: string;
            observacao?: string;
            motivoCancelamento?: string;
            /** Format: date-time */
            createdAt?: string;
            itens?: components["schemas"]["ItemResponse"][];
            whatsappUrl?: string;
            confirmado?: boolean;
            acompanhamentoToken?: string;
            desconto?: number;
            cupom?: string;
        };
        CatalogoProdutoRequest: {
            nome: string;
            descricao?: string;
            /** Format: int64 */
            categoriaId: number;
            precoSugerido: number;
            fotoUrl?: string;
            ativo?: boolean;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
            informacoes?: string;
        };
        CatalogoProdutoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            descricao?: string;
            /** Format: int64 */
            categoriaId?: number;
            categoriaNome?: string;
            precoSugerido?: number;
            fotoUrl?: string;
            ativo?: boolean;
            jaEstaNaSuaLoja?: boolean;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
            informacoes?: string;
        };
        CatalogoCategoriaRequest: {
            nome: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
        };
        CatalogoCategoriaResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
            /** Format: int64 */
            totalProdutos?: number;
            jaEstaNaSuaLoja?: boolean;
        };
        PlanoRequest: {
            nome: string;
            descricao?: string;
            /** Format: int32 */
            limitePedidosMes?: number;
            dominioProprio?: boolean;
            personalizacaoCores?: boolean;
            ativo?: boolean;
            /** Format: int32 */
            ordem?: number;
            precos?: components["schemas"]["PrecoRequest"][];
            /** Format: int32 */
            primeiroMesPercentual?: number;
            /** Format: int32 */
            indicacaoDescontoPercentual?: number;
        };
        PrecoRequest: {
            periodo: string;
            valor: number;
        };
        PlanoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            descricao?: string;
            gratuito?: boolean;
            ativo?: boolean;
            /** Format: int32 */
            limitePedidosMes?: number;
            dominioProprio?: boolean;
            personalizacaoCores?: boolean;
            /** Format: int32 */
            ordem?: number;
            precos?: components["schemas"]["PrecoResponse"][];
            /** Format: int64 */
            assinantes?: number;
            /** Format: int32 */
            primeiroMesPercentual?: number;
            /** Format: int32 */
            indicacaoDescontoPercentual?: number;
        };
        PrecoResponse: {
            periodo?: string;
            valor?: number;
        };
        RotaRequest: {
            pontos: number[][];
            /** Format: int32 */
            distanciaM?: number;
            /** Format: int32 */
            duracaoS?: number;
        };
        SecaoRequest: {
            chave?: string;
            titulo: string;
            busca?: string;
            ativo?: boolean;
            icone?: boolean;
        };
        SecoesRequest: {
            secoes: components["schemas"]["SecaoRequest"][];
        };
        SecaoDaLojaResponse: {
            chave?: string;
            /** @enum {string} */
            tipo?: "OFERTA" | "EPOCA" | "TEMA" | "CATEGORIA" | "BUSCA";
            titulo?: string;
            busca?: string;
            periodo?: string;
            ativo?: boolean;
            icone?: boolean;
            iconeUrl?: string;
        };
        PeriodoRequest: {
            /** @enum {string} */
            tipo: "ANO_TODO" | "PANETONE" | "CHESTER" | "OVO_DE_PASCOA";
            inicio: string;
            fim: string;
        };
        PeriodosRequest: {
            periodos: components["schemas"]["PeriodoRequest"][];
        };
        PeriodoResponse: {
            /** @enum {string} */
            tipo?: "ANO_TODO" | "PANETONE" | "CHESTER" | "OVO_DE_PASCOA";
            inicio?: string;
            fim?: string;
            inicioPadrao?: string;
            fimPadrao?: string;
            noAr?: boolean;
            /** Format: int64 */
            produtos?: number;
        };
        AdicionalRequest: {
            nome: string;
            preco: number;
            /** Format: int32 */
            ordem?: number;
        };
        ProdutoRequest: {
            nome: string;
            descricao?: string;
            /** Format: int64 */
            categoriaId: number;
            preco: number;
            precoPromocional?: number;
            fotoUrl?: string;
            ativo?: boolean;
            destaque?: boolean;
            adicionais?: components["schemas"]["AdicionalRequest"][];
            soReembolso?: boolean;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
            /** @enum {string} */
            sazonal?: "ANO_TODO" | "PANETONE" | "CHESTER" | "OVO_DE_PASCOA";
            precoAtacado?: number;
            /** Format: int32 */
            atacadoMinimo?: number;
            informacoes?: string;
            aceitaObservacao?: boolean;
        };
        AdicionalResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            preco?: number;
            /** Format: int32 */
            ordem?: number;
        };
        ProdutoResponse: {
            /** Format: int64 */
            id?: number;
            origem?: string;
            /** Format: int64 */
            catalogoProdutoId?: number;
            nome?: string;
            descricao?: string;
            /** Format: int64 */
            categoriaId?: number;
            categoriaNome?: string;
            preco?: number;
            precoPromocional?: number;
            precoEfetivo?: number;
            fotoUrl?: string;
            ativo?: boolean;
            destaque?: boolean;
            adicionais?: components["schemas"]["AdicionalResponse"][];
            soReembolso?: boolean;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
            /** @enum {string} */
            sazonal?: "ANO_TODO" | "PANETONE" | "CHESTER" | "OVO_DE_PASCOA";
            precoAtacado?: number;
            /** Format: int32 */
            atacadoMinimo?: number;
            informacoes?: string;
            aceitaObservacao?: boolean;
        };
        PreferenciasRequest: {
            email: boolean;
            whatsapp: boolean;
        };
        PreferenciasResponse: {
            email?: boolean;
            whatsapp?: boolean;
            emailDisponivel?: boolean;
            whatsappDisponivel?: boolean;
            simulado?: boolean;
        };
        FornecedorRequest: {
            nome: string;
            /** Format: email */
            email?: string;
            telefone?: string;
            endereco?: string;
        };
        FornecedorResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            email?: string;
            telefone?: string;
            endereco?: string;
            /** Format: int64 */
            produtos?: number;
        };
        EntregadorRequest: {
            nome: string;
            username?: string;
            cpf?: string;
            /** Format: email */
            email?: string;
            telefone?: string;
            senha?: string;
            ativo?: boolean;
        };
        EntregadorResponse: {
            /** Format: int64 */
            id?: number;
            codigo?: string;
            nome?: string;
            username?: string;
            cpf?: string;
            email?: string;
            telefone?: string;
            ativo?: boolean;
            emCorrida?: boolean;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            contaExcluidaEm?: string;
        };
        CodigoEntregaConfig: {
            ativo: boolean;
        };
        EmpresaRequest: {
            nomeFantasia: string;
            razaoSocial?: string;
            cnpj?: string;
            descricao?: string;
            logoUrl?: string;
            whatsapp?: string;
            telefone?: string;
            /** Format: email */
            email?: string;
            instagram?: string;
            cep?: string;
            rua?: string;
            numero?: string;
            complemento?: string;
            bairro?: string;
            cidade?: string;
            uf?: string;
            latitude?: number;
            longitude?: number;
            pedidoMinimo?: number;
            freteGratisAPartir?: number;
            aceitaRetirada?: boolean;
            lojaAberta?: boolean;
            /** Format: int32 */
            tempoEstimadoMin?: number;
            /** Format: int32 */
            tempoEstimadoMax?: number;
            fuso?: string;
            horarios?: components["schemas"]["HorarioRequest"][];
            formasPagamento?: components["schemas"]["FormaPagamentoRequest"][];
        };
        FormaPagamentoRequest: {
            tipo: string;
            ativo: boolean;
            chavePix?: string;
        };
        HorarioRequest: {
            /** Format: int32 */
            diaSemana: number;
            aberto: boolean;
            /**
             * Format: time
             * @example 08:00:00
             */
            abreAs?: string;
            /**
             * Format: time
             * @example 08:00:00
             */
            fechaAs?: string;
        };
        EmpresaResponse: {
            /** Format: int64 */
            id?: number;
            nomeFantasia?: string;
            razaoSocial?: string;
            cnpj?: string;
            descricao?: string;
            logoUrl?: string;
            whatsapp?: string;
            telefone?: string;
            email?: string;
            instagram?: string;
            cep?: string;
            rua?: string;
            numero?: string;
            complemento?: string;
            bairro?: string;
            cidade?: string;
            uf?: string;
            latitude?: number;
            longitude?: number;
            pedidoMinimo?: number;
            freteGratisAPartir?: number;
            aceitaRetirada?: boolean;
            lojaAberta?: boolean;
            /** Format: int32 */
            tempoEstimadoMin?: number;
            /** Format: int32 */
            tempoEstimadoMax?: number;
            fuso?: string;
            horarios?: components["schemas"]["HorarioResponse"][];
            formasPagamento?: components["schemas"]["FormaPagamentoResponse"][];
        };
        FormaPagamentoResponse: {
            /** Format: int64 */
            id?: number;
            tipo?: string;
            ativo?: boolean;
            chavePix?: string;
        };
        HorarioResponse: {
            /** Format: int64 */
            id?: number;
            /** Format: int32 */
            diaSemana?: number;
            aberto?: boolean;
            /**
             * Format: time
             * @example 08:00:00
             */
            abreAs?: string;
            /**
             * Format: time
             * @example 08:00:00
             */
            fechaAs?: string;
        };
        BuscaDaLojaRequest: {
            /** @enum {string} */
            ramo?: "MERCADINHO" | "PADARIA" | "ACOUGUE" | "HORTIFRUTI" | "BEBIDAS" | "ATACADO" | "PET_SHOP" | "PAPELARIA" | "OUTRO";
            naBusca: boolean;
        };
        BuscaDaLojaResponse: {
            /** @enum {string} */
            ramo?: "MERCADINHO" | "PADARIA" | "ACOUGUE" | "HORTIFRUTI" | "BEBIDAS" | "ATACADO" | "PET_SHOP" | "PAPELARIA" | "OUTRO";
            naBusca?: boolean;
            /** @enum {string} */
            tipo?: "PUBLICA" | "PRIVADA";
        };
        CupomRequest: {
            /** @enum {string} */
            tipo: "VALOR" | "PERCENTUAL";
            valor: number;
            minimo: number;
            teto?: number;
            /** Format: date */
            inicio?: string;
            /** Format: date */
            fim?: string;
            ativo?: boolean;
        };
        CupomResponse: {
            /** Format: int64 */
            id?: number;
            /** @enum {string} */
            tipo?: "VALOR" | "PERCENTUAL";
            valor?: number;
            minimo?: number;
            teto?: number;
            /** Format: date */
            inicio?: string;
            /** Format: date */
            fim?: string;
            ativo?: boolean;
            noAr?: boolean;
        };
        ProdutoCompraRequest: {
            /** Format: int64 */
            fornecedorId?: number;
            precoCompra?: number;
        };
        ProdutoCompraResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            precoVenda?: number;
            ativo?: boolean;
            /** Format: int64 */
            fornecedorId?: number;
            fornecedorNome?: string;
            precoCompra?: number;
        };
        ItemCompraRequest: {
            /** Format: int64 */
            produtoId: number;
            qtd: number;
            precoFornecedor?: number;
        };
        PedidoCompraRequest: {
            /** Format: int64 */
            fornecedorId: number;
            observacao?: string;
            itens: components["schemas"]["ItemCompraRequest"][];
        };
        AnexoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            tipo?: string;
            /** Format: int64 */
            tamanho?: number;
            /** Format: date-time */
            enviadoEm?: string;
        };
        ItemCompraResponse: {
            /** Format: int64 */
            produtoId?: number;
            nome?: string;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            qtd?: number;
            precoUnit?: number;
            precoDoFornecedor?: boolean;
            total?: number;
        };
        PedidoCompraResponse: {
            /** Format: int64 */
            id?: number;
            /** Format: int64 */
            fornecedorId?: number;
            fornecedorNome?: string;
            fornecedorEmail?: string;
            fornecedorTelefone?: string;
            /** @enum {string} */
            status?: "RASCUNHO" | "ENVIADO" | "RECEBIDO" | "CANCELADO";
            observacao?: string;
            /** @enum {string} */
            canal?: "WHATSAPP" | "EMAIL" | "OUTRO";
            /** Format: date-time */
            criadoEm?: string;
            /** Format: date-time */
            enviadoEm?: string;
            /** Format: date-time */
            recebidoEm?: string;
            total?: number;
            itens?: components["schemas"]["ItemCompraResponse"][];
            anexos?: components["schemas"]["AnexoResponse"][];
            /** Format: int32 */
            maximoAnexos?: number;
        };
        CategoriaCriarRequest: {
            nome: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
        };
        CategoriaResponse: {
            /** Format: int64 */
            id?: number;
            origem?: string;
            /** Format: int64 */
            catalogoCategoriaId?: number;
            nome?: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
            /** Format: int64 */
            totalProdutos?: number;
        };
        RenewalRequest: {
            enabled: boolean;
            /** Format: int32 */
            dueDay: number;
            method: string;
            payerName: string;
            payerDocument: string;
            /** Format: email */
            email: string;
        };
        CobrancaResponse: {
            /** Format: int64 */
            id?: number;
            metodo?: string;
            status?: string;
            valor?: number;
            /** Format: int32 */
            parcelas?: number;
            valorParcela?: number;
            plano?: string;
            periodo?: string;
            pixCopiaECola?: string;
            boletoLinhaDigitavel?: string;
            boletoCodigoBarras?: string;
            boletoUrl?: string;
            /** Format: date-time */
            expiraEm?: string;
            cartaoFinal?: string;
            cartaoBandeira?: string;
            motivoRecusa?: string;
            /** Format: date-time */
            pagoEm?: string;
            /** Format: date-time */
            criadaEm?: string;
        };
        RenewalResponse: {
            enabled?: boolean;
            /** Format: int32 */
            dueDay?: number;
            method?: string;
            payerName?: string;
            payerDocument?: string;
            email?: string;
            /** Format: date */
            nextDueDate?: string;
            /** Format: int32 */
            leadDays?: number;
            /** Format: int32 */
            graceDays?: number;
            openCharge?: components["schemas"]["CobrancaResponse"];
        };
        BannerRequest: {
            /** @enum {string} */
            tipo: "CARROSSEL" | "CAPA";
            descricao: string;
            secao?: string;
            /** @enum {string} */
            destinoTipo?: "NENHUM" | "SECAO" | "BUSCA" | "PRODUTO";
            destinoValor?: string;
            /** Format: date */
            inicio?: string;
            /** Format: date */
            fim?: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
        };
        BannerResponse: {
            /** Format: int64 */
            id?: number;
            /** @enum {string} */
            tipo?: "CARROSSEL" | "CAPA";
            imagemUrl?: string;
            descricao?: string;
            secao?: string;
            /** @enum {string} */
            destinoTipo?: "NENHUM" | "SECAO" | "BUSCA" | "PRODUTO";
            destinoValor?: string;
            /** Format: date */
            inicio?: string;
            /** Format: date */
            fim?: string;
            /** Format: int32 */
            ordem?: number;
            ativo?: boolean;
            noAr?: boolean;
        };
        AtivarAvaliacoesRequest: {
            ativas: boolean;
        };
        AtendenteRequest: {
            nome: string;
            usuario: string;
            senha?: string;
            ativo?: boolean;
        };
        AtendenteResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            usuario?: string;
            ativo?: boolean;
            /** Format: date-time */
            createdAt?: string;
        };
        OrigemRequest: {
            fonte?: string;
            midia?: string;
            campanha?: string;
            referencia?: string;
            pagina?: string;
        };
        UsoRequest: {
            /** @enum {string} */
            evento: "VISITA" | "PRODUTO" | "CARRINHO" | "BUSCA";
            produtoIds?: number[];
            termo?: string;
            /** Format: int32 */
            resultados?: number;
        };
        SessaoResponse: {
            token?: string;
            tipo?: string;
            /** Format: int64 */
            expiraEmMs?: number;
            sessaoId?: string;
        };
        AcharProdutosRequest: {
            itens: components["schemas"]["ItemDaPlanilha"][];
        };
        ItemDaPlanilha: {
            /** Format: int64 */
            codigo?: number;
            nome?: string;
        };
        ProdutoAchadoResponse: {
            produto?: components["schemas"]["ProdutoResponse"];
            certo?: boolean;
        };
        ConcluirConferenciaRequest: {
            itens: components["schemas"]["ItemConferidoRequest"][];
        };
        ItemConferidoRequest: {
            /** Format: int64 */
            itemId: number;
            situacao: string;
            preco?: number;
        };
        ConcluirConferenciaResponse: {
            whatsappUrl?: string;
        };
        AvaliarRequest: {
            /** Format: int32 */
            nota: number;
            comentario?: string;
        };
        AvaliacaoDoPedidoResponse: {
            numero?: string;
            loja?: string;
            nome?: string;
            /** Format: int32 */
            nota?: number;
            comentario?: string;
        };
        MontarListaRequest: {
            /** Format: int32 */
            dias: number;
            /** Format: int32 */
            pessoas: number;
            /** @enum {string} */
            foco: "EQUILIBRADO" | "SAUDAVEL" | "GULOSEIMAS" | "PRATICO";
            /** @enum {string} */
            prioridade: "EQUILIBRIO" | "PRECO_BAIXO" | "MARCAS_CONHECIDAS" | "QUALIDADE";
            partes: ("FRUTAS_E_VERDURAS" | "CARNES_E_OVOS" | "BASICOS" | "MASSAS_E_MOLHOS" | "LATICINIOS_E_FRIOS" | "CAFE_DA_MANHA" | "CONGELADOS_E_PRONTOS" | "DOCES_E_LANCHES" | "BEBIDAS" | "LIMPEZA" | "HIGIENE")[];
            marcas?: string[];
            orcamento?: number;
            conhecidos?: number[];
        };
        ItemDaListaResponse: {
            produto?: components["schemas"]["ProdutoResponse"];
            /** Format: int32 */
            quantidade?: number;
            /** Format: int32 */
            duraDias?: number;
        };
        ListaMontadaResponse: {
            total?: number;
            itens?: components["schemas"]["ItemDaListaResponse"][];
            ficouDeFora?: string[];
            talvezTenha?: string[];
            /** Format: int32 */
            jaComprados?: number;
            marcasNaoEncontradas?: string[];
        };
        NovoTenantRequest: {
            slug: string;
            nome: string;
            adminNome: string;
            /** Format: email */
            adminEmail: string;
            adminSenha: string;
            secoes?: components["schemas"]["SecaoRequest"][];
        };
        TenantResponse: {
            /** Format: int64 */
            id?: number;
            slug?: string;
            schemaName?: string;
            nome?: string;
            status?: string;
            /** @enum {string} */
            tipo?: "PUBLICA" | "PRIVADA";
        };
        PublicarRequest: {
            titulo: string;
            conteudo: string;
            resumoDaMudanca?: string;
        };
        DocumentoResponse: {
            /** Format: int64 */
            id?: number;
            tipo?: string;
            /** Format: int32 */
            versao?: number;
            titulo?: string;
            conteudo?: string;
            resumoDaMudanca?: string;
            /** Format: date-time */
            publicadoEm?: string;
            /** Format: int64 */
            publicadoPor?: number;
        };
        CorridaResponse: {
            /** Format: int64 */
            id?: number;
            status?: string;
            /** Format: int64 */
            pedidoId?: number;
            numero?: string;
            clienteNome?: string;
            clienteTelefone?: string;
            enderecoCompleto?: string;
            referencia?: string;
            latitude?: number;
            longitude?: number;
            formaPagamento?: string;
            trocoPara?: number;
            total?: number;
            observacao?: string;
            itens?: components["schemas"]["ItemCorrida"][];
            /** Format: date-time */
            iniciadaEm?: string;
            /** Format: date-time */
            finalizadaEm?: string;
            /** Format: int32 */
            raioChegadaM?: number;
            temComprovante?: boolean;
            /** Format: date-time */
            comprovanteEm?: string;
            exigeCodigo?: boolean;
        };
        ItemCorrida: {
            /** Format: int32 */
            qtd?: number;
            nome?: string;
            adicionais?: string[];
            observacao?: string;
        };
        PosicaoRequest: {
            latitude: number;
            longitude: number;
            precisaoM?: number;
            velocidadeMs?: number;
            direcaoGraus?: number;
            /** Format: date-time */
            registradaEm: string;
        };
        PosicoesRequest: {
            posicoes: components["schemas"]["PosicaoRequest"][];
        };
        PosicoesResponse: {
            /** Format: int32 */
            gravadas?: number;
            rastreioAtivo?: boolean;
        };
        DevolverRequest: {
            motivo: string;
            /** Format: date-time */
            ocorridaEm?: string;
        };
        ConcluirRequest: {
            observacao?: string;
            latitude?: number;
            longitude?: number;
            /** Format: date-time */
            ocorridaEm?: string;
            codigo?: string;
        };
        ExcluirContaRequest: {
            senha: string;
        };
        DadosRemovidosResponse: {
            loja?: string;
        };
        LoginEntregadorRequest: {
            empresa: string;
            identificador: string;
            senha: string;
            /** Format: int32 */
            termosVersao?: number;
        };
        EntregadorResumo: {
            /** Format: int64 */
            id?: number;
            codigo?: string;
            nome?: string;
        };
        LoginEntregadorResponse: {
            token?: string;
            tipo?: string;
            /** Format: int64 */
            expiraEmMs?: number;
            entregador?: components["schemas"]["EntregadorResumo"];
            loja?: components["schemas"]["LojaResumo"];
        };
        LojaResumo: {
            nome?: string;
            slug?: string;
            codigo?: string;
        };
        TokenRequest: {
            token: string;
        };
        RedefinirRequest: {
            token: string;
            senha: string;
        };
        EsqueciRequest: {
            email: string;
        };
        LoginRequest: {
            /** Format: email */
            email: string;
            senha: string;
        };
        EtapaLoginResponse: {
            etapa?: string;
            desafio?: string;
            /** Format: int64 */
            validadeMs?: number;
            sessao?: components["schemas"]["LoginResponse"];
        };
        LoginResponse: {
            token?: string;
            tipo?: string;
            /** Format: int64 */
            expiraEmMs?: number;
            /** Format: int64 */
            usuarioId?: number;
            nome?: string;
            email?: string;
            papel?: string;
            /** Format: int64 */
            tenantId?: number;
            tenantSlug?: string;
        };
        ConfirmarCodigoRequest: {
            desafio: string;
            codigo: string;
        };
        ReenviarCodigoRequest: {
            desafio: string;
        };
        InformarEmailRequest: {
            desafio: string;
            /** Format: email */
            email: string;
        };
        CadastroRequest: {
            nomeLoja: string;
            razaoSocial?: string;
            cnpj: string;
            slug: string;
            telefoneLoja: string;
            cep: string;
            rua: string;
            numero: string;
            complemento?: string;
            bairro: string;
            cidade: string;
            uf: string;
            nomeResponsavel: string;
            cpf: string;
            /** Format: email */
            email: string;
            celular: string;
            senha: string;
            aceitaTermos?: boolean;
            /** Format: int32 */
            termosVersao: number;
            /** Format: int32 */
            privacidadeVersao: number;
            fuso?: string;
            secoes?: components["schemas"]["SecaoRequest"][];
            cupom?: string;
            origem?: components["schemas"]["OrigemRequest"];
            /** @enum {string} */
            ramo?: "MERCADINHO" | "PADARIA" | "ACOUGUE" | "HORTIFRUTI" | "BEBIDAS" | "ATACADO" | "PET_SHOP" | "PAPELARIA" | "OUTRO";
            naBusca?: boolean;
        };
        LoginAtendenteRequest: {
            empresa: string;
            usuario: string;
            senha: string;
        };
        SelecaoRequest: {
            ids: number[];
        };
        ResultadoRemocaoResponse: {
            /** Format: int32 */
            removidosCatalogo?: number;
            /** Format: int32 */
            removidosProprios?: number;
            mensagens?: string[];
        };
        PreviaRemocaoResponse: {
            /** Format: int32 */
            totalCatalogo?: number;
            /** Format: int32 */
            totalProprios?: number;
            mensagens?: string[];
        };
        LiberarEntregaRequest: {
            motivo?: string;
        };
        ResumoConferenciaResponse: {
            pedido?: components["schemas"]["PedidoResponse"];
            subtotalOriginal?: number;
            ajustes?: number;
            frete?: number;
            totalAjustado?: number;
            nenhumItemDisponivel?: boolean;
            abaixoDoMinimo?: boolean;
            cancelamentoRecomendado?: boolean;
            alertas?: string[];
            whatsappResumoUrl?: string;
            whatsappCancelamentoUrl?: string;
        };
        ConferenciaRequest: {
            itens: components["schemas"]["ConferirItemRequest"][];
            instrucoes?: string;
        };
        ConferirItemRequest: {
            /** Format: int64 */
            itemId: number;
            situacao: string;
            substitutoTambemEmFalta?: boolean;
        };
        ConcluirEntregaPelaLojaRequest: {
            observacao?: string;
        };
        CancelarPedidoRequest: {
            motivo?: string;
        };
        ConfirmarPedidoRequest: {
            numero: string;
        };
        ImportarProdutosRequest: {
            catalogoProdutoIds: number[];
        };
        ResultadoImportacaoResponse: {
            /** Format: int32 */
            importados?: number;
            /** Format: int32 */
            ignorados?: number;
            mensagens?: string[];
        };
        ImportarCategoriasRequest: {
            catalogoCategoriaIds: number[];
            importarProdutos?: boolean;
        };
        FaixaEntregaRequest: {
            ateKm: number;
            frete: number;
            /** Format: int32 */
            tempoMin: number;
            /** Format: int32 */
            tempoMax: number;
        };
        FaixaEntregaResponse: {
            /** Format: int64 */
            id?: number;
            ateKm?: number;
            frete?: number;
            /** Format: int32 */
            tempoMin?: number;
            /** Format: int32 */
            tempoMax?: number;
        };
        AcaoCompraRequest: {
            /** @enum {string} */
            acao: "RECEBER" | "CANCELAR" | "REABRIR";
        };
        EnviarCompraRequest: {
            /** @enum {string} */
            canal: "WHATSAPP" | "EMAIL" | "OUTRO";
            comPrecos?: boolean;
        };
        EnvioCompraResponse: {
            pedido?: components["schemas"]["PedidoCompraResponse"];
            texto?: string;
            link?: string;
            textoNoLink?: boolean;
        };
        CartaoRequest: {
            numero: string;
            titular: string;
            /** Format: int32 */
            mes: number;
            /** Format: int32 */
            ano: number;
            cvv: string;
        };
        ContratarRequest: {
            /** Format: int64 */
            planoId: number;
            periodo: string;
            metodo: string;
            pagador: components["schemas"]["PagadorRequest"];
            cartao?: components["schemas"]["CartaoRequest"];
            /** Format: int32 */
            parcelas?: number;
        };
        PagadorRequest: {
            nome: string;
            documento: string;
            /** Format: email */
            email?: string;
        };
        TipoLojaRequest: {
            /** @enum {string} */
            tipo: "PUBLICA" | "PRIVADA";
        };
        StatusLojaRequest: {
            ativo: boolean;
        };
        AtivacaoRequest: {
            ids: number[];
            ativo: boolean;
        };
        AtualizarStatusRequest: {
            status: string;
        };
        EntregadorAtivoRequest: {
            ativo: boolean;
        };
        OcultarComentarioRequest: {
            comentarioOculto: boolean;
        };
        AvaliacaoDaLojaResponse: {
            /** Format: int64 */
            id?: number;
            /** Format: int64 */
            pedidoId?: number;
            numero?: string;
            nome?: string;
            /** Format: int32 */
            nota?: number;
            comentario?: string;
            comentarioOculto?: boolean;
            /** Format: date-time */
            criadaEm?: string;
        };
        BannerPublicoResponse: {
            /** Format: int64 */
            id?: number;
            imagemUrl?: string;
            descricao?: string;
            /** @enum {string} */
            destinoTipo?: "NENHUM" | "SECAO" | "BUSCA" | "PRODUTO";
            destinoValor?: string;
            /** Format: int64 */
            categoriaId?: number;
        };
        SecaoResponse: {
            id?: string;
            titulo?: string;
            /** Format: int64 */
            categoriaId?: number;
            /** Format: int32 */
            total?: number;
            icone?: boolean;
            iconeUrl?: string;
            carrossel?: components["schemas"]["BannerPublicoResponse"][];
            capa?: components["schemas"]["BannerPublicoResponse"];
            produtos?: components["schemas"]["ProdutoResponse"][];
        };
        VitrineResponse: {
            /** Format: int32 */
            totalProdutos?: number;
            montaLista?: boolean;
            estado?: string;
            carrossel?: components["schemas"]["BannerPublicoResponse"][];
            secoes?: components["schemas"]["SecaoResponse"][];
        };
        SugestaoSubstitutoResponse: {
            /** Format: int64 */
            produtoId?: number;
            nome?: string;
            preco?: number;
            diferenca?: number;
        };
        DetalhesResponse: {
            informacoes?: string;
            pecaTambem?: components["schemas"]["ProdutoResponse"][];
        };
        PontoResponse: {
            latitude?: number;
            longitude?: number;
        };
        PosicaoResponse: {
            /** Format: int64 */
            id?: number;
            latitude?: number;
            longitude?: number;
            direcaoGraus?: number;
            velocidadeMs?: number;
            /** Format: date-time */
            registradaEm?: string;
        };
        RastreioResponse: {
            status?: string;
            ativo?: boolean;
            entregadorNome?: string;
            /** Format: date-time */
            iniciadaEm?: string;
            /** Format: date-time */
            finalizadaEm?: string;
            destino?: components["schemas"]["PontoResponse"];
            posicao?: components["schemas"]["PosicaoResponse"];
            trilha?: components["schemas"]["PosicaoResponse"][];
            rota?: number[][];
            /** Format: int32 */
            rotaDistanciaM?: number;
            /** Format: int32 */
            rotaDuracaoS?: number;
            /** Format: date-time */
            rotaAtualizadaEm?: string;
        };
        ConferenciaPublicaResponse: {
            numero?: string;
            loja?: string;
            clienteNome?: string;
            tipo?: string;
            observacao?: string;
            itens?: components["schemas"]["ItemParaConferir"][];
        };
        ItemParaConferir: {
            /** Format: int64 */
            id?: number;
            /** Format: int64 */
            produtoId?: number;
            nome?: string;
            /** Format: int32 */
            qtd?: number;
            adicionais?: string[];
            observacao?: string;
            preferenciaFalta?: string;
            /** Format: int64 */
            substitutoProdutoId?: number;
            substitutoNome?: string;
            /** @enum {string} */
            unidadeVenda?: "UNIDADE" | "KG" | "CEM_GRAMAS" | "LITRO" | "METRO";
            /** Format: int32 */
            passo?: number;
        };
        AcompanhamentoResponse: {
            numero?: string;
            status?: string;
            confirmado?: boolean;
            editavel?: boolean;
            tipo?: string;
            clienteNome?: string;
            enderecoResumo?: string;
            formaPagamento?: string;
            trocoPara?: number;
            subtotal?: number;
            ajustes?: number;
            desconto?: number;
            cupom?: string;
            frete?: number;
            totalAjustado?: number;
            observacao?: string;
            motivoCancelamento?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            confirmadoEm?: string;
            itens?: components["schemas"]["ItemResponse"][];
            whatsappUrl?: string;
            loja?: components["schemas"]["LojaAcompanhamento"];
            rastreio?: components["schemas"]["RastreioResponse"];
            avaliacaoToken?: string;
            codigoEntrega?: string;
        };
        LojaAcompanhamento: {
            nome?: string;
            logoUrl?: string;
            whatsapp?: string;
            latitude?: number;
            longitude?: number;
        };
        MarcasResponse: {
            marcas?: string[];
            parecidas?: boolean;
            temMais?: boolean;
        };
        GrupoResponse: {
            id?: string;
            titulo?: string;
            /** Format: int32 */
            total?: number;
            produtos?: components["schemas"]["ProdutoResponse"][];
        };
        FormaPagamento: {
            /** Format: int64 */
            id?: number;
            tipo?: string;
            ativo?: boolean;
            chavePix?: string;
        };
        AvaliacaoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            /** Format: int32 */
            nota?: number;
            comentario?: string;
            /** Format: date-time */
            criadaEm?: string;
        };
        AvaliacoesResponse: {
            media?: number;
            /** Format: int64 */
            total?: number;
            porNota?: number[];
            itens?: components["schemas"]["AvaliacaoResponse"][];
            temMais?: boolean;
        };
        MedidaNoTempoResponse: {
            /** Format: date-time */
            em?: string;
            /** Format: int32 */
            cpu?: number;
            /** Format: int32 */
            memoria?: number;
        };
        MedidasResponse: {
            /** Format: int32 */
            cpu?: number;
            /** Format: int32 */
            memoria?: number;
            /** Format: int32 */
            swap?: number;
            /** Format: int32 */
            disco?: number;
            /** Format: double */
            carga?: number;
            /** Format: int32 */
            nucleos?: number;
            /** Format: int64 */
            memoriaTotalMb?: number;
            /** Format: int64 */
            memoriaLivreMb?: number;
        };
        OcorrenciaResponse: {
            texto?: string;
            /** Format: date-time */
            inicio?: string;
            /** Format: date-time */
            fim?: string;
        };
        ServicoResponse: {
            nome?: string;
            noAr?: boolean;
            detalhe?: string;
        };
        ServidorResponse: {
            /** @enum {string} */
            situacao?: "OK" | "PROBLEMA" | "VIGIA_PARADO" | "SEM_VIGIA";
            /** Format: date-time */
            verificadoEm?: string;
            avisaPorEmail?: boolean;
            medidas?: components["schemas"]["MedidasResponse"];
            servicos?: components["schemas"]["ServicoResponse"][];
            ocorrencias?: components["schemas"]["OcorrenciaResponse"][];
            historico?: components["schemas"]["MedidaNoTempoResponse"][];
        };
        FootprintResponse: {
            /** Format: int64 */
            id?: number;
            /** Format: date-time */
            ocorridoEm?: string;
            acao?: string;
            /** Format: int64 */
            tenantId?: number;
            /** Format: int64 */
            usuarioId?: number;
            ip?: string;
            userAgent?: string;
            idioma?: string;
            metodoHttp?: string;
            caminho?: string;
            detalhes?: {
                [key: string]: unknown;
            };
        };
        ResumoResponse: {
            /** Format: int64 */
            id?: number;
            tipo?: string;
            /** Format: int32 */
            versao?: number;
            titulo?: string;
            resumoDaMudanca?: string;
            /** Format: date-time */
            publicadoEm?: string;
        };
        PlanoUso: {
            /** Format: int64 */
            planoId?: number;
            plano?: string;
            /** Format: int64 */
            lojas?: number;
        };
        ResumoPlataformaResponse: {
            /** Format: int64 */
            totalLojas?: number;
            /** Format: int64 */
            lojasAtivas?: number;
            /** Format: int64 */
            usuariosLojistas?: number;
            /** Format: int64 */
            novasLojas30Dias?: number;
            receitaMensalEstimada?: number;
            lojasPorPlano?: components["schemas"]["PlanoUso"][];
        };
        AnaliseResponse: {
            /** Format: date */
            de?: string;
            /** Format: date */
            ate?: string;
            /** Format: date */
            contandoDesde?: string;
            totais?: components["schemas"]["TotaisResponse"];
            periodoAnterior?: components["schemas"]["TotaisResponse"];
            porDia?: components["schemas"]["DiaResponse"][];
            buscas?: components["schemas"]["ContagemResponse"][];
            buscasSemResultado?: components["schemas"]["ContagemResponse"][];
            maisVistos?: components["schemas"]["ProdutoContadoResponse"][];
            maisAdicionados?: components["schemas"]["ProdutoContadoResponse"][];
            porEstado?: components["schemas"]["ContagemResponse"][];
            porAparelho?: components["schemas"]["ContagemResponse"][];
            porLoja?: components["schemas"]["LojaContadaResponse"][];
        };
        ContagemResponse: {
            nome?: string;
            /** Format: int64 */
            total?: number;
        };
        DiaResponse: {
            /** Format: date */
            dia?: string;
            /** Format: int64 */
            visitas?: number;
            /** Format: int64 */
            visitantes?: number;
            /** Format: int64 */
            pedidos?: number;
            valorPedidos?: number;
        };
        LojaContadaResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            /** Format: int64 */
            visitantes?: number;
            /** Format: int64 */
            pedidos?: number;
            valorPedidos?: number;
        };
        ProdutoContadoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            loja?: string;
            /** Format: int64 */
            total?: number;
        };
        TotaisResponse: {
            /** Format: int64 */
            visitas?: number;
            /** Format: int64 */
            visitantes?: number;
            /** Format: int64 */
            visitantesComCarrinho?: number;
            /** Format: int64 */
            visitantesComPedido?: number;
            /** Format: int64 */
            buscas?: number;
            /** Format: int64 */
            buscasSemResultado?: number;
            /** Format: int64 */
            pedidos?: number;
            /** Format: int64 */
            pedidosValidos?: number;
            valorPedidos?: number;
        };
        OrigemContadaResponse: {
            /** @enum {string} */
            origem?: "GOOGLE_ADS" | "GOOGLE" | "META_ADS" | "INSTAGRAM" | "FACEBOOK" | "TIKTOK" | "YOUTUBE" | "WHATSAPP" | "BLOG" | "LOJA" | "INDICACAO" | "OUTRO_ANUNCIO" | "OUTRO" | "DIRETO";
            /** Format: int64 */
            visitas?: number;
            /** Format: int64 */
            cadastros?: number;
        };
        OrigensResponse: {
            /** Format: date */
            de?: string;
            /** Format: date */
            ate?: string;
            origens?: components["schemas"]["OrigemContadaResponse"][];
            campanhas?: components["schemas"]["ContagemResponse"][];
            paginas?: components["schemas"]["ContagemResponse"][];
        };
        PlanoPublicoResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            descricao?: string;
            gratuito?: boolean;
            /** Format: int32 */
            limitePedidosMes?: number;
            dominioProprio?: boolean;
            personalizacaoCores?: boolean;
            precos?: components["schemas"]["PrecoResponse"][];
            valorPrimeiroMes?: number;
            /** Format: int32 */
            indicacaoDescontoPercentual?: number;
        };
        LojaPublicaResponse: {
            slug?: string;
            nome?: string;
            /** @enum {string} */
            tipo?: "PUBLICA" | "PRIVADA";
            /** @enum {string} */
            ramo?: "MERCADINHO" | "PADARIA" | "ACOUGUE" | "HORTIFRUTI" | "BEBIDAS" | "ATACADO" | "PET_SHOP" | "PAPELARIA" | "OUTRO";
        };
        HistoricoItem: {
            /** Format: int64 */
            id?: number;
            numero?: string;
            status?: string;
            enderecoResumo?: string;
            /** Format: date-time */
            iniciadaEm?: string;
            /** Format: date-time */
            finalizadaEm?: string;
        };
        FilaResponse: {
            /** Format: int64 */
            corridaAtivaId?: number;
            loja?: components["schemas"]["Ponto"];
            pedidos?: components["schemas"]["PedidoFilaResponse"][];
        };
        PedidoFilaResponse: {
            /** Format: int64 */
            pedidoId?: number;
            numero?: string;
            clienteNome?: string;
            enderecoResumo?: string;
            latitude?: number;
            longitude?: number;
            total?: number;
            formaPagamento?: string;
            /** Format: int32 */
            quantidadeItens?: number;
            /** Format: date-time */
            confirmadoEm?: string;
        };
        Ponto: {
            latitude?: number;
            longitude?: number;
        };
        UsuarioResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            email?: string;
            papel?: string;
            /** Format: int64 */
            tenantId?: number;
            lojaAtiva?: boolean;
            /** @enum {string} */
            tipoLoja?: "PUBLICA" | "PRIVADA";
        };
        SlugDisponivelResponse: {
            slug?: string;
            disponivel?: boolean;
            motivo?: string;
        };
        CupomIndicacaoResponse: {
            valido?: boolean;
        };
        DevolucaoResponse: {
            entregadorNome?: string;
            motivo?: string;
            /** Format: date-time */
            devolvidaEm?: string;
            liberadaPor?: string;
        };
        EntregaDoPedidoResponse: {
            /** Format: int64 */
            id?: number;
            status?: string;
            entregadorNome?: string;
            /** Format: date-time */
            iniciadaEm?: string;
            /** Format: date-time */
            finalizadaEm?: string;
            observacao?: string;
            temComprovante?: boolean;
            /** Format: date-time */
            comprovanteEm?: string;
            encerradaPor?: string;
            devolucoes?: components["schemas"]["DevolucaoResponse"][];
            codigoEntrega?: string;
            codigoConferido?: boolean;
        };
        AvaliacaoNoPainelResponse: {
            /** Format: int32 */
            nota?: number;
            comentario?: string;
            whatsappUrl?: string;
        };
        ContagemStatusResponse: {
            /** Format: int64 */
            novo?: number;
            /** Format: int64 */
            emSeparacao?: number;
            /** Format: int64 */
            saiuParaEntrega?: number;
            /** Format: int64 */
            concluido?: number;
            /** Format: int64 */
            cancelado?: number;
        };
        NotificacaoResponse: {
            /** Format: int64 */
            id?: number;
            evento?: string;
            canal?: string;
            destinatario?: string;
            situacao?: string;
            detalhe?: string;
            /** Format: date-time */
            criadaEm?: string;
        };
        PrecoFornecedorResponse: {
            /** Format: int64 */
            produtoId?: number;
            preco?: number;
        };
        AcessoAppResponse: {
            codigoEmpresa?: string;
            slug?: string;
        };
        DiaDeVendaResponse: {
            dia?: string;
            receita?: number;
            lucro?: number;
        };
        MaisVendidoResponse: {
            /** Format: int64 */
            produtoId?: number;
            nome?: string;
            quantidade?: number;
            medida?: string;
            /** Format: int64 */
            pedidos?: number;
            receita?: number;
            lucro?: number;
        };
        ResultadoResponse: {
            /** Format: int32 */
            dias?: number;
            /** Format: int64 */
            pedidos?: number;
            receita?: number;
            receitaComCusto?: number;
            custo?: number;
            lucro?: number;
            /** Format: int32 */
            produtosSemCusto?: number;
            porDia?: components["schemas"]["DiaDeVendaResponse"][];
            maisVendidos?: components["schemas"]["MaisVendidoResponse"][];
        };
        ResumoCompraResponse: {
            /** Format: int64 */
            id?: number;
            fornecedorNome?: string;
            /** @enum {string} */
            status?: "RASCUNHO" | "ENVIADO" | "RECEBIDO" | "CANCELADO";
            /** @enum {string} */
            canal?: "WHATSAPP" | "EMAIL" | "OUTRO";
            /** Format: date-time */
            criadoEm?: string;
            /** Format: date-time */
            enviadoEm?: string;
            /** Format: int64 */
            itens?: number;
            total?: number;
            /** Format: int64 */
            anexos?: number;
        };
        IndicacaoResponse: {
            codigo?: string;
            plano?: string;
            /** Format: int32 */
            descontoPercentual?: number;
            /** Format: int64 */
            lojasIndicadas?: number;
            /** Format: int64 */
            descontosDisponiveis?: number;
        };
        AssinaturaResponse: {
            plano?: components["schemas"]["PlanoResponse"];
            periodo?: string;
            valor?: number;
            /** Format: date-time */
            vigenteAte?: string;
            uso?: components["schemas"]["UsoPlano"];
            pendente?: components["schemas"]["CobrancaResponse"];
            pagamentosHabilitados?: boolean;
            pagamentoSimulado?: boolean;
            /** Format: int32 */
            maxParcelas?: number;
            valorCheio?: number;
            beneficio?: string;
            mensalidades?: components["schemas"]["PrecoDaLojaResponse"][];
        };
        PrecoDaLojaResponse: {
            /** Format: int64 */
            planoId?: number;
            valorCheio?: number;
            valor?: number;
            beneficio?: string;
        };
        UsoPlano: {
            /** Format: int64 */
            pedidosNoMes?: number;
            /** Format: int32 */
            limitePedidosMes?: number;
        };
        AvaliacoesDaLojaResponse: {
            ativas?: boolean;
            media?: number;
            /** Format: int64 */
            total?: number;
            porNota?: number[];
            itens?: components["schemas"]["AvaliacaoDaLojaResponse"][];
            temMais?: boolean;
        };
        AcessoPainelResponse: {
            codigoEmpresa?: string;
            slug?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    editarPedido: {
        parameters: {
            query?: never;
            header: {
                "X-Pedido-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CriarPedidoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    atualizarProduto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoProdutoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoProdutoResponse"];
                };
            };
        };
    };
    removerProduto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    atualizarCategoria: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoCategoriaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoCategoriaResponse"];
                };
            };
        };
    };
    update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlanoResponse"];
                };
            };
        };
    };
    rota: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RotaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecaoDaLojaResponse"][];
                };
            };
        };
    };
    salvar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SecoesRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecaoDaLojaResponse"][];
                };
            };
        };
    };
    listar_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PeriodoResponse"][];
                };
            };
        };
    };
    salvar_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PeriodosRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PeriodoResponse"][];
                };
            };
        };
    };
    buscar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"];
                };
            };
        };
    };
    atualizar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProdutoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"];
                };
            };
        };
    };
    buscar_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PreferenciasResponse"];
                };
            };
        };
    };
    salvar_2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreferenciasRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PreferenciasResponse"];
                };
            };
        };
    };
    atualizar_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FornecedorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FornecedorResponse"];
                };
            };
        };
    };
    remover: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    atualizar_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntregadorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregadorResponse"];
                };
            };
        };
    };
    codigoEntrega: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodigoEntregaConfig"];
                };
            };
        };
    };
    mudarCodigoEntrega: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodigoEntregaConfig"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CodigoEntregaConfig"];
                };
            };
        };
    };
    buscar_2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EmpresaResponse"];
                };
            };
        };
    };
    salvar_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmpresaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EmpresaResponse"];
                };
            };
        };
    };
    buscar_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BuscaDaLojaResponse"];
                };
            };
        };
    };
    salvar_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BuscaDaLojaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BuscaDaLojaResponse"];
                };
            };
        };
    };
    atualizar_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CupomRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CupomResponse"];
                };
            };
        };
    };
    remover_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    produto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoCompraResponse"];
                };
            };
        };
    };
    salvarProduto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProdutoCompraRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoCompraResponse"];
                };
            };
        };
    };
    buscar_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoCompraResponse"];
                };
            };
        };
    };
    atualizar_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PedidoCompraRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoCompraResponse"];
                };
            };
        };
    };
    remover_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    atualizar_5: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoriaCriarRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CategoriaResponse"];
                };
            };
        };
    };
    get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RenewalResponse"];
                };
            };
        };
    };
    configure: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RenewalRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RenewalResponse"];
                };
            };
        };
    };
    atualizar_6: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BannerRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BannerResponse"];
                };
            };
        };
    };
    remover_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ativar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtivarAvaliacoesRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    atualizar_7: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtendenteRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AtendenteResponse"];
                };
            };
        };
    };
    excluir: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    visitou: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrigemRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    registrar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UsoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    sessao: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SessaoResponse"];
                };
            };
        };
    };
    acharProdutos: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcharProdutosRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoAchadoResponse"][];
                };
            };
        };
    };
    criarPedido: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CriarPedidoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    conferencia: {
        parameters: {
            query?: never;
            header: {
                "X-Conferencia-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ConferenciaPublicaResponse"];
                };
            };
        };
    };
    concluirConferencia: {
        parameters: {
            query?: never;
            header: {
                "X-Conferencia-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConcluirConferenciaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ConcluirConferenciaResponse"];
                };
            };
        };
    };
    abrir: {
        parameters: {
            query?: never;
            header: {
                "X-Avaliacao-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacaoDoPedidoResponse"];
                };
            };
        };
    };
    avaliar: {
        parameters: {
            query?: never;
            header: {
                "X-Avaliacao-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AvaliarRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacaoDoPedidoResponse"];
                };
            };
        };
    };
    montarLista: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MontarListaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ListaMontadaResponse"];
                };
            };
        };
    };
    listarTenants: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TenantResponse"][];
                };
            };
        };
    };
    criarTenant: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NovoTenantRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TenantResponse"];
                };
            };
        };
    };
    atual: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tipo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DocumentoResponse"];
                };
            };
        };
    };
    publicar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tipo: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublicarRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DocumentoResponse"];
                };
            };
        };
    };
    listarProdutos: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoProdutoResponse"][];
                };
            };
        };
    };
    criarProduto: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoProdutoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoProdutoResponse"];
                };
            };
        };
    };
    listarCategorias: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoCategoriaResponse"][];
                };
            };
        };
    };
    criarCategoria: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoCategoriaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoCategoriaResponse"];
                };
            };
        };
    };
    list: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlanoResponse"][];
                };
            };
        };
    };
    create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlanoResponse"];
                };
            };
        };
    };
    iniciarRota: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                pedidoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    posicoes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PosicoesRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PosicoesResponse"];
                };
            };
        };
    };
    devolver: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DevolverRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    concluir: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ConcluirRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    comprovante: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
        };
    };
    enviarComprovante: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    removerComprovante: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    excluirConta: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ExcluirContaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DadosRemovidosResponse"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginEntregadorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginEntregadorResponse"];
                };
            };
        };
    };
    receive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: boolean;
                    };
                };
            };
        };
    };
    validar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TokenRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    redefinir: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RedefinirRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    esqueci: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EsqueciRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    sair: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    login_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EtapaLoginResponse"];
                };
            };
        };
    };
    confirmarCodigo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmarCodigoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    reenviarCodigo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReenviarCodigoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    informarEmail: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InformarEmailRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    cadastrar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CadastroRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EtapaLoginResponse"];
                };
            };
        };
    };
    confirmar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmarCodigoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    loginAtendente: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginAtendenteRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    icone: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chave: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecaoDaLojaResponse"];
                };
            };
        };
    };
    removerIcone: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chave: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecaoDaLojaResponse"];
                };
            };
        };
    };
    listar_2: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"][];
                };
            };
        };
    };
    criar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProdutoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"];
                };
            };
        };
    };
    enviarFoto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: string;
                    };
                };
            };
        };
    };
    remover_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelecaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResultadoRemocaoResponse"];
                };
            };
        };
    };
    previaRemocao: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelecaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PreviaRemocaoResponse"];
                };
            };
        };
    };
    liberarEntrega: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["LiberarEntregaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    substitutoEmFalta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                itemId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoConferenciaResponse"];
                };
            };
        };
    };
    resumo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoConferenciaResponse"];
                };
            };
        };
    };
    conferir: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConferenciaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoConferenciaResponse"];
                };
            };
        };
    };
    concluirEntrega: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ConcluirEntregaPelaLojaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    cancelar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CancelarPedidoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoConferenciaResponse"];
                };
            };
        };
    };
    confirmar_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmarPedidoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    produtos: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoProdutoResponse"][];
                };
            };
        };
    };
    importarProdutos: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ImportarProdutosRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResultadoImportacaoResponse"];
                };
            };
        };
    };
    categorias: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CatalogoCategoriaResponse"][];
                };
            };
        };
    };
    importarCategorias: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ImportarCategoriasRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResultadoImportacaoResponse"];
                };
            };
        };
    };
    listar_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FornecedorResponse"][];
                };
            };
        };
    };
    criar_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FornecedorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FornecedorResponse"];
                };
            };
        };
    };
    listar_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregadorResponse"][];
                };
            };
        };
    };
    criar_2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntregadorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregadorResponse"];
                };
            };
        };
    };
    baixarLogo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
        };
    };
    enviarLogo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: string;
                    };
                };
            };
        };
    };
    removerLogo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listarFaixas: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FaixaEntregaResponse"][];
                };
            };
        };
    };
    criarFaixa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FaixaEntregaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FaixaEntregaResponse"];
                };
            };
        };
    };
    listar_5: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CupomResponse"][];
                };
            };
        };
    };
    criar_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CupomRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CupomResponse"];
                };
            };
        };
    };
    listar_6: {
        parameters: {
            query?: {
                fornecedorId?: number;
                pagina?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoCompraResponse"][];
                };
            };
        };
    };
    criar_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PedidoCompraRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoCompraResponse"];
                };
            };
        };
    };
    mudar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcaoCompraRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoCompraResponse"];
                };
            };
        };
    };
    enviar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnviarCompraRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EnvioCompraResponse"];
                };
            };
        };
    };
    anexar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AnexoResponse"];
                };
            };
        };
    };
    listar_7: {
        parameters: {
            query?: {
                filtro?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CategoriaResponse"][];
                };
            };
        };
    };
    criar_5: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoriaCriarRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CategoriaResponse"];
                };
            };
        };
    };
    remover_5: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelecaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResultadoRemocaoResponse"];
                };
            };
        };
    };
    previaRemocao_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelecaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PreviaRemocaoResponse"];
                };
            };
        };
    };
    simulatePayment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CobrancaResponse"];
                };
            };
        };
    };
    subscribe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ContratarRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CobrancaResponse"];
                };
            };
        };
    };
    listar_8: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BannerResponse"][];
                };
            };
        };
    };
    criar_6: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BannerRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BannerResponse"];
                };
            };
        };
    };
    imagem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    arquivo: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["BannerResponse"];
                };
            };
        };
    };
    listar_9: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AtendenteResponse"][];
                };
            };
        };
    };
    criar_7: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtendenteRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AtendenteResponse"];
                };
            };
        };
    };
    alterarTipo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TipoLojaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TenantResponse"];
                };
            };
        };
    };
    alterarStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatusLojaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["TenantResponse"];
                };
            };
        };
    };
    alterarAtivacao: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtivacaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": number;
                };
            };
        };
    };
    atualizarStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtualizarStatusRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    alterarAtivo: {
        parameters: {
            query?: {
                confirmar?: boolean;
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntregadorAtivoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregadorResponse"];
                };
            };
        };
    };
    alterarStatus_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatusLojaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EmpresaResponse"];
                };
            };
        };
    };
    alterarAtivacao_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtivacaoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": number;
                };
            };
        };
    };
    ocultar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OcultarComentarioRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacaoDaLojaResponse"];
                };
            };
        };
    };
    vitrine: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["VitrineResponse"];
                };
            };
        };
    };
    produtos_1: {
        parameters: {
            query?: {
                busca?: string;
                categoriaId?: number;
                secao?: string;
                grupo?: string;
                ids?: number[];
                limite?: number;
                pular?: number;
            };
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"][];
                };
            };
        };
    };
    produto_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoResponse"];
                };
            };
        };
    };
    substitutos: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SugestaoSubstitutoResponse"][];
                };
            };
        };
    };
    detalhes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DetalhesResponse"];
                };
            };
        };
    };
    rastreio: {
        parameters: {
            query?: {
                aposId?: number;
            };
            header: {
                "X-Pedido-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RastreioResponse"];
                };
            };
        };
    };
    acompanhamento: {
        parameters: {
            query?: never;
            header: {
                "X-Pedido-Token": string;
            };
            path: {
                slug: string;
                numero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AcompanhamentoResponse"];
                };
            };
        };
    };
    marcas: {
        parameters: {
            query?: {
                busca?: string;
            };
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["MarcasResponse"];
                };
            };
        };
    };
    loja: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    logo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
        };
    };
    grupos: {
        parameters: {
            query?: {
                categoriaId?: number;
                secao?: string;
            };
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["GrupoResponse"][];
                };
            };
        };
    };
    formasPagamento: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FormaPagamento"][];
                };
            };
        };
    };
    categorias_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CategoriaResponse"][];
                };
            };
        };
    };
    listar_10: {
        parameters: {
            query?: {
                pagina?: number;
            };
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacoesResponse"];
                };
            };
        };
    };
    situacao: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ServidorResponse"];
                };
            };
        };
    };
    listar_11: {
        parameters: {
            query?: {
                tenantId?: number;
                usuarioId?: number;
                acao?: "CADASTRO_LOJISTA" | "LOJA_CRIADA" | "LOGIN_SUCESSO" | "LOGIN_FALHA" | "SEGUNDO_FATOR_CONFIRMADO" | "ASSINATURA_CONTRATADA" | "CONTRATACAO_CANCELADA" | "ASSINATURA_ATIVADA" | "PLANO_CRIADO" | "PLANO_ALTERADO" | "DOCUMENTO_LEGAL_PUBLICADO" | "CONTA_ENTREGADOR_EXCLUIDA" | "TERMOS_ENTREGADOR_ACEITOS" | "SENHA_REDEFINICAO_SOLICITADA" | "SENHA_REDEFINIDA" | "ATENDENTE_CRIADO" | "ATENDENTE_ALTERADO" | "ATENDENTE_EXCLUIDO" | "LOJA_DESATIVADA" | "LOJA_ATIVADA" | "LOJA_TIPO_ALTERADO" | "LOJA_BUSCA_ALTERADA" | "RENOVACAO_CONFIGURADA" | "RENOVACAO_GERADA" | "INDICACAO_APLICADA";
                pagina?: number;
                tamanho?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FootprintResponse"][];
                };
            };
        };
    };
    historico: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tipo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoResponse"][];
                };
            };
        };
    };
    versao: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tipo: string;
                versao: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DocumentoResponse"];
                };
            };
        };
    };
    summary: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoPlataformaResponse"];
                };
            };
        };
    };
    analisar: {
        parameters: {
            query?: {
                de?: string;
                ate?: string;
                loja?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AnaliseResponse"];
                };
            };
        };
    };
    origens: {
        parameters: {
            query?: {
                de?: string;
                ate?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OrigensResponse"];
                };
            };
        };
    };
    list_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlanoPublicoResponse"][];
                };
            };
        };
    };
    listar_12: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LojaPublicaResponse"][];
                };
            };
        };
    };
    atuais: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResumoResponse"][];
                };
            };
        };
    };
    atual_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tipo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["DocumentoResponse"];
                };
            };
        };
    };
    historico_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["HistoricoItem"][];
                };
            };
        };
    };
    fila: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["FilaResponse"];
                };
            };
        };
    };
    eu: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregadorResumo"];
                };
            };
        };
    };
    detalhar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    corridaAtual: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CorridaResponse"];
                };
            };
        };
    };
    eu_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["UsuarioResponse"];
                };
            };
        };
    };
    slugDisponivel: {
        parameters: {
            query: {
                slug: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SlugDisponivelResponse"];
                };
            };
        };
    };
    secoesSugeridas: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecaoDaLojaResponse"][];
                };
            };
        };
    };
    cupom: {
        parameters: {
            query: {
                codigo: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CupomIndicacaoResponse"];
                };
            };
        };
    };
    listar_13: {
        parameters: {
            query?: {
                status?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"][];
                };
            };
        };
    };
    buscar_5: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    rastreio_1: {
        parameters: {
            query?: {
                aposId?: number;
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RastreioResponse"];
                };
            };
        };
    };
    entrega: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EntregaDoPedidoResponse"];
                };
            };
        };
    };
    comprovanteEntrega: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
        };
    };
    doPedido: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacaoNoPainelResponse"];
                };
            };
        };
    };
    pendente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                numero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PedidoResponse"];
                };
            };
        };
    };
    contagem: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ContagemStatusResponse"];
                };
            };
        };
    };
    doPedido_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                pedidoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["NotificacaoResponse"][];
                };
            };
        };
    };
    produtos_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoCompraResponse"][];
                };
            };
        };
    };
    precos: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PrecoFornecedorResponse"][];
                };
            };
        };
    };
    acessoApp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AcessoAppResponse"];
                };
            };
        };
    };
    resultado: {
        parameters: {
            query?: {
                dias?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ResultadoResponse"];
                };
            };
        };
    };
    procurar: {
        parameters: {
            query: {
                filtro: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ProdutoCompraResponse"][];
                };
            };
        };
    };
    baixar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                anexoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
        };
    };
    removerAnexo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                anexoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    plans: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["PlanoResponse"][];
                };
            };
        };
    };
    referral: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["IndicacaoResponse"];
                };
            };
        };
    };
    history: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CobrancaResponse"][];
                };
            };
        };
    };
    charge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["CobrancaResponse"];
                };
            };
        };
    };
    subscription: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AssinaturaResponse"];
                };
            };
        };
    };
    listar_14: {
        parameters: {
            query?: {
                pagina?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AvaliacoesDaLojaResponse"];
                };
            };
        };
    };
    acesso: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["AcessoPainelResponse"];
                };
            };
        };
    };
    removerFaixa: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    cancelPending: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
