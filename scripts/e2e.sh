#!/usr/bin/env bash
# Testes de ponta a ponta (Playwright) com gravação em vídeo.
#
#   scripts/e2e.sh                         ambiente isolado (padrão), todos os testes
#   scripts/e2e.sh tests/e2e/jornada-completa.spec.ts --project=desktop-chromium
#   scripts/e2e.sh --ambiente-atual        usa a API e a web já no ar e apaga os dados e2e no fim
#   scripts/e2e.sh --so-limpar             só apaga os dados e2e do banco (E2E_DB_*)
#   scripts/e2e.sh --sem-gravar ...        não grava vídeo
#   scripts/e2e.sh --so-subir              sobe o ambiente isolado, guarda os endereços em
#                                          test-results/ambiente.env e espera o Ctrl+C
#
# Ambiente isolado: sobe um Postgres descartável, a API (jar do back) e a web (build do Nuxt) em
# portas livres, cria o admin da plataforma e um catálogo global mínimo, roda os testes e derruba
# tudo no fim. Nada toca o banco de desenvolvimento. Precisa de Java 21, Maven (dependências já
# baixadas), Node/pnpm e o back em ../back (ou BACK_DIR).
#
# Ambiente atual: E2E_API_URL, E2E_BASE_URL, E2E_PLATAFORMA_EMAIL/SENHA e, para a limpeza,
# E2E_DB_URL/USER/PASSWORD (padrão: Postgres local em localhost:54329).
#
# Vídeos: ~/Downloads/cardapio-web-testes/<data-hora>/ (ou E2E_VIDEOS_DIR), com o resultado.txt.
set -euo pipefail

WEB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACK_DIR="$(cd "${BACK_DIR:-$WEB_DIR/../back}" && pwd)"
MODO=isolado
GRAVAR=1
SO_SUBIR=
ARGS=()
for arg in "$@"; do
  case "$arg" in
    --ambiente-atual) MODO=atual ;;
    --so-limpar) MODO=limpar ;;
    --sem-gravar) GRAVAR= ;;
    --so-subir) SO_SUBIR=1 ;;
    -h | --help) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) ARGS+=("$arg") ;;
  esac
done

TMP="$(mktemp -d -t cardapio-e2e-XXXXXX)"
PIDS=()
encerrar() {
  for pid in "${PIDS[@]:-}"; do [ -n "$pid" ] && kill "$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
  rm -rf "$TMP"
}
trap encerrar EXIT

log() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

classpath_do_back() {
  if [ ! -s "$TMP/cp.txt" ]; then
    mvn -o -q -f "$BACK_DIR/pom.xml" dependency:build-classpath \
      -Dmdep.includeScope=test -Dmdep.outputFile="$TMP/cp.txt" >/dev/null
  fi
  cat "$TMP/cp.txt"
}

limpar_dados_e2e() {
  log "Apagando os dados e2e do banco (lojas e2e-*, planos 'Plano E2E')"
  java -cp "$(classpath_do_back)" "$BACK_DIR/ops/e2e/LimparE2e.java"
}

porta_livre() {
  python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()'
}

esperar() { # url, segundos, nome
  for _ in $(seq "$2"); do
    curl -s -o /dev/null -w '%{http_code}' "$1" 2>/dev/null | grep -q '^200$' && return 0
    sleep 1
  done
  echo "$3 não respondeu em $2 s. Log: $TMP" >&2
  return 1
}

desatualizado() { # alvo, diretórios de fonte...: verdadeiro se o alvo falta ou é mais velho
  local alvo=$1; shift
  [ ! -e "$alvo" ] || [ -n "$(find "$@" -newer "$alvo" -type f -print -quit 2>/dev/null)" ]
}

subir_ambiente_isolado() {
  local jar="$BACK_DIR/target/cardapio-virtual-1.0.0.jar"
  if desatualizado "$jar" "$BACK_DIR/src/main" "$BACK_DIR/pom.xml"; then
    log "Compilando a API"
    mvn -o -q -f "$BACK_DIR/pom.xml" package -DskipTests
  fi
  if desatualizado "$WEB_DIR/.output/server/index.mjs" "$WEB_DIR/app" "$WEB_DIR/server" \
    "$WEB_DIR/shared" "$WEB_DIR/nuxt.config.ts"; then
    log "Compilando a web"
    (cd "$WEB_DIR" && pnpm build >"$TMP/web-build.log" 2>&1)
  fi

  log "Subindo Postgres descartável"
  java -cp "$(classpath_do_back)" "$BACK_DIR/ops/e2e/PostgresIsolado.java" >"$TMP/pg.log" 2>&1 &
  PIDS+=($!)
  for _ in $(seq 90); do grep -q '^pronto ' "$TMP/pg.log" && break; sleep 1; done
  local pg_porta
  pg_porta=$(awk '/^pronto /{print $2}' "$TMP/pg.log")
  [ -n "$pg_porta" ] || { cat "$TMP/pg.log" >&2; exit 1; }

  local api_porta web_porta
  api_porta=$(porta_livre)
  web_porta=$(porta_livre)
  export E2E_PLATAFORMA_EMAIL="plataforma@e2e.local"
  E2E_PLATAFORMA_SENHA="E2e-$(date +%s)-$RANDOM"
  export E2E_PLATAFORMA_SENHA
  export E2E_CODIGO=246810 # segundo fator fixo: a API só aceita com e-mail simulado
  export E2E_API_URL="http://localhost:$api_porta"
  export E2E_BASE_URL="http://127.0.0.1:$web_porta"

  log "Subindo a API na porta $api_porta"
  export E2E_IMAGENS_DIR="$TMP/imagens" # no ar, quem entrega as fotos é o nginx
  mkdir -p "$TMP/imagens" "$TMP/comprovantes"
  (
    cd "$TMP"
    DB_URL="jdbc:postgresql://localhost:$pg_porta/postgres" DB_USER=postgres DB_PASSWORD=postgres \
      SPRING_PROFILES_ACTIVE=dev SERVER_PORT="$api_porta" \
      BOOTSTRAP_ADMIN_EMAIL="$E2E_PLATAFORMA_EMAIL" BOOTSTRAP_ADMIN_SENHA="$E2E_PLATAFORMA_SENHA" \
      BILLING_PROVEDOR=simulado GEOCODIFICACAO_ATIVA=false EMAIL_PROVEDOR=log \
      LOGIN_LIMITE_POR_IP=1000 PEDIDO_LIMITE_POR_IP=1000 APP_CADASTRO_LIMITE_POR_IP=200 \
      APP_CADASTRO_LIMITE_POR_DIA=1000 LOGIN_CODIGO_DE_TESTE="$E2E_CODIGO" \
      LOGIN_CODIGOS_POR_CONTA=100000 \
      IMAGENS_DIRETORIO="$TMP/imagens" COMPROVANTES_DIRETORIO="$TMP/comprovantes" \
      WEB_URL_BASE="$E2E_BASE_URL" CORS_ORIGENS="$E2E_BASE_URL" \
      exec java -jar "$jar"
  ) >"$TMP/api.log" 2>&1 &
  PIDS+=($!)
  esperar "$E2E_API_URL/api/planos" 120 "A API"

  log "Subindo a web na porta $web_porta"
  (cd "$WEB_DIR" && NUXT_API_BASE="$E2E_API_URL" PORT="$web_porta" HOST=127.0.0.1 \
    NUXT_STOREFRONT_ALIAS=loja NUXT_STOREFRONT_TENANT=e2e-vitrine \
    exec node .output/server/index.mjs) >"$TMP/web.log" 2>&1 &
  PIDS+=($!)
  esperar "$E2E_BASE_URL/" 60 "A web"

  log "Criando o catálogo global mínimo e a loja vitrine"
  python3 - <<'PY'
import json, os, urllib.request
api = os.environ["E2E_API_URL"]
def chamar(metodo, caminho, corpo=None, token=None):
    req = urllib.request.Request(api + caminho, method=metodo,
                                 data=None if corpo is None else json.dumps(corpo).encode())
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    with urllib.request.urlopen(req) as r:
        texto = r.read().decode()
        return json.loads(texto) if texto else None
def entrar(email, senha):
    r = chamar("POST", "/api/auth/login", {"email": email, "senha": senha})
    if r["etapa"] == "INFORMAR_EMAIL":
        chamar("POST", "/api/auth/codigo/email", {"desafio": r["desafio"], "email": email})
    return chamar("POST", "/api/auth/codigo",
                  {"desafio": r["desafio"], "codigo": os.environ["E2E_CODIGO"]})["token"]
token = entrar(os.environ["E2E_PLATAFORMA_EMAIL"], os.environ["E2E_PLATAFORMA_SENHA"])
catalogo = {"Mercearia": [("Arroz Tipo 1 5kg", 27.90), ("Feijão Carioca 1kg", 8.49)],
            "Bebidas": [("Água Mineral 1,5L", 3.50), ("Suco de Laranja 1L", 9.90)]}
for ordem, (categoria, itens) in enumerate(catalogo.items()):
    cat = chamar("POST", "/api/plataforma/catalogo/categorias",
                 {"nome": categoria, "ordem": ordem, "ativo": True}, token)
    for nome, preco in itens:
        chamar("POST", "/api/plataforma/catalogo/produtos",
               {"nome": nome, "categoriaId": cat["id"], "precoSugerido": preco, "ativo": True}, token)
print("catálogo global: 4 produtos em 2 categorias")

# A loja que tests/e2e/storefront.spec.ts abre em /loja (apelido NUXT_STOREFRONT_ALIAS).
chamar("POST", "/api/plataforma/tenants", {"slug": "e2e-vitrine", "nome": "Mercado Vitrine",
       "adminNome": "Vitrine", "adminEmail": "vitrine@e2e.local", "adminSenha": "Senha-12345"}, token)
dono = entrar("vitrine@e2e.local", "Senha-12345")
chamar("PUT", "/api/admin/empresa", {
    "nomeFantasia": "Mercado Vitrine", "whatsapp": "62999990000", "lojaAberta": True,
    "aceitaRetirada": True,
    "horarios": [{"diaSemana": d, "aberto": True, "abreAs": "00:00:00", "fechaAs": "23:59:00"}
                 for d in range(1, 8)],
    "formasPagamento": [{"tipo": t, "ativo": True} for t in ("pix", "dinheiro")]}, dono)
for categoria, itens in {"Mercearia": [("Arroz Tipo 1 5kg", 27.90), ("Café 500g", 19.90)],
                         "Bebidas": [("Suco de Laranja 1L", 9.90)]}.items():
    cat = chamar("POST", "/api/admin/categorias", {"nome": categoria, "ativo": True}, dono)
    for nome, preco in itens:
        chamar("POST", "/api/admin/produtos",
               {"nome": nome, "categoriaId": cat["id"], "preco": preco, "ativo": True}, dono)
print("loja vitrine: /loja -> e2e-vitrine, com 3 produtos")
PY
}

guardar_videos() {
  [ -n "$GRAVAR" ] || return 0
  local destino="${E2E_VIDEOS_DIR:-$HOME/Downloads/cardapio-web-testes}/$(date +%Y-%m-%d_%H-%M-%S)"
  mkdir -p "$destino"
  local n=0
  while IFS= read -r video; do
    local teste
    teste=$(basename "$(dirname "$video")")
    [ "$teste" = videos ] && teste=$(basename "$(dirname "$(dirname "$video")")")
    n=$((n + 1))
    cp "$video" "$destino/${teste}-$(printf '%02d' "$n").webm"
  done < <(find "$WEB_DIR/test-results" -name '*.webm' 2>/dev/null | sort)
  cp "$TMP/resultado.txt" "$destino/resultado.txt" 2>/dev/null || true
  log "Vídeos ($n) e resultado em $destino"
}

if [ "$MODO" = limpar ]; then
  limpar_dados_e2e
  exit 0
fi

if [ "$MODO" = isolado ]; then
  subir_ambiente_isolado
else
  : "${E2E_API_URL:?defina E2E_API_URL}" "${E2E_PLATAFORMA_EMAIL:?}" "${E2E_PLATAFORMA_SENHA:?}"
  export E2E_BASE_URL="${E2E_BASE_URL:-http://127.0.0.1:3000}"
fi

if [ -n "$SO_SUBIR" ]; then
  mkdir -p "$WEB_DIR/test-results"
  export -p | grep ' E2E_' >"$WEB_DIR/test-results/ambiente.env"
  log "No ar em $E2E_BASE_URL. Em outro terminal: source test-results/ambiente.env"
  sleep infinity &
  wait $!
fi

log "Rodando os testes contra $E2E_BASE_URL"
set +e
(cd "$WEB_DIR" && E2E_GRAVAR="$GRAVAR" pnpm exec playwright test "${ARGS[@]}") 2>&1 |
  tee "$TMP/resultado.txt"
status=${PIPESTATUS[0]}
set -e

guardar_videos
if [ "$MODO" = atual ]; then
  limpar_dados_e2e
else
  log "Ambiente isolado descartado (banco, API e web)"
fi
exit "$status"
