export interface paths {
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
    "/api/admin/empresa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["buscar_2"];
        put: operations["salvar"];
        post?: never;
        delete?: never;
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
        put: operations["atualizar_1"];
        post?: never;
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
    "/api/public/{slug}/pedidos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["criarPedido"];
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
         *         "adminSenha": "Exemplo@2026"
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
         * Entra no painel e devolve o token
         * @description Serve para os dois perfis de admin:
         *
         *     - **admin da loja** (`ADMIN_LOJA`): o token traz `tenantId` e
         *       `tenantSlug`, e abre as rotas `/api/admin/**`. A loja sai do
         *       proprio token, entao essas rotas nao levam o slug na URL.
         *     - **admin da plataforma** (`ADMIN_PLATAFORMA`): abre as rotas
         *       `/api/plataforma/**`, para manter o catalogo e criar lojas.
         *
         *     O token vale 8 horas. Para testar aqui, copie o campo `token`
         *     da resposta, clique em **Authorize** e cole em `bearerAuth`.
         *
         *     ```bash
         *     curl -X POST "$API/api/auth/login"   -H 'Content-Type: application/json'   -d '{"email":"admin@sualoja.com.br","senha":"SuaSenha"}'
         *     ```
         */
        post: operations["login"];
        delete?: never;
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
        get: operations["listar"];
        put?: never;
        post: operations["criar"];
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
        post: operations["remover"];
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
    "/api/admin/importar/produtos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["produtos_1"];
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
        get: operations["categorias_1"];
        put?: never;
        post: operations["importarCategorias"];
        delete?: never;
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
    "/api/admin/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listar_2"];
        put?: never;
        post: operations["criar_1"];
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
        post: operations["remover_1"];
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
        patch: operations["alterarStatus"];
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
         *     agrupaveis por categoria no cliente.
         *
         *     Filtros opcionais:
         *     - `busca` — procura no nome do produto **ou** da categoria
         *     - `categoriaId` — restringe a uma categoria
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
        get: operations["produtos"];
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
        get: operations["produto"];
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
    "/api/public/{slug}/clientes/{telefone}/enderecos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["enderecos"];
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
        get: operations["categorias"];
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
        get: operations["eu"];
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
        get: operations["listar_1"];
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
        get: operations["buscar_1"];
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        CatalogoProdutoRequest: {
            nome: string;
            descricao?: string;
            /** Format: int64 */
            categoriaId: number;
            precoSugerido: number;
            fotoUrl?: string;
            ativo?: boolean;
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
        };
        EmpresaRequest: {
            nomeFantasia: string;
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
            abreAs?: components["schemas"]["LocalTime"];
            fechaAs?: components["schemas"]["LocalTime"];
        };
        LocalTime: {
            /** Format: int32 */
            hour?: number;
            /** Format: int32 */
            minute?: number;
            /** Format: int32 */
            second?: number;
            /** Format: int32 */
            nano?: number;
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
            abreAs?: components["schemas"]["LocalTime"];
            fechaAs?: components["schemas"]["LocalTime"];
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
        SessaoResponse: {
            token?: string;
            tipo?: string;
            /** Format: int64 */
            expiraEmMs?: number;
            sessaoId?: string;
        };
        AdicionalEscolhido: {
            nome: string;
            preco: number;
        };
        ClienteRequest: {
            nome: string;
            telefone: string;
        };
        CriarPedidoRequest: {
            cliente: components["schemas"]["ClienteRequest"];
            tipo: string;
            endereco?: components["schemas"]["EnderecoRequest"];
            formaPagamento: string;
            trocoPara?: number;
            observacao?: string;
            itens: components["schemas"]["ItemRequest"][];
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
        };
        NovoTenantRequest: {
            slug: string;
            nome: string;
            adminNome: string;
            adminEmail: string;
            adminSenha: string;
        };
        TenantResponse: {
            /** Format: int64 */
            id?: number;
            slug?: string;
            schemaName?: string;
            nome?: string;
            status?: string;
        };
        LoginRequest: {
            email: string;
            senha: string;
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
        CancelarPedidoRequest: {
            motivo?: string;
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
        AtivacaoRequest: {
            ids: number[];
            ativo: boolean;
        };
        AtualizarStatusRequest: {
            status: string;
        };
        StatusLojaRequest: {
            lojaAberta: boolean;
        };
        SugestaoSubstitutoResponse: {
            /** Format: int64 */
            produtoId?: number;
            nome?: string;
            preco?: number;
            diferenca?: number;
        };
        FormaPagamento: {
            /** Format: int64 */
            id?: number;
            tipo?: string;
            ativo?: boolean;
            chavePix?: string;
        };
        Endereco: {
            /** Format: int64 */
            id?: number;
            /** Format: int64 */
            clienteId?: number;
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
            padrao?: boolean;
        };
        UsuarioResponse: {
            /** Format: int64 */
            id?: number;
            nome?: string;
            email?: string;
            papel?: string;
            /** Format: int64 */
            tenantId?: number;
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
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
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
    salvar: {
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
    login: {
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
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    listar: {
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
    remover: {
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
    produtos_1: {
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
    categorias_1: {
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
                    "*/*": components["schemas"]["CategoriaResponse"][];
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
    remover_1: {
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
    alterarStatus: {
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
    produtos: {
        parameters: {
            query?: {
                busca?: string;
                categoriaId?: number;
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
    produto: {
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
                        [key: string]: Record<string, never>;
                    };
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
    enderecos: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
                telefone: string;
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
                    "*/*": components["schemas"]["Endereco"][];
                };
            };
        };
    };
    categorias: {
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
                    "*/*": components["schemas"]["UsuarioResponse"];
                };
            };
        };
    };
    listar_1: {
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
    buscar_1: {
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
}
