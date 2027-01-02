# dsh-import-customs-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Pacote de compatibilidade descontinuado (local offline)
<!-- /automd:compat -->

> **DESCONTINUADO (2026-12-06)**: Mantido apenas para compatibilidade retroativa; novos usuários devem migrar para [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check). Oculto das listagens padrão de plugins.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,862** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-import-customs-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-import-customs-check` é um plugin de compatibilidade local e offline para DeepSeek Harness (DSH) voltado à conferência cruzada de documentos de importação de um único embarque. Dado um pacote JSON com quatro documentos (fatura comercial, romaneio, conhecimento de embarque e declaração aduaneira), ele compara 9 campos de cabeçalho quanto à consistência, verifica 12 elementos de cabeçalho da declaração aduaneira quanto à completude e opcionalmente exporta a tabela campo a campo para CSV com resumo SHA-256.

![dsh-import-customs-check tool card screenshot](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin (novos projetos devem usar `dsh-customs-doc-check` em vez disso):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. Habilite-o no patch do seu perfil (nenhuma chave Config necessária):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. Verifique o registro e execute a amostra sintética incluída:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

Desinstale via `dsh plugin --profile <name> remove dsh-import-customs-check`.

## Recursos principais

- **Conferência cruzada de 9 campos em quatro documentos (`import_check`)**: Classifica cada campo como `consistent`, `mismatch`, `single_source` ou `not_provided` (`pass = mismatch === 0`); `strict: true` lança `E_IMPORT_FIELD_MISMATCH` em qualquer divergência.
- **12 elementos de cabeçalho da declaração (`import_elements`)**: Audita de forma independente a completude da declaração aduaneira e retorna `{ complete, total, present, missing }`.
- **Normalização determinística e exportação CSV (`import_export`)**: Suporta apelidos de campos em inglês/chinês, arredondamento de peso `0.001 kg` e valor `0.01` half-up, comparação HS sem símbolos e exportação CSV para `$DSH_HOME/dsh-import-customs-check/exports/` com `sha256`.

## Como funciona

Um pacote JSON de embarque único (≤ 5 MB, com todos os quatro documentos presentes) flui por dois canais desacoplados: o Canal A normaliza e compara 9 campos de cabeçalho (com exportação CSV opcional), enquanto o Canal B audita localmente os 12 elementos da declaração sem alterar os arquivos de entrada.

![dsh-import-customs-check dual-channel flow](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramentas**: `import_check` (consistência de 9 campos), `import_elements` (12 elementos de cabeçalho) e `import_export` (exportação CSV local). Tabelas completas de parâmetros e regras de normalização estão em [docs/configuration.md](docs/configuration.md).
- **Interface**: Renderiza diretamente pelo cartão de ferramenta do host DSH, sem slots extras de cliente ou comandos slash.

## Configuração

Este plugin não define chaves Config em nível de plugin; todas as opções são passadas via argumentos de ferramenta (`path`, `strict`, `filename`). Para testes, sobrescreva o diretório de exportação com `DSH_IMPORT_CUSTOMS_CHECK_HOME`. Veja [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin puramente local e offline (`network: false`); lê apenas o arquivo JSON especificado (≤ 5 MB) e grava exportações CSV estritamente em `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Limites de escopo**: Não realiza OCR de PDF/imagem/Excel, não confere itens SKU/preço unitário, não faz mapeamento semântico de nomes de países (`CN` ↔ `China`) nem emite determinações legais aduaneiras/de classificação.
- **Descontinuação**: Descontinuado a partir de 2026-12-06 e oculto das listagens padrão.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: Veja [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Migração**: Migre fluxos de trabalho ativos para [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check).
- **Modo portão de CI**: Passe `strict: true` para `import_check` para falhar pipelines automatizados imediatamente com `E_IMPORT_FIELD_MISMATCH`.

## Perguntas frequentes

**O que acontece se um dos quatro documentos estiver ausente?**
Tanto `import_check` quanto `import_elements` lançam `E_IMPORT_DOC_MISSING` nomeando o documento ausente em vez de inferir pelos outros três.

**Por que a ausência de `port_of_loading` não faz `import_check` retornar `pass: false`?**
Os 12 elementos da declaração são verificados de forma independente por `import_elements` (`complete: false`), separadamente do resultado de consistência entre documentos de 9 campos.

**`8471.30.00` vs. `84713000` disparará uma falsa divergência de HS?**
Não. Pontos, espaços e hifens são removidos antes da comparação; granularidades diferentes (6 vs. 8 vs. 10 dígitos) são relatadas como `mismatch`.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da [PerryLink](https://github.com/PerryLink) (substituído por `dsh-customs-doc-check`). Navegue por todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa linting, verificação de tipos, testes unitários e o portão de lançamento (`gate`). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
