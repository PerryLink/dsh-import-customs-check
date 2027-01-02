# dsh-import-customs-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Paquete de compatibilidad obsoleto (local sin conexión)
<!-- /automd:compat -->

> **OBSOLETO (2026-12-06)**: Conservado solo por compatibilidad hacia atrás; los nuevos usuarios deben cambiar a [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check). Oculto en las listas predeterminadas de complementos.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,862** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-import-customs-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-import-customs-check` es un complemento local y sin conexión de compatibilidad para DeepSeek Harness (DSH) destinado al cruce documental de importación de un solo envío. A partir de un paquete JSON de cuatro documentos (factura comercial, lista de empaque, conocimiento de embarque y declaración aduanera), compara 9 campos de cabecera para comprobar su coherencia, verifica 12 elementos de cabecera de la declaración aduanera para comprobar su completitud y opcionalmente exporta la tabla campo por campo a CSV con un resumen SHA-256.

![dsh-import-customs-check tool card screenshot](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento (los proyectos nuevos deben usar `dsh-customs-doc-check` en su lugar):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. Habilítalo en tu parche de perfil (no se requieren claves de Config):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. Verifica el registro y ejecuta la muestra sintética incluida:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

Desinstala mediante `dsh plugin --profile <name> remove dsh-import-customs-check`.

## Capacidades principales

- **Cruce de 9 campos en cuatro documentos (`import_check`)**: Clasifica cada campo como `consistent`, `mismatch`, `single_source` o `not_provided` (`pass = mismatch === 0`); `strict: true` lanza `E_IMPORT_FIELD_MISMATCH` ante cualquier discrepancia.
- **12 elementos de cabecera de declaración (`import_elements`)**: Audita de forma independiente la completitud de la declaración aduanera y devuelve `{ complete, total, present, missing }`.
- **Normalización determinista y exportación CSV (`import_export`)**: Admite alias de campos en inglés/chino, redondeo de peso a `0.001 kg` y de importes a `0.01` half-up, comparación HS sin símbolos y exportación CSV a `$DSH_HOME/dsh-import-customs-check/exports/` con `sha256`.

## Cómo funciona

Un paquete JSON de un solo envío (≤ 5 MB, con los cuatro documentos presentes) fluye por dos canales desacoplados: el Canal A normaliza y compara 9 campos de cabecera (con exportación CSV opcional), mientras que el Canal B audita localmente los 12 elementos de la declaración sin alterar los archivos de entrada.

![dsh-import-customs-check dual-channel flow](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramientas**: `import_check` (coherencia de 9 campos), `import_elements` (12 elementos de cabecera) e `import_export` (exportación CSV local). Las tablas completas de parámetros y reglas de normalización están en [docs/configuration.md](docs/configuration.md).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de herramienta del host DSH sin ranuras de cliente adicionales ni comandos slash.

## Configuración

Este complemento no define claves de Config a nivel de complemento; todas las opciones se pasan mediante argumentos de herramienta (`path`, `strict`, `filename`). Para pruebas, sobrescribe el directorio de exportación con `DSH_IMPORT_CUSTOMS_CHECK_HOME`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento puramente local sin conexión (`network: false`); lee únicamente el archivo JSON especificado (≤ 5 MB) y escribe exportaciones CSV estrictamente bajo `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Límites de alcance**: No realiza OCR de PDF/imagen/Excel, no verifica partidas SKU/precio unitario, no hace mapeo semántico de nombres de países (`CN` ↔ `China`) ni emite determinaciones legales aduaneras o de clasificación.
- **Obsolescencia**: Declarado obsoleto el 2026-12-06 y oculto de las listas predeterminadas.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Migración**: Cambia los flujos de trabajo activos a [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check).
- **Modo compuerta CI**: Pasa `strict: true` a `import_check` para fallar inmediatamente las canalizaciones automatizadas con `E_IMPORT_FIELD_MISMATCH`.

## Preguntas frecuentes

**¿Qué ocurre si falta uno de los cuatro documentos?**
Tanto `import_check` como `import_elements` lanzan `E_IMPORT_DOC_MISSING` nombrando el documento ausente en lugar de adivinar a partir de los otros tres.

**¿Por qué la falta de `port_of_loading` no hace que `import_check` devuelva `pass: false`?**
Los 12 elementos de la declaración se verifican de forma independiente mediante `import_elements` (`complete: false`), separados del resultado de coherencia entre documentos de 9 campos.

**¿`8471.30.00` frente a `84713000` provocará una falsa discrepancia HS?**
No. Los puntos, espacios y guiones se eliminan antes de comparar; distintas granularidades (6 frente a 8 o 10 dígitos) sí se notifican como `mismatch`.

## Ecosistema e interoperabilidad

Parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) (sustituido por `dsh-customs-doc-check`). Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta linting, comprobación de tipos, pruebas unitarias y la compuerta de lanzamiento (`gate`). Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
