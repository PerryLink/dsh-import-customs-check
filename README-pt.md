<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-import-customs-check/main/docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-import-customs-check: a chamada import_check expandida na interface web do DeepSeek Harness, com os argumentos de entrada e o relatório de saída real">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): renderização da interface web do resultado de <code>import_check</code> — o caminho absoluto do conjunto de documentos sintético como entrada e o resumo real de consistência de campos que a ferramenta devolveu como saída («Import check SHP-2026-0618: 8 consistent, 1 mismatch (gross_weight_kg), pass=false»); o mesmo turno incluí também as chamadas reais a <code>import_elements</code> e <code>import_export</code>. A sessão é um fixture construído a partir das saídas reais da ferramenta e carregado pelo host, não um mockup.</sub>

# dsh-import-customs-check

**Compara campo a campo a fatura, a lista de embalagem, o conhecimento de embarque e a declaração aduaneira, e lista os 12 elementos ausentes da declaração.**

Uma ferramenta puramente local para DeepSeek Harness: lê um JSON preparado, cruza 9 campos de cabeçalho, verifica os 12 elementos de cabeçalho da declaração e exporta CSV quando você precisa de um registro — sem rede, sem chamadas ao modelo, sem upload.

Última verificação: DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[Instalar](#instalação-em-três-passos) · [Configuração](#configuração) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.2.1--rc.3%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidade)
[![npm](https://img.shields.io/npm/v/dsh-import-customs-check?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-import-customs-check)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-import-customs-check/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-import-customs-check/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibilidade)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-import-customs-check?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-import-customs-check/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-import-customs-check?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-import-customs-check)

```sh
dsh plugin --profile <profile> add dsh-import-customs-check
```

</div>

<sub>Plugin da comunidade, não afiliado à DeepSeek. Repositório canônico: <https://github.com/PerryLink/dsh-import-customs-check>.</sub>

<sub>Status: alpha / público-sintético / partial / not counted / não GA — sem declaração aduaneira real, dados de clientes ou evidência de clientes; sem conclusão de conformidade, classificação ou declaração.</sub>

## O que é

Em uma frase: lê o JSON de quatro documentos de um embarque de importação (fatura, lista de embalagem, conhecimento de embarque e declaração aduaneira), compara 9 campos de cabeçalho em uma tabela por campo com estados consistente / divergência / fonte única / não fornecido, verifica a declaração contra a lista de 12 elementos de cabeçalho e exporta a tabela como CSV quando você precisa de um registro.

- **Encaixa:** um embarque de importação cujos quatro documentos já estão em JSON; uma verificação antes da declaração de número de fatura, número de contrato, volumes, peso bruto/líquido, valor, moeda, código HS e país de origem; confirmar que os 12 elementos de cabeçalho da declaração estão preenchidos.
- **Não encaixa:** PDF, digitalizações, imagens ou Excel como entrada direta (aqui não há OCR; prepare o JSON primeiro); conciliação de itens por SKU/quantidade/preço unitário; decisões de classificação, regras de origem, valor aduaneiro ou licenças; substituir um despachante, a autoridade aduaneira ou um advogado; vários embarques em um único arquivo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-import-customs-check/main/docs/assets/dsh-import-customs-check-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-import-customs-check/main/docs/assets/dsh-import-customs-check-flow-v5-light.svg" width="100%" alt="Estrutura do dsh-import-customs-check: à esquerda um cartão alto de import-set.json com os quatro documentos e a sua cobertura (fatura 9/9, lista de embalagem 5/9, conhecimento de embarque 5/9, declaração 9/9; somente leitura, até 5 MB), distribuído por um barramento em dois canais que nunca se misturam. A é o placar de consistência: primeiro normaliza (maiúsculas, espaços, vírgulas, HS sem pontos nem hífenes, 0,001 kg e 0,01 half-up) e cada um dos 9 campos cai num de quatro estados; o exemplo dá 8 consistentes e 1 divergência (peso bruto 2450.50 na declaração contra 2450.00 três vezes), portanto pass=false e strict lançaria E_IMPORT_FIELD_MISMATCH. B é a faixa de 12 casas da declaração: 11 presentes, falta o porto de embarque, complete=false, e isto nunca muda pass. Só A chega a import_export, que grava o CSV de 9 linhas e o sha256 em $DSH_HOME/dsh-import-customs-check/exports/">
</picture>

## Instalação em três passos

1. **Instale** (escolha um canal):

   ```sh
   # canal npm (recomendado; versão publicada)
   dsh plugin --profile <profile> add dsh-import-customs-check
   # canal git (último main; equivalente a git+https://github.com/PerryLink/dsh-import-customs-check.git)
   dsh plugin --profile <profile> add github:PerryLink/dsh-import-customs-check
   # canal tarball: pnpm pack neste repo e depois
   dsh plugin --profile <profile> add ./dsh-import-customs-check-<version>.tgz
   ```

2. **Configuração mínima** (não há nenhuma chave de Config; o `cordis.patch.yml` apenas insere esta linha):

   ```yaml
   - insert:
       - id: dsh-import-customs-check
         name: dsh-import-customs-check
   ```

3. **Verifique se monta**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-import-customs-check
   node samples/quickstart/run.mjs --check
   ```

**Desinstalar**: `dsh plugin --profile <profile> remove dsh-import-customs-check` (ou remova a linha do patch do perfil).

## Capacidades principais

Os nomes das ferramentas são API estável; as descrições permanecem em inglês para coincidir com a saída em tempo de execução.

| Ferramenta | Propósito | Risco |
|---|---|---|
| `import_check` | Cruza os 9 campos de cabeçalho entre os quatro documentos; `strict=true` falha em divergência | R0 |
| `import_elements` | Verifica os 12 elementos de cabeçalho obrigatórios da declaração e lista os ausentes | R0 |
| `import_export` | Grava a tabela de verificação por campo como CSV e retorna caminho + sha256 | R1 escrita local |

- **Quatro estados por campo** — `consistent` / `mismatch` / `single_source` / `not_provided`; `summary` os conta e `pass = mismatch === 0`, então um campo que só um documento traz nunca é confundido com contradição.
- **Portão estrito** — com `strict: true`, qualquer `mismatch` lança `E_IMPORT_FIELD_MISMATCH`, pronto para automação; o modo padrão informa sem interromper.
- **Completude dos 12 elementos** — `import_elements` verifica o cabeçalho da declaração separadamente e retorna `{ complete, total, present, missing }`, com `key` e rótulo chinês em cada ausente.
- **Normalização fixa** — fatura/contrato/origem em maiúsculas e espaços colapsados, código HS sem pontos/espaços/hífens, pesos a 0.001 kg e valores a 0.01 com arredondamento half-up; sem mapeamento semântico como `CN` ↔ `China`.
- **Somente local, somente leitura** — lê o JSON indicado e grava apenas em `$DSH_HOME/dsh-import-customs-check/exports/`; sem rede, sem chamadas ao modelo, sem upload e sem alterar o arquivo de origem.
- **Erros com próxima ação** — cada erro é `<uma frase>（E_IMPORT_XXX）｜下一步：<uma ação>`; ver «Códigos de erro».

## Entrada

- JSON UTF-8 de um único embarque; os quatro documentos são obrigatórios:

```json
{
  "shipment_id": "SHP-2026-0618",
  "documents": {
    "invoice": { "invoice_no": "INV-2026-0618", "contract_no": "CT-2026-0042", "packages": 120,
                 "gross_weight_kg": "2450.00", "net_weight_kg": "2280.00", "amount": "184500.00",
                 "currency": "USD", "hs_code": "8471.30.00", "origin_country": "CN" },
    "packing_list": { "invoice_no": "INV-2026-0618", "packages": "120", "gross_weight_kg": "2450.00" },
    "bill_of_lading": { "invoice_no": "INV-2026-0618", "packages": "120", "gross_weight_kg": "2450.00" },
    "customs_declaration": { "declaration_no": "3101202606180001", "port_of_loading": "上海港" }
  }
}
```

- Chaves de documento: `invoice`, `packing_list`, `bill_of_lading`, `customs_declaration`. Aliases chineses também funcionam:

```text
商业发票 / 装箱单 / 提单 / 报关单
```

- Os quatro são obrigatórios. Os campos podem ficar diretamente no objeto do documento ou sob um objeto `fields`. Aliases de campo em inglês e chinês funcionam:

```text
invoice_no / 发票号
gross_weight_kg / 毛重
```

- Valores e pesos em quilogramas podem ser strings ou números JSON. A precisão de comparação é 0.01 para valores e 0.001 kg para pesos.
- Tamanho: até 5 MB; somente leitura, o JSON de origem nunca é modificado.
- Origem: o JSON local preparado pelo usuário; o exemplo incluído é sintético e não contém dados reais de empresas ou declarações.

## Saída

- `import_check`: tabela por campo. Cada campo tem `status`, `compared` (quantos documentos o fornecem), `values` (valor bruto, valor normalizado e marca de inválido por documento) e `note`. `summary` conta `consistent / mismatch / single_source / not_provided`, e `pass = mismatch === 0`.
- `import_elements`: completude dos 12 elementos de cabeçalho da declaração como `{ complete, total, present, missing: [{ key, label }] }`.
- `import_export`: grava a tabela de campos em `$DSH_HOME/dsh-import-customs-check/exports/` com uma linha por campo e uma coluna por documento; retorna caminho, `sha256`, bytes e linhas.

| status | Significado | Conta como falha? |
|---|---|---|
| `consistent` | Pelo menos 2 documentos fornecem o campo e todos normalizam para o mesmo valor | Não |
| `mismatch` | Os valores normalizados diferem, ou um valor fornecido é inválido | Sim (`pass=false`) |
| `single_source` | Apenas 1 documento fornece o campo, então não há como cruzar | Não |
| `not_provided` | Nenhum dos quatro documentos traz o campo | Não |

`import_check` retorna a tabela completa por padrão. Com `strict: true`, qualquer `mismatch` lança `E_IMPORT_FIELD_MISMATCH`, adequado para portões automáticos.

## Exemplo

Cole esta linha no agente (o prompt incluído é em chinês):

```text
我有一套进口单证（发票、装箱单、提单、报关单），帮我核对 9 个字段是否一致，再看报关单 12 项要素缺什么。
```

Reproduza o exemplo incluído e compare com o arquivo dourado:

```sh
node samples/quickstart/run.mjs --check
```

![Saída real no terminal do quickstart do dsh-import-customs-check](https://raw.githubusercontent.com/PerryLink/dsh-import-customs-check/main/docs/assets/quickstart.png)

![Saída real no terminal do quickstart do dsh-import-customs-check](https://raw.githubusercontent.com/PerryLink/dsh-import-customs-check/main/docs/assets/dsh-import-customs-check-demo.gif)

*Mockup ilustrativo: quadros renderizados a partir da saída real do comando; não é uma captura de tela.*

*A versão animada da mesma execução.*

O exemplo é um embarque sintético. O peso bruto é deliberadamente `2450.50` na declaração e `2450.00` nos outros três documentos (um `mismatch`); o código HS é `8471.30.00` na fatura e `84713000` na declaração, que normaliza para o mesmo valor (formatação não é divergência); a declaração omite de propósito `port_of_loading` para demonstrar um elemento ausente. `samples/quickstart/expected/result.json` é a saída real de `node samples/quickstart/run.mjs --json`, não escrita à mão; o log bruto está em [`docs/assets/quickstart.log`](docs/assets/quickstart.log).

## Configuração

Este plugin **não tem chaves de Config**: tudo é ajustado pelos parâmetros de chamada das três ferramentas:

| Ferramenta | Parâmetro | Obrigatório | Significado |
|---|---|---|---|
| `import_check` | `path` | sim | Caminho absoluto do JSON de um único embarque |
| `import_check` | `strict` | não | `true` lança `E_IMPORT_FIELD_MISMATCH` em qualquer `mismatch`; padrão `false` |
| `import_elements` | `path` | sim | Igual acima |
| `import_export` | `path` | sim | Igual acima |
| `import_export` | `filename` | não | Nome do arquivo exportado, apenas `[A-Za-z0-9._-]`; padrão `import-check-<primeiros 12 caracteres de input_sha256>.csv` |

Exemplos de chamada (superfície de ferramentas):

```sh
# 1) consistência por campo
#    superfície: import_check({ path: "/abs/path/import-set.json" })

# 2) portão estrito (falha em divergência)
#    superfície: import_check({ path: "/abs/path/import-set.json", strict: true })

# 3) elementos da declaração
#    superfície: import_elements({ path: "/abs/path/import-set.json" })

# 4) exportar a tabela
#    superfície: import_export({ path: "/abs/path/import-set.json" })
```

Os testes podem sobrescrever a raiz de escrita local com a variável de ambiente `DSH_IMPORT_CUSTOMS_CHECK_HOME`; o padrão é exatamente `$DSH_HOME/dsh-import-customs-check`.

## Regras de comparação

| Campo | Chave | Normalização |
|---|---|---|
| N.º da fatura | `invoice_no` | Aparar, colapsar espaços, maiúsculas |
| N.º do contrato | `contract_no` | Igual |
| Volumes | `packages` | Remover vírgulas/espaços, inteiro positivo |
| Peso bruto | `gross_weight_kg` | Remover vírgulas/espaços, 0.001 kg half-up |
| Peso líquido | `net_weight_kg` | Igual |
| Valor | `amount` | Remover vírgulas/espaços, 0.01 half-up |
| Moeda | `currency` | 3 letras, maiúsculas |
| Código HS | `hs_code` | Remover pontos/espaços/hífens, 6/8/10 dígitos |
| País de origem | `origin_country` | Aparar, colapsar espaços, maiúsculas |

## Os 12 elementos da declaração

| # | Chave | Elemento |
|---:|---|---|
| 1 | `declaration_no` | Número da declaração |
| 2 | `declaration_date` | Data da declaração |
| 3 | `domestic_consignee` | Consignatário/expedidor doméstico |
| 4 | `overseas_consignor` | Consignatário/expedidor estrangeiro |
| 5 | `transport_mode` | Modal de transporte |
| 6 | `transport_name` | Nome do meio de transporte |
| 7 | `bill_of_lading_no` | Número do conhecimento de embarque |
| 8 | `supervision_mode` | Regime de supervisão |
| 9 | `duty_nature` | Natureza do tributo |
| 10 | `origin_country` | País/região de origem |
| 11 | `port_of_loading` | Porto de carregamento |
| 12 | `domestic_destination` | Destino doméstico |

Estes 12 são a **lista de cabeçalho acordada por este pacote**, não uma regra de validação legal de um sistema aduaneiro ou de um porto específico. Os requisitos reais de declaração seguem as instruções aduaneiras mais recentes.

## FAQ

<details>
<summary>O que acontece quando falta um documento?</summary>

Tanto `import_check` quanto `import_elements` lançam `E_IMPORT_DOC_MISSING`, e o detalhe indica o que falta (por exemplo, «falta: conhecimento de embarque»). O pacote não adivinha o quarto documento a partir de três; adicione-o e execute novamente. Se um documento realmente não se aplica, confirme isso no processo de negócio em vez de apagar uma chave.

</details>

<details>
<summary>Qual é a diferença entre `mismatch` e `E_IMPORT_FIELD_MISMATCH`?</summary>

`mismatch` é um estado da tabela de resultados; por padrão é informado sem interromper. `E_IMPORT_FIELD_MISMATCH` é o erro lançado por `strict: true`. Use o modo estrito em portões automáticos e a tabela padrão para revisão humana.

</details>

<details>
<summary>Por que um `port_of_loading` ausente não é um `mismatch`?</summary>

A verificação dos 12 elementos é uma ferramenta separada (`import_elements`) e não se mistura com os nove campos de consistência. Um elemento ausente define `complete=false` e lista o que falta; não altera o `pass` do `import_check`.

</details>

<details>
<summary>Formatação diferente do código HS causa falsas divergências?</summary>

Não. Pontos, espaços e hífens são removidos antes da comparação, então `8471.30.00` e `84713000` são consistentes (8 dígitos). Seis, oito e dez dígitos são granularidades diferentes e são informados como `mismatch`. O pacote não julga se o código em si está correto.

</details>

<details>
<summary>Qual precisão usam pesos e valores?</summary>

Pesos comparam a 0.001 kg e valores a 0.01, com arredondamento half-up; `2450.0006` normaliza para `2450.001` e `184500.005` para `184500.01`. É uma política de comparação, não uma política aduaneira ou bancária de valoração/liquidação.

</details>

<details>
<summary>Ele modifica ou envia meu arquivo?</summary>

Não. Lê o JSON indicado, grava apenas em `$DSH_HOME/dsh-import-customs-check/exports/` e nunca usa rede, chamada ao modelo ou upload.

</details>

## Permissões e dados

Leitura: o JSON do conjunto de documentos de importação indicado pelo usuário (exemplo: `samples/quickstart/input/import-set.json`); nada mais.
Escrita: apenas `$DSH_HOME/dsh-import-customs-check/exports/`; o JSON de origem não é modificado.
Rede: não.
Sistemas externos: nenhum.

`import_check` e `import_elements` são **R0** (somente leitura). `import_export` é **R1** (escrita local em `$DSH_HOME/dsh-import-customs-check/exports/`). `DSH_IMPORT_CUSTOMS_CHECK_HOME` pode sobrescrever a raiz de escrita local em testes; o padrão é exatamente `$DSH_HOME/dsh-import-customs-check`.

## Códigos de erro

| Código | Quando | Próxima ação |
|---|---|---|
| `E_IMPORT_DOC_MISSING` | Falta um dos quatro documentos, o JSON está malformado, um documento não é objeto, há duplicatas, ou o arquivo está vazio/acima de 5 MB | Forneça os quatro documentos e verifique a forma do JSON |
| `E_IMPORT_FIELD_MISMATCH` | `strict: true` e pelo menos um campo é `mismatch` | Leia a tabela do `import_check`, corrija o documento e execute novamente |
| `E_IMPORT_PATH_INVALID` | Caminho de entrada inexistente / diretório / ilegível, diretório de exportação não gravável, ou nome de arquivo de exportação inseguro | Passe um JSON existente; exporte apenas com `[A-Za-z0-9._-]` |

O formato da mensagem é `<uma frase>（E_IMPORT_XXX）｜下一步：<uma ação>`. Ver [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Evidência de aceitação

Os fixtures públicos/sintéticos ficam em `samples/quickstart/`; `ACCEPTANCE.csv` registra as verificações. Todas as linhas são `counted=false`, exceto a do quickstart. As 11 linhas completas são verificadas uma a uma por `node scripts/gate.mjs`, todas `true`.

| req_id | metric | threshold | actual | pass | source | counted |
|---|---|---|---|---|---|---|
| IMP-A01 | field check | fields=9 consistent=8 mismatch=1 | fields=9 consistent=8 mismatch=1 | true | public/synthetic | false |
| IMP-A03 | gross weight mismatch | 4 sources declaration=2450.50 | 4 sources declaration=2450.50 | true | public/synthetic | false |
| IMP-A05 | 12 elements | present=11 missing=1 | present=11 missing=1 | true | public/synthetic | false |
| PS1-QS01 | quickstart golden | 1/1 | 1 | true | synthetic/quickstart | true |

*Linhas respaldadas por fixtures, não uma execução aduaneira real; nenhuma saída é inventada.*

## Limites de segurança e limitações conhecidas

- **Entrada somente leitura.** O único caminho de escrita é `$DSH_HOME/dsh-import-customs-check/exports/`; o JSON de origem nunca é modificado.
- **Sem rede, sem chamadas ao modelo, sem upload.** Os quatro documentos, nove campos e doze elementos são analisados e comparados localmente; não há serviço remoto nem custo de modelo.
- **Caminho de exportação controlado.** O diretório é fixo e o nome aceita apenas `[A-Za-z0-9._-]`; separadores de caminho, `..`, espaços, caracteres não ASCII e nomes longos são rejeitados.
- **Falha fechada.** Documentos ausentes, JSON malformado, documento que não é objeto ou caminho ilegível lançam um erro `E_IMPORT_*`; nunca adivinha com dados parciais nem grava meio CSV.
- **Fronteira de injeção de CSV.** A exportação aplica apenas aspas RFC 4180 e não limpa prefixos de fórmula do Excel (células começando com `= + - @`); não abra diretamente no Excel um CSV de origem desconhecida.
- **A entrada é JSON preparado:** sem PDF, digitalizações, imagens ou Excel, sem OCR e sem analisar XML de declaração nem mensagens de janela única.
- Apenas nove campos de cabeçalho e 12 elementos de cabeçalho: sem itens de mercadoria, SKU, quantidade, preço unitário, regras de origem, classificação, valor aduaneiro ou decisões de licenças.
- Sem mapeamento semântico: `CN` versus `China` e `USD` versus `US$` são valores diferentes; normalize a origem.
- Códigos HS são verificados apenas por formato e consistência, não por correção ou aplicabilidade.
- Os 12 elementos são a lista de cabeçalho deste pacote, não uma regra legal; não substituem um despachante, a autoridade aduaneira ou um advogado.
- A comparação de valores/pesos usa precisão fixa half-up; sem câmbio nem conversão de unidades (por exemplo lbs → kg).
- Somente local; somente amostras públicas/sintéticas; alpha/partial, not counted, sem declaração de GA ou de prontidão para produção.

## Compatibilidade

| Superfície | Estado |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0` |
| Node | `>=24.9.0 <25` |
| Plataformas | Todas; apenas arquivos locais |
| Dados | Sem rede, sem chamadas ao modelo, sem upload |

## Ecossistema e qualidade

- [Pacote npm](https://www.npmjs.com/package/dsh-import-customs-check) (npm registry latest=0.2.2 em 2026-12-14; a versão local 0.2.10 está publicada como GitHub Release, pendente da recuperação do canal npm; com README e tarball)
- [Índice de domínio](https://perrylink.github.io/dsh-plugins/) (catálogo de plugins PerryLink, inclui este plugin)
- [Fluxo de CI](https://github.com/PerryLink/dsh-import-customs-check/actions/workflows/ci.yml) (histórico real do `ci.yml`)

## Trabalho relacionado

- [dsh-hs-candidate](https://github.com/PerryLink/dsh-hs-candidate) (candidatos HS e os 12 elementos de classificação)
- [dsh-freight-audit](https://github.com/PerryLink/dsh-freight-audit) (auditoria de faturas de frete)
- [Índice de domínio](https://perrylink.github.io/dsh-plugins/)

## Desenvolvimento

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck
node --test test/*.test.mjs
node scripts/gate.mjs
```

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png`: a saída real da ferramenta sobre a amostra incluída em `samples/quickstart` foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

Versão atual `0.2.10`; 59 testes passam (`node --test test/*.test.mjs`). Portão de publicação: `node scripts/gate.mjs` (lint de metadados + todas as linhas públicas de aceitação + os três códigos de erro estáveis exercitados). As imagens do README são geradas por [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py): as faixas hero com Pillow (zh / en × claro / escuro, quatro arquivos) e o diagrama de estrutura como SVG escrito à mão (claro e escuro), e podem ser reexecutadas com `python scripts/gen-readme-assets.py`; o diagrama de fluxo de uma só pele fica em `docs/assets/` para ligações externas, enquanto os README apenas referenciam o novo conjunto de hero e o par flow-v5. `docs/assets/quickstart.png` é uma captura real, mantida junto com `docs/assets/quickstart.log`.

Topics: `dsh`, `dsh-plugin`, `deepseek-harness`, `import`, `customs`, `trade-compliance`, `document-check`, `packing-list`, `bill-of-lading`, `perrylink`

## Família e agradecimentos

Este projeto faz parte da família de plugins DeepSeek Harness da [PerryLink](https://github.com/PerryLink) (todos Apache-2.0). Se for útil, **uma estrela ajuda a próxima pessoa a encontrá-lo** — nada fica bloqueado por isso.

- [@PerryLink](https://github.com/PerryLink) — criador e mantenedor: o analisador dos quatro documentos e o normalizador de campos, o cruzamento de nove campos, a verificação dos 12 elementos, a exportação CSV, o exemplo dourado de quickstart e a documentação em cinco idiomas.

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Licença

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-import-customs-check contributors. Ver também `NOTICE` e `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · Plugin da comunidade, não afiliado à DeepSeek.</sub></p>
