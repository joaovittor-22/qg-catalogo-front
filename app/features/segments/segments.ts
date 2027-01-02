/** Um jeito de usar o app, com o print da tela. */
export interface UseCase {
  title: string
  text: string
  /** Arquivo em /para, sem a extensão. */
  image: string
  alt: string
}

/** Tipo de loja: o card da página inicial e a página /para/{slug}. */
export interface Segment {
  slug: string
  /** Como o card chama: "Padaria". */
  name: string
  /** Dentro da frase: "a sua padaria". */
  yours: string
  card: string
  headline: string
  description: string
  cases: UseCase[]
}

export const SEGMENTS: Segment[] = [
  {
    slug: 'mercadinho',
    name: 'Mercadinho',
    yours: 'o seu mercadinho',
    card: 'Muitos produtos, busca que perdoa erro e lista de compras pronta.',
    headline: 'O seu mercadinho inteiro no celular do cliente',
    description:
      'Cardápio digital para mercadinho: importe produtos com foto, receba a lista pelo WhatsApp e confira item por item antes de entregar.',
    cases: [
      {
        title: 'O cliente acha, mesmo escrevendo errado',
        text: 'Com centenas de produtos, a busca precisa ajudar. Quem digita “macarao” encontra o macarrão, sem acento e sem perder a venda.',
        image: 'mercadinho-busca',
        alt: 'Busca por “macarao” no Mercadinho Bom Dia mostrando macarrão espaguete',
      },
      {
        title: 'A compra do mês em poucos toques',
        text: 'Na lista inteligente, o cliente diz para quantas pessoas e por quanto tempo é a compra. A sacola já vem cheia com os produtos da sua loja, e ele só ajusta.',
        image: 'mercadinho-lista',
        alt: 'Tela da lista inteligente com número de pessoas, tempo e foco da compra',
      },
      {
        title: 'Faltou um item? Você já sabe o que fazer',
        text: 'O cliente escolhe antes se aceita trocar ou prefere tirar da lista. Na separação, você marca “Encontrado” ou “Faltou” e o total se ajusta.',
        image: 'mercadinho-conferencia',
        alt: 'Conferência do pedido no painel, com os botões Encontrado e Faltou',
      },
    ],
  },
  {
    slug: 'padaria',
    name: 'Padaria',
    yours: 'a sua padaria',
    card: 'Pão por peso, bolo com recado e retirada no balcão.',
    headline: 'O pão quente da sua padaria, pedido sem fila',
    description:
      'Cardápio digital para padaria: venda pão por peso, receba bolo com recado e deixe o cliente retirar no balcão. Pedidos pelo WhatsApp.',
    cases: [
      {
        title: 'Pão por peso, sem conta de cabeça',
        text: 'O cliente escolhe de 250 em 250 gramas e vê o valor na hora. Você define o preço do quilo e quanto entra por toque.',
        image: 'padaria-peso',
        alt: 'Pão francês vendido por quilo, com 500 gramas escolhidos',
      },
      {
        title: 'O bolo com o recado certo',
        text: 'Bolos e salgados aceitam observação: a frase em cima, o ponto do assado, a hora de buscar. Tudo chega escrito junto com o pedido.',
        image: 'padaria-observacao',
        alt: 'Bolo de cenoura com a observação “Escrever Parabéns, Ana!”',
      },
      {
        title: 'Retirada para quem está perto',
        text: 'Quem mora ao lado pede em casa e só passa para pegar. Quem está longe escolhe entrega.',
        image: 'padaria-retirada',
        alt: 'Finalização do pedido com a opção Retirada escolhida',
      },
    ],
  },
  {
    slug: 'acougue',
    name: 'Açougue',
    yours: 'o seu açougue',
    card: 'Corte e peso do jeito que o cliente quer, por escrito.',
    headline: 'O corte certo, no peso certo, sem telefone ocupado',
    description:
      'Cardápio digital para açougue: venda carne por quilo, receba o tipo de corte por escrito e o churrasco inteiro num pedido só, pelo WhatsApp.',
    cases: [
      {
        title: 'O corte vem escrito no pedido',
        text: '“Em bifes de dois dedos”, “moída duas vezes”, “sem gordura”. O cliente escreve na peça, e você corta sem precisar ligar de volta.',
        image: 'acougue-corte',
        alt: 'Picanha com 1,5 kg escolhido e a observação do corte',
      },
      {
        title: 'O churrasco inteiro numa sacola só',
        text: 'Carne, linguiça, sal grosso e farofa no mesmo pedido. O peso e o valor de cada item ficam claros antes de enviar.',
        image: 'acougue-sacola',
        alt: 'Sacola com picanha, linguiça toscana e sal grosso',
      },
      {
        title: 'Pedido pronto no seu WhatsApp',
        text: 'O cliente envia a mensagem com um toque, e o pedido só vale depois que você confirma. Ele acompanha cada etapa pelo link.',
        image: 'acougue-pedido',
        alt: 'Pedido aguardando a loja confirmar, com o botão Enviar pelo WhatsApp',
      },
    ],
  },
  {
    slug: 'hortifruti',
    name: 'Hortifrúti',
    yours: 'o seu hortifrúti',
    card: 'Preço do dia, ponto da fruta e troca combinada.',
    headline: 'A feira do dia na mão do seu cliente',
    description:
      'Cardápio digital para hortifrúti: mude o preço do dia pelo celular, venda por quilo e combine a troca do que faltar. Pedidos pelo WhatsApp.',
    cases: [
      {
        title: 'O preço do dia, mudado na hora',
        text: 'O tomate subiu? Abra o produto no painel, troque o preço do quilo e pronto: o cliente já vê o valor novo.',
        image: 'hortifruti-preco',
        alt: 'Edição do preço do quilo do tomate no painel da loja',
      },
      {
        title: 'A fruta no ponto que o cliente gosta',
        text: 'Banana mais verde, abacate para hoje, mamão maduro. A observação vai junto de cada item.',
        image: 'hortifruti-ponto',
        alt: 'Banana prata com a observação “Mais verdes, por favor”',
      },
      {
        title: 'Não tinha morango? A troca já está combinada',
        text: 'Antes de enviar, o cliente diz o que aceita no lugar e vê a diferença de preço. Você separa sem esperar resposta.',
        image: 'hortifruti-falta',
        alt: 'Escolha do substituto para o morango, com a diferença de preço',
      },
    ],
  },
  {
    slug: 'bebidas',
    name: 'Loja de bebidas',
    yours: 'a sua loja de bebidas',
    card: 'Promoção à vista, frete por distância e entrega no mapa.',
    headline: 'Da geladeira à porta do cliente, com tudo combinado',
    description:
      'Cardápio digital para loja de bebidas: mostre as promoções, cobre o frete por distância e deixe o cliente acompanhar a entrega no mapa.',
    cases: [
      {
        title: 'Promoção que aparece',
        text: 'Ponha o preço promocional e o antigo aparece riscado, na lista e na página do produto.',
        image: 'bebidas-promocao',
        alt: 'Refrigerantes com o preço antigo riscado e o promocional em destaque',
      },
      {
        title: 'Frete por distância, sem discussão',
        text: 'Você diz quanto custa e quanto demora até 2, 5 ou 8 quilômetros. A regra fica pronta para todos os pedidos.',
        image: 'bebidas-frete',
        alt: 'Faixas de entrega por distância, com frete e prazo de cada uma',
      },
      {
        title: '“Já saiu?” O mapa responde',
        text: 'O cliente vê o entregador chegando, com a previsão e a distância. Você atende menos ligações na hora do movimento.',
        image: 'bebidas-mapa',
        alt: 'Mapa com o entregador a caminho e a previsão de chegada',
      },
    ],
  },
  {
    slug: 'atacado',
    name: 'Atacado e distribuidora',
    yours: 'a sua distribuidora',
    card: 'Preço por quantidade e compra dos fornecedores.',
    headline: 'Preço de atacado que se calcula sozinho',
    description:
      'Catálogo digital para atacado e distribuidora: preço por quantidade, pedido mínimo e controle de compra com os fornecedores.',
    cases: [
      {
        title: 'Dois preços no mesmo produto',
        text: 'O unitário e o de atacado aparecem juntos, com a quantidade que dá direito ao desconto.',
        image: 'atacado-precos',
        alt: 'Lista de produtos com preço unitário e preço de atacado',
      },
      {
        title: 'O cliente sabe quanto falta para pagar menos',
        text: '“Leve mais 1 e pague R$ 26,90 em cada.” O aviso fica na sacola, e o valor muda sozinho quando ele chega lá.',
        image: 'atacado-sacola',
        alt: 'Sacola avisando que falta uma unidade para o preço de atacado',
      },
      {
        title: 'A compra com o fornecedor também',
        text: 'Monte o pedido de reposição com o preço combinado com cada fornecedor, guarde a nota e veja o lucro estimado no painel.',
        image: 'atacado-compras',
        alt: 'Pedido de compra ao fornecedor com quantidades, preços e total',
      },
    ],
  },
  {
    slug: 'pet-shop',
    name: 'Pet shop',
    yours: 'o seu pet shop',
    card: 'A ração de todo mês, repetida em um toque.',
    headline: 'A ração do mês, pedida de novo em um toque',
    description:
      'Cardápio digital para pet shop: explique cada produto, sugira o que combina e deixe o cliente repetir a compra do mês pelo WhatsApp.',
    cases: [
      {
        title: 'Produto explicado, venda completa',
        text: 'Escreva para quem é a ração, o tamanho do pacote e como guardar. Logo abaixo, a loja sugere o que combina.',
        image: 'petshop-produto',
        alt: 'Página da ração com informações do produto e sugestões',
      },
      {
        title: 'A mesma compra, todo mês',
        text: 'O cliente salva a lista e manda de novo para o carrinho quando a ração acabar, com os preços de hoje.',
        image: 'petshop-lista',
        alt: 'Lista salva com ração e petisco, pronta para mandar ao carrinho',
      },
      {
        title: 'Quem comprou é quem avalia',
        text: 'Depois da entrega, o cliente recebe o link para dar a nota. Só pedido confirmado e concluído pode avaliar.',
        image: 'petshop-avaliar',
        alt: 'Página para o cliente avaliar a compra de uma a cinco estrelas',
      },
    ],
  },
  {
    slug: 'papelaria',
    name: 'Papelaria',
    yours: 'a sua papelaria',
    card: 'Lista de material pronta e cupom na volta às aulas.',
    headline: 'A lista de material inteira num pedido só',
    description:
      'Cardápio digital para papelaria: importe produtos prontos, crie cupons por valor mínimo e receba a lista de material pelo WhatsApp.',
    cases: [
      {
        title: 'Cupom que aumenta a compra',
        text: 'Crie descontos acima de um valor. Os cupons aparecem no topo da loja, e o melhor deles entra sozinho na sacola.',
        image: 'papelaria',
        alt: 'Papelaria com dois cupons de desconto no topo da loja',
      },
      {
        title: 'A lista da escola, guardada',
        text: 'Cadernos, lápis e canetas ficam numa lista com nome. Faltou algo no meio do ano? É só mandar para o carrinho de novo.',
        image: 'papelaria-lista',
        alt: 'Lista “Material do 3º ano” com cadernos, lápis e canetas',
      },
      {
        title: 'Produtos prontos para importar',
        text: 'Procure no nosso catálogo, marque o que você vende e importe tudo de uma vez. Depois é só ajustar o preço.',
        image: 'papelaria-importar',
        alt: 'Importação de cadernos do nosso catálogo para a loja',
      },
    ],
  },
]

/** A loja que ilustra o card: a tela inicial dela. */
export const segmentCover = (segment: Segment) =>
  `/para/${segment.slug === 'pet-shop' ? 'petshop' : segment.slug}.webp`

export const findSegment = (slug: unknown) => SEGMENTS.find((segment) => segment.slug === slug)
