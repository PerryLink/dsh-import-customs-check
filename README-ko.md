# dsh-import-customs-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 지원 중단된 호환 패키지 (완전 로컬 오프라인)
<!-- /automd:compat -->

> **DEPRECATED / 지원 중단(2026-12-06)**: 본 패키지는 하위 호환성 유지 목적으로만 보관됩니다. 신규 사용자는 `dsh-customs-doc-check`로 전환하세요(마이그레이션 가이드는 [MIGRATION.md](MIGRATION.md) 참고). 기본 플러그인 목록에서는 숨김 처리(`listedByDefault: false`)되어 있습니다.

## 소개

`dsh-import-customs-check`는 단건 수입 업무를 위한 DeepSeek Harness(DSH) 완전 로컬 통관 서류 대조 플러그인(호환 유지 상태)입니다. JSON으로 정리된 4종의 수입 서류(상업송장, 포장명세서, 선하증권, 수입신고서)를 읽어 9개 헤더 필드의 일치 여부를 교차 검증하고, 수입신고서 12개 헤더 요소의 누락 여부를 독립 점검하며, 필드별 비교 결과를 SHA-256 해시가 포함된 CSV 파일로 내보냅니다.

![dsh-import-customs-check 도구 카드](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## 빠른 시작

1. 플러그인을 설치합니다(신규 프로젝트는 `dsh-customs-doc-check` 사용 권장):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. profile patch에서 플러그인을 활성화합니다(별도 Config 키 불필요):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. 로드 상태를 확인하고 내장 합성 샘플로 검증합니다:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **설치 후 첫 질문 예시**: "상업송장, 포장명세서, 선하증권, 수입신고서 4종 서류의 9개 필드가 일치하는지 확인하고, 수입신고서 12개 요소 중 누락된 항목을 알려줘."

제거하려면 `dsh plugin --profile <name> remove dsh-import-customs-check`를 실행하세요.

## 핵심 기능

- **4종 서류 9개 필드 교차 검증(`import_check`)**: 필드별로 `consistent`, `mismatch`, `single_source`, `not_provided` 4가지 상태를 출력하며 `pass = mismatch === 0`으로 판정합니다. `strict: true` 전달 시 불일치가 발견되면 `E_IMPORT_FIELD_MISMATCH`를 발생시킵니다.
- **수입신고서 12개 요소 점검(`import_elements`)**: 수입신고서 헤더의 12개 필수 요소를 독립적으로 검사해 `{ complete, total, present, missing }`을 반환합니다.
- **결정론적 정규화 및 CSV 내보내기(`import_export`)**: 중·영문 필드 별칭, 중량 `0.001 kg` 및 금액 `0.01` half-up 반올림 비교, HS 코드 구분 기호 제거 비교를 지원하며 결과를 `$DSH_HOME/dsh-import-customs-check/exports/`에 `sha256`과 함께 CSV로 저장합니다.

## 동작 원리

입력된 서류 번들 JSON(5 MB 이하, 4종 서류 필수)은 두 개의 독립 채널로 분기됩니다. 채널 A는 9개 헤더 필드를 정규화·대조(선택적 CSV 내보내기)하고, 채널 B는 수입신고서 12개 헤더 요소를 점검합니다. 모든 처리는 로컬에서 수행되며 원본 파일을 수정하지 않습니다.

![dsh-import-customs-check 이중 채널 대조 흐름](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## 명령어, 도구 및 UI

- **도구**: `import_check`(9개 필드 일치 검증), `import_elements`(12개 요소 완전성 점검), `import_export`(CSV 내보내기). 전체 매개변수, 정규화 기준, 12개 요소 목록은 [docs/configuration.md](docs/configuration.md)를 참고하세요.
- **UI**: 별도의 클라이언트 slot이나 명령어를 등록하지 않으며, DSH 호스트 도구 카드에 결과를 직접 표시합니다.

## 구성

플러그인 수준의 Config 키는 없으며 모든 옵션은 도구 인자(`path`, `strict`, `filename`)로 제어합니다. 테스트 시 환경 변수 `DSH_IMPORT_CUSTOMS_CHECK_HOME`으로 로컬 내보내기 경로를 재정의할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## 보안 경계, 권한 및 알려진 제한 사항

- **실행 권한**: 완전 로컬 오프라인 플러그인(`network: false`)으로 사용자가 지정한 서류 JSON(5 MB 이하)만 읽기 전용으로 접근하며, `import_export`만 `$DSH_HOME/dsh-import-customs-check/exports/`에 파일을 기록합니다.
- **기능 경계**: PDF/스캔/Excel OCR, 품목 행 단위 SKU/단가 대조, `CN` ↔ `China` 의미 매핑은 지원하지 않으며, 관세 품목분류 결정이나 원산지·신고 적법성에 대한 법률적 판단을 제공하지 않습니다.
- **지원 중단 상태**: 2026-12-06에 지원 중단되어 기본 목록에서 숨겨졌으며 하위 호환성 유지 목적으로만 보관됩니다.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: 버전별 변경 사항은 [CHANGELOG.md](CHANGELOG.md)를 참고하세요.

## 확장 및 고급 사용법

- **차세대 플러그인으로 마이그레이션**: 신규 업무 및 지속적인 유지보수는 `dsh-customs-doc-check`로 이전하세요([MIGRATION.md](MIGRATION.md)).
- **CI 게이트 모드**: 자동화 스크립트에서 `import_check`에 `strict: true`를 전달하면 필드 불일치 발생 시 즉시 `E_IMPORT_FIELD_MISMATCH`로 파이프라인을 중단할 수 있습니다.

## FAQ

**4종 서류 중 하나가 누락되면 어떻게 되나요?**
`import_check`와 `import_elements` 모두 `E_IMPORT_DOC_MISSING` 오류를 발생시키고 누락된 서류를 명시합니다. 나머지 3종 서류로 누락 서류를 추측하지 않습니다.

**수입신고서에 `port_of_loading`이 없어도 `import_check`의 `pass`가 `false`가 되지 않는 이유는 무엇인가요?**
12개 요소 점검은 `import_elements`가 독립적으로 수행(`complete: false`와 `missing` 반환)하며, 9개 필드 교차 일치 검증과 분리되어 있기 때문입니다.

**HS 코드 `8471.30.00`과 `84713000`이 불일치로 보고되나요?**
아니요. 비교 전 점, 공백, 하이픈을 자동 제거합니다. 다만 6자리·8자리·10자리처럼 자릿수 입도가 다르면 `mismatch`로 정확히 보고됩니다.

## 생태계 및 상호 운용성

본 플러그인은 PerryLink가 유지보수하는 DeepSeek Harness 플러그인 제품군에 속합니다(후속 플러그인: `dsh-customs-doc-check`). 전체 플러그인 목록과 상태는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 코드 린트(`lint`), 타입 검사, 단위 테스트, README 동기화 검사, 릴리스 게이트(`gate`)를 순차 실행합니다. 본 프로젝트는 [Apache-2.0](LICENSE) 라이선스를 따릅니다.
