# dsh-import-customs-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Paquet obsolète de compatibilité (100 % local et hors ligne)
<!-- /automd:compat -->

> **DEPRECATED / Obsolète (2026-12-06)** : ce paquet est conservé uniquement pour la rétrocompatibilité. Les nouveaux utilisateurs doivent migrer vers `dsh-customs-doc-check` (voir [MIGRATION.md](MIGRATION.md)). Ce paquet est masqué par défaut dans le catalogue (`listedByDefault: false`).

## Présentation

`dsh-import-customs-check` est un plugin DeepSeek Harness (DSH) strictement local (en mode maintenance de compatibilité) dédié au contrôle documentaire d'une expédition d'importation. À partir d'un lot JSON regroupant quatre documents d'importation (facture commerciale, liste de colisage, connaissement et déclaration en douane), il recoupe la cohérence de 9 champs d'en-tête, vérifie indépendamment la complétude des 12 éléments d'en-tête de la déclaration en douane et exporte le tableau de comparaison au format CSV avec empreinte SHA-256.

![Carte d'outil dsh-import-customs-check](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installer le plugin (pour tout nouveau projet, préférez `dsh-customs-doc-check`) :

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. Activer le plugin dans votre patch de profil (aucune clé Config supplémentaire requise) :

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. Vérifier le chargement du plugin et exécuter l'échantillon synthétique intégré :

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **Première requête à essayer** : « J'ai un dossier d'importation (facture commerciale, liste de colisage, connaissement, déclaration en douane) : vérifie la cohérence des 9 champs clés et indique quels éléments parmi les 12 requis manquent sur la déclaration. »

Pour désinstaller : `dsh plugin --profile <name> remove dsh-import-customs-check`.

## Fonctionnalités clés

- **Recoupement 4 documents / 9 champs (`import_check`)** : classe chaque champ selon quatre statuts (`consistent`, `mismatch`, `single_source`, `not_provided`) avec `pass = mismatch === 0` ; avec `strict: true`, toute divergence lève `E_IMPORT_FIELD_MISMATCH`.
- **Contrôle des 12 éléments de déclaration (`import_elements`)** : vérifie séparément les 12 éléments d'en-tête convenus et renvoie `{ complete, total, present, missing }`, sans interférer avec le contrôle de cohérence des 9 champs.
- **Normalisation déterministe et export CSV (`import_export`)** : gère les alias de champs anglais/chinois, l'arrondi half-up à `0.001 kg` pour le poids et `0.01` pour les montants, le nettoyage des séparateurs de codes SH, et écrit le rapport CSV avec `sha256` dans `$DSH_HOME/dsh-import-customs-check/exports/`.

## Fonctionnement

Le fichier JSON du dossier (≤ 5 Mo, 4 documents requis) passe par deux canaux indépendants : le canal A normalise et compare les 9 champs d'en-tête (avec export CSV optionnel), tandis que le canal B vérifie les 12 éléments d'en-tête de la déclaration. Tout s'exécute localement sans modifier les fichiers sources.

![Flux de vérification à double canal dsh-import-customs-check](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## Commandes, outils et interface

- **Outils** : `import_check` (cohérence sur 9 champs), `import_elements` (complétude des 12 éléments) et `import_export` (export CSV vers le répertoire local). Les paramètres complets, règles de normalisation et la liste des 12 éléments figurent dans [docs/configuration.md](docs/configuration.md).
- **Interface** : aucun slot client ni commande dédiée ; les résultats s'affichent directement dans la carte d'outil de l'hôte DSH.

## Configuration

Ce plugin ne définit aucune clé de configuration globale ; tout se pilote via les paramètres d'outil (`path`, `strict`, `filename`). En test, la variable d'environnement `DSH_IMPORT_CUSTOMS_CHECK_HOME` permet de rediriger le répertoire d'export local. Voir [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## Sécurité, permissions et limites connues

- **Permissions d'exécution** : plugin 100 % hors ligne (`network: false`) ; lecture seule du JSON utilisateur (≤ 5 Mo), écriture limitée à `import_export` sous `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Limites fonctionnelles** : pas d'OCR PDF/image/Excel, pas de rapprochement ligne à ligne SKU/prix unitaire, pas de correspondance sémantique `CN` ↔ `China`, et aucune valeur de décision tarifaire, de règle d'origine ou d'avis de conformité douanière.
- **Statut obsolète** : déprécié depuis le 2026-12-06 et masqué par défaut, maintenu uniquement pour compatibilité ascendante.

## Compatibilité

- **Hôte et environnement** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **Journal des modifications** : voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et usage avancé

- **Migration vers le successeur** : pour tout nouveau besoin ou suivi continu, migrez vers `dsh-customs-doc-check` ([MIGRATION.md](MIGRATION.md)).
- **Mode porte CI** : passez `strict: true` à `import_check` dans vos scripts automatisés afin d'interrompre le pipeline sur `E_IMPORT_FIELD_MISMATCH` dès la première divergence.

## FAQ

**Que se passe-t-il s'il manque l'un des quatre documents ?**
`import_check` et `import_elements` lèvent tous deux `E_IMPORT_DOC_MISSING` en précisant le document manquant, sans tenter d'inférer ses valeurs depuis les trois autres.

**Pourquoi l'absence de `port_of_loading` sur la déclaration ne fait-elle pas passer `pass` à `false` dans `import_check` ?**
Le contrôle des 12 éléments est géré séparément par `import_elements` (`complete: false` et `missing`), de façon découplée du recoupement des 9 champs.

**Les codes SH `8471.30.00` et `84713000` déclenchent-ils un faux écart ?**
Non. Points, espaces et tirets sont supprimés avant comparaison. En revanche, une différence de granularité (6, 8 ou 10 chiffres) est bien signalée comme `mismatch`.

## Écosystème et interopérabilité

Ce plugin fait partie de la famille DeepSeek Harness maintenue par PerryLink (remplacé par `dsh-customs-doc-check`). Voir l'inventaire complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute successivement le lint (`lint`), la vérification de types, les tests unitaires, la synchronisation des README et la porte de publication (`gate`). Licence [Apache-2.0](LICENSE).
