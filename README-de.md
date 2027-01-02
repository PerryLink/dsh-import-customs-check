# dsh-import-customs-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Veraltetes Kompatibilitätspaket (rein lokal & offline)
<!-- /automd:compat -->

> **DEPRECATED / Veraltet (2026-12-06)**: Dieses Paket wird nur noch aus Gründen der Abwärtskompatibilität bereitgehalten. Neue Nutzer sollten zu `dsh-customs-doc-check` wechseln (Migrationshinweise siehe [MIGRATION.md](MIGRATION.md)). Das Paket ist in der Standard-Plugin-Liste ausgeblendet (`listedByDefault: false`).

## Überblick

`dsh-import-customs-check` ist ein rein lokales DeepSeek-Harness-(DSH)-Plugin (Kompatibilitätswartung) zur Dokumentenprüfung einzelner Importsendungen. Es liest ein JSON-Bündel mit vier Importdokumenten (Handelsrechnung, Packliste, Konnossement und Zollanmeldung), gleicht 9 Kopffelder dokumentübergreifend ab, prüft unabhängig die Vollständigkeit von 12 Kopfelementen der Zollanmeldung und exportiert die Vergleichstabelle optional als CSV mit SHA-256-Prüfsumme.

![dsh-import-customs-check Tool-Karte](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin installieren (für neue Projekte wird `dsh-customs-doc-check` empfohlen):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. Plugin im Profile-Patch aktivieren (keine zusätzlichen Config-Schlüssel nötig):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. Laden prüfen und das mitgelieferte synthetische Beispiel ausführen:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **Erster Beispiel-Prompt**: „Ich habe ein Set Importdokumente (Rechnung, Packliste, Konnossement, Zollanmeldung). Prüfe, ob die 9 Schlüsselfelder übereinstimmen, und zeige an, welche der 12 Zollanmeldungs-Elemente fehlen.“

Deinstallation: `dsh plugin --profile <name> remove dsh-import-customs-check`.

## Kernfunktionen

- **4-Dokumente-/9-Felder-Kreuzprüfung (`import_check`)**: Bewertet jedes Feld mit `consistent`, `mismatch`, `single_source` oder `not_provided` (`pass = mismatch === 0`); mit `strict: true` wird bei jeder Abweichung `E_IMPORT_FIELD_MISMATCH` ausgelöst.
- **Prüfung von 12 Zollanmeldungs-Elementen (`import_elements`)**: Überprüft die 12 vereinbarten Kopfelemente der Zollanmeldung unabhängig und liefert `{ complete, total, present, missing }`.
- **Deterministische Normalisierung & CSV-Export (`import_export`)**: Unterstützt chinesische/englische Feldaliase, Half-up-Rundung auf `0.001 kg` (Gewicht) und `0.01` (Betrag), Trennzeichenbereinigung bei HS-Codes sowie CSV-Export mit `sha256` nach `$DSH_HOME/dsh-import-customs-check/exports/`.

## Funktionsweise

Das Eingabe-JSON (≤ 5 MB, alle vier Dokumente erforderlich) durchläuft zwei unabhängige Kanäle: Kanal A normalisiert und vergleicht die 9 Kopffelder (optional mit CSV-Export), Kanal B prüft die 12 Kopfelemente der Zollanmeldung. Alle Schritte laufen lokal ohne Änderung der Quelldateien.

![dsh-import-customs-check Zweikanal-Prüfablauf](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## Befehle, Tools & Oberfläche

- **Tools**: `import_check` (9-Felder-Abgleich), `import_elements` (12-Elemente-Vollständigkeit) und `import_export` (lokaler CSV-Export). Alle Parameter, Normalisierungsregeln und die 12 Elemente stehen in [docs/configuration.md](docs/configuration.md).
- **Oberfläche**: Registriert keine zusätzlichen Client-Slots oder Befehle; Ergebnisse erscheinen direkt in der DSH-Host-Tool-Karte.

## Konfiguration

Das Plugin verwendet keine globalen Config-Schlüssel. Sämtliche Optionen werden über Tool-Argumente (`path`, `strict`, `filename`) gesteuert; für Tests lässt sich das lokale Exportverzeichnis per `DSH_IMPORT_CUSTOMS_CHECK_HOME` überschreiben. Details siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Rein lokal und offline (`network: false`); liest nur die angegebene JSON-Datei (≤ 5 MB), und nur `import_export` schreibt nach `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Funktionsgrenzen**: Kein PDF-/Bild-/Excel-OCR, keine Positionszeilen-Prüfung für SKU/Einzelpreise, keine semantische Zuordnung `CN` ↔ `China` und keine verbindliche Zolltarifierung, Ursprungs- oder Compliance-Entscheidung.
- **Veraltet-Status**: Seit 2026-12-06 als veraltet markiert und standardmäßig ausgeblendet; nur zur Abwärtskompatibilität erhalten.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **Änderungsprotokoll**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterung & Fortgeschrittenes

- **Migration zum Nachfolger**: Neue Anwendungsfälle und fortlaufende Pflege bitte auf `dsh-customs-doc-check` umstellen ([MIGRATION.md](MIGRATION.md)).
- **CI-Gate-Modus**: In automatisierten Prüfskripten `strict: true` an `import_check` übergeben, damit Pipelines bei Abweichungen sofort mit `E_IMPORT_FIELD_MISMATCH` abbrechen.

## FAQ

**Was passiert, wenn eines der vier Dokumente fehlt?**
Sowohl `import_check` als auch `import_elements` werfen `E_IMPORT_DOC_MISSING` mit Angabe des fehlenden Dokuments und raten nichts aus den übrigen drei Dokumenten.

**Warum bleibt `pass` in `import_check` `true`, wenn `port_of_loading` in der Zollanmeldung fehlt?**
Die 12 Elemente werden unabhängig durch `import_elements` geprüft (`complete: false` und `missing`) und sind vom 9-Felder-Kreuzabgleich entkoppelt.

**Meldet das Plugin bei HS-Code `8471.30.00` gegen `84713000` eine Abweichung?**
Nein. Punkte, Leerzeichen und Bindestriche werden vor dem Vergleich entfernt. Unterschiedliche Stellenzahlen (6, 8 oder 10 Stellen) werden jedoch korrekt als `mismatch` gemeldet.

## Ökosystem & Interoperabilität

Dieses Plugin gehört zur von PerryLink gepflegten DeepSeek-Harness-Plugin-Familie (abgelöst durch `dsh-customs-doc-check`). Die vollständige Übersicht steht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt nacheinander `lint`, Typprüfung, Unit-Tests, README-Synchronitätsprüfung und das Release-Gate (`gate`) aus. Lizenziert unter [Apache-2.0](LICENSE).
