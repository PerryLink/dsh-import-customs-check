# dsh-import-customs-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · अप्रचलित संगतता पैकेज (स्थानीय ऑफ़लाइन)
<!-- /automd:compat -->

> **अप्रचलित (2026-12-06)**: केवल बैकवर्ड संगतता के लिए रखा गया है; नए उपयोगकर्ताओं को [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) पर स्विच करना चाहिए। डिफ़ॉल्ट प्लगइन सूचियों से छिपा हुआ।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,862** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-import-customs-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-import-customs-check` एकल-शिपमेंट आयात दस्तावेज़ क्रॉस-चेकिंग के लिए एक स्थानीय, ऑफ़लाइन DeepSeek Harness (DSH) संगतता प्लगइन है। चार दस्तावेज़ों (वाणिज्यिक चालान, पैकिंग सूची, बिल ऑफ़ लेडिंग और कस्टम्स घोषणा) का JSON बंडल दिए जाने पर, यह संगति के लिए 9 हेडर फ़ील्ड की तुलना करता है, पूर्णता के लिए 12 कस्टम्स घोषणा हेडर तत्वों की जांच करता है, और वैकल्पिक रूप से SHA-256 डाइजेस्ट के साथ फ़ील्ड-दर-फ़ील्ड तालिका को CSV में निर्यात करता है।

![dsh-import-customs-check tool card screenshot](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## त्वरित प्रारंभ

1. प्लगइन इंस्टॉल करें (नए प्रोजेक्ट को इसके बजाय `dsh-customs-doc-check` का उपयोग करना चाहिए):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. इसे अपने प्रोफ़ाइल पैच में सक्षम करें (कोई Config कुंजी आवश्यक नहीं):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. पंजीकरण सत्यापित करें और शामिल सिंथेटिक नमूना चलाएं:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

`dsh plugin --profile <name> remove dsh-import-customs-check` के माध्यम से अनइंस्टॉल करें।

## मुख्य क्षमताएं

- **चार-दस्तावेज़ 9-फ़ील्ड क्रॉस-चेक (`import_check`)**: प्रत्येक फ़ील्ड को `consistent`, `mismatch`, `single_source`, या `not_provided` के रूप में वर्गीकृत करता है (`pass = mismatch === 0`); `strict: true` किसी भी बेमेल पर `E_IMPORT_FIELD_MISMATCH` थ्रो करता है।
- **12 घोषणा हेडर तत्व (`import_elements`)**: कस्टम्स घोषणा पूर्णता का स्वतंत्र रूप से ऑडिट करता है और `{ complete, total, present, missing }` लौटाता है।
- **नियतात्मक सामान्यीकरण और CSV निर्यात (`import_export`)**: अंग्रेज़ी/चीनी फ़ील्ड उपनाम, `0.001 kg` वजन और `0.01` हाफ़-अप राशि राउंडिंग, प्रतीक-रहित HS तुलना, और `sha256` के साथ `$DSH_HOME/dsh-import-customs-check/exports/` में CSV निर्यात का समर्थन करता है।

## यह कैसे काम करता है

एकल-शिपमेंट JSON बंडल (≤ 5 MB, सभी चार दस्तावेज़ मौजूद) दो स्वतंत्र चैनलों में प्रवाहित होता है: चैनल A 9 हेडर फ़ील्ड को सामान्यीकृत और तुलना करता है (वैकल्पिक CSV निर्यात के साथ), जबकि चैनल B इनपुट फ़ाइलों को बदले बिना स्थानीय रूप से 12 घोषणा तत्वों का ऑडिट करता है।

![dsh-import-customs-check dual-channel flow](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `import_check` (9-फ़ील्ड संगति), `import_elements` (12 हेडर तत्व), और `import_export` (स्थानीय CSV निर्यात)। पूर्ण पैरामीटर तालिकाएं और सामान्यीकरण नियम [docs/configuration.md](docs/configuration.md) में हैं।
- **UI**: बिना किसी अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड के सीधे DSH होस्ट टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

यह प्लगइन कोई प्लगइन-स्तरीय Config कुंजी परिभाषित नहीं करता; सभी विकल्प टूल तर्कों (`path`, `strict`, `filename`) के माध्यम से पास किए जाते हैं। परीक्षण के लिए, `DSH_IMPORT_CUSTOMS_CHECK_HOME` के साथ निर्यात निर्देशिका को ओवरराइड करें। [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **अनुमतियां**: विशुद्ध रूप से स्थानीय ऑफ़लाइन प्लगइन (`network: false`); केवल निर्दिष्ट JSON फ़ाइल (≤ 5 MB) पढ़ता है और CSV निर्यात को सख्ती से `$DSH_HOME/dsh-import-customs-check/exports/` के अंतर्गत लिखता है।
- **दायरा सीमाएं**: कोई PDF/छवि/Excel OCR नहीं करता, कोई लाइन-आइटम SKU/इकाई-मूल्य जांच नहीं, कोई शब्दार्थ देश-नाम मैपिंग (`CN` ↔ `China`) नहीं, और कोई कानूनी कस्टम्स/वर्गीकरण निर्धारण नहीं करता।
- **अप्रचलन**: 2026-12-06 से अप्रचलित और डिफ़ॉल्ट सूचियों से छिपा हुआ।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल), Node.js `^24.22.3 || >=26.13.1`, और `pnpm@11.28.5`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **माइग्रेशन**: सक्रिय वर्कफ़्लो को [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) पर स्विच करें।
- **CI गेट मोड**: `E_IMPORT_FIELD_MISMATCH` के साथ स्वचालित पाइपलाइन को तुरंत विफल करने के लिए `import_check` को `strict: true` पास करें।

## सामान्य प्रश्न

**यदि चार दस्तावेज़ों में से एक गायब हो तो क्या होता है?**
`import_check` और `import_elements` दोनों अन्य तीन से अनुमान लगाने के बजाय अनुपस्थित दस्तावेज़ का नाम बताते हुए `E_IMPORT_DOC_MISSING` थ्रो करते हैं।

**`port_of_loading` के गायब होने से `import_check` `pass: false` क्यों नहीं लौटाता?**
12 घोषणा तत्वों की जांच `import_elements` (`complete: false`) द्वारा स्वतंत्र रूप से की जाती है, जो 9-फ़ील्ड क्रॉस-दस्तावेज़ संगति परिणाम से अलग है।

**क्या `8471.30.00` बनाम `84713000` झूठा HS बेमेल ट्रिगर करेगा?**
नहीं। तुलना से पहले बिंदु, रिक्त स्थान और हाइफ़न हटा दिए जाते हैं; विभिन्न ग्रैन्युलैरिटी (6 बनाम 8 बनाम 10 अंक) को `mismatch` के रूप में रिपोर्ट किया जाता है।

## इकोसिस्टम और अंतरसंचालनीयता

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा (`dsh-customs-doc-check` द्वारा प्रतिस्थापित)। [docs/family.md](docs/family.md) में सभी 99 प्लगइन ब्राउज़ करें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` लिंटिंग, टाइप-चेकिंग, यूनिट टेस्ट और रिलीज़ गेट (`gate`) चलाता है। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
