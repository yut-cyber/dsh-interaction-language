<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — 상호작용 언어" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4 두 버전 지원">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="버전 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="라이선스 MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH 플러그인">
</p>

# 상호작용 언어 (dsh-interaction-language)

**DSH Agent의 도구 진행 과정과 보고를 선택한 언어로** —— 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / 사용자 언어 따르기(기본값은 간체 중국어). DSH 사용자는 전 세계에 퍼져 있어 상호작용 언어가 중국어에만 머물지 않습니다. zh는 출발점이지 상한이 아닙니다. 먼저 분명히 해 두면, 단계별 보고와 최종 답변은 원래도 사용자 언어를 따릅니다(한국어로 물으면 대개 한국어로 답합니다). 이는 플러그인의 공이 아닙니다. 플러그인이 더해 주는 것은 모델이 기본 상태에서는 안정적으로 해내지 못하는 세 가지입니다. 도구 호출 설명을 선택한 언어로 통일하고, 오류가 발생하면 선택한 언어로 해석(원인/영향/다음 단계)을 제공하며, 여러 단계 작업의 전달 시 보고 형식을 규범화(상태/변경된 파일/검증 결과/남은 사항)합니다. 명령어, 코드, 출력은 원문 그대로 유지됩니다.

Agent의 runtime-context에 상호작용 언어와 보고 규범 지침을 추가합니다. 도구 호출 설명(PTC의 `run_code.description` 포함), 오류 해석, 전달 보고를 다루고, 단계별 진행 상황과 최종 답변의 언어와 형식도 함께 고정합니다(긴 작업에서의 이탈 방지). 플러그인은 사용자 내용을 읽지 않고, 네트워크에 연결하지 않으며, 파일을 쓰지 않고, preset, persona, 도구 schema도 수정하지 않습니다. 추가 모델 요청도 발생시키지 않습니다.

## 효과 비교

| 상황 | 비활성화(모델 기본 동작) | 활성화 후 |
| --- | --- | --- |
| 도구 호출 설명 | `Run node --version to check the version`(종종 영어) | `node --version을 실행해 Node 버전 확인` |
| 오류 발생 시 | 영어 오류 원문만 붙여넣을 수 있음 | 핵심 원문 유지 + 선택한 언어로 해석: 원인 / 영향 / 다음 단계 |
| 여러 단계 전달 | 보고가 제각각이라 검증 여부를 알기 어려움 | 먼저 상태를 제시하고, 필요에 따라 변경된 파일, 검증 결과, 남은 사항을 나열 |
| 단계별 진행 / 최종 답변 | 원래도 사용자 언어를 따라 대개 한국어 | 역시 한국어이지만 언어와 형식이 고정되어 긴 작업에서도 이탈이 적음 |

> 위 표는 예시 효과입니다. 이는 프롬프트 기반의 연성 제약(soft constraint)으로, 실제 동작은 모델에 따라 달라집니다(「제한 사항」 참조). 아래 스크린샷은 같은 작업을 플러그인 설치 전/후로 비교한 실제 화면입니다(중국어 설정 예시).

### 도구 설명

| 플러그인 설치 전 | 플러그인 설치 후 |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="플러그인 설치 전: 도구 설명이 영어"> | <img src="assets/after-1-tool.png" width="420" alt="플러그인 설치 후: 도구 설명이 중국어"> |

### 오류 해석

| 플러그인 설치 전 | 플러그인 설치 후 |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="플러그인 설치 전: 오류 해석"> | <img src="assets/after-2-error.png" width="420" alt="플러그인 설치 후: 중국어 오류 해석"> |

### 전달 보고

| 플러그인 설치 전 | 플러그인 설치 후 |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="플러그인 설치 전: 전달 보고"> | <img src="assets/after-3-report.png" width="420" alt="플러그인 설치 후: 전달 보고"> |

## 호환 버전

- **선언된 호환 범위**: DSH `>=0.3.0-rc.3 <0.5.0`(`package.json`의 `engines.dsh`), 0.3.0-rc.3과 0.4.0-rc.1을 포함합니다.
- 0.4의 관련 변경 사항(Cordis 서비스 키가 콜론 표기로 변경, 엄격한 schema 검증)에 대해서는 방어적으로 적응해 두었습니다. 다만 0.4 데스크톱 환경에서 실제로 사용할 때는 먼저 테스트 profile에서 설정 페이지와 `/language` 카드를 검증하는 것을 권장합니다.

## 설치 및 제거

GitHub에서 설치(권장):

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

제거:

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

로컬 개발 시에는 로컬 소스 디렉터리를 링크해 설치할 수도 있습니다(경로는 자신의 클론 위치로 바꾸세요. 링크 설치 상태에서는 소스 디렉터리를 유지해야 하며, 이동한 경우 다시 설치해야 합니다):

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

명령어는 DSH가 `web` profile의 플러그인 등록 정보를 업데이트하며, 로컬에 이미 있는 pnpm을 사용합니다.

## 설정

기본적으로 활성화되어 있고, 언어는 간체 중국어, 이탈 방지 간격은 20단계로, 아무 설정도 바꾸지 않고 바로 사용할 수 있습니다. 설정은 세 가지뿐입니다. 전체 스위치, 전역 언어, 이탈 방지 알림 간격입니다. 도구 설명, 진행 보고, 최종 답변은 모두 전역 언어를 따르며, 채널별로 따로 설정하지 않습니다(구버전 `channels` 설정은 무시됩니다).

언어를 바꾸려면 다음 네 가지 방법 중 하나를 선택하세요.

- **`/language` 메뉴**: 채팅에서 `/language`를 입력하면 메뉴가 나타나 선택할 수 있습니다(현재 값에는 ✓(현재) 표시가 붙습니다. 전역 언어, 상호작용 언어 켜기/끄기, 이탈 방지 0/10/20/50단계, 기본값 복원 — 기본값 복원에는 2차 확인이 있습니다)
- **`/language` 명령어**: `/language zh-TW`로 전역 언어 변경, `/language reminder=10`으로 이탈 방지 간격 변경, `/language on|off`로 켜기/끄기, `/language reset`으로 기본값 복원(재확인이 필요하며, 명령어 이름은 소문자 영어만 지원합니다). 구 이름 `/zh`는 호환 별칭으로 유지되며, 호출하면 `/language`로 이전되었다는 안내가 표시됩니다
- **플러그인 페이지**: DSH의 「플러그인」 페이지를 열고 → 이 플러그인 행 → 「설정」에서 변경하면 즉시 적용됩니다
- **yaml 설정**: profile에서 해당 행의 `config`를 수정합니다(동등한 표기):

```yaml
config:
  enabled: true
  # 전역 언어: zh-CN(간체 중국어, 기본값) / zh-TW(번체 중국어) / en(English)
  # / ja(日本語) / ko(한국어) / es(Español) / fr(Français) / de(Deutsch)
  # / pt(Português) / ru(Русский)
  # / auto(사용자의 가장 최근 메시지 주요 언어를 따르고, 판단할 수 없으면 간체 중국어 사용).
  language: zh-CN
  # 이탈 방지 알림 간격(단계): N단계마다 언어 알림을 다시 보내며, 0이면 끕니다.
  reminderEverySteps: 20
```

- 현재 세션에서 사용자가 명시적으로 지정한 언어가 설정보다 우선하며, 이후 변경하면 가장 최근 지정을 따릅니다.
- 진행 보고에는 고정 형식이 있습니다. 여러 단계이거나 긴 작업에서는 필요에 따라 「단계 / 완료됨 / 현재 / 다음 단계 / 차단 요소」 다섯 항목을 포함합니다(완료됨에는 확인된 사실만 적고, 차단 요소가 없으면 생략합니다). 짧은 작업은 한 문장으로 설명하며 템플릿을 억지로 채우지 않습니다. 템플릿 필드 이름은 전역 언어를 따르므로 따로 설정할 필요가 없습니다.
- 설정을 잘못 입력하면(알 수 없는 설정 항목, 선택 범위를 벗어난 언어 값) 선택 가능한 값을 명시하며 바로 오류를 냅니다. 조용히 무효화되지 않습니다. 단, 구버전 `channels` 설정은 예외로, 호환성을 위해 무시됩니다.

## 주입 끄기

「플러그인」의 「설치된 플러그인」에서 「상호작용 언어」를 찾아 활성화 스위치를 끄세요. 또는 플러그인 자체의 `cordis.patch.yml`에서 `config.enabled`를 `false`로 바꾸고 플러그인을 다시 불러오거나 Web 서비스를 재시작해도 됩니다. 이 경우 플러그인은 여전히 활성화된 것으로 표시되지만 지침을 주입하지 않습니다. `true`로 되돌리면 주입을 다시 켤 수 있습니다. 어떤 preset도 수정할 필요가 없습니다.

## 자체 테스트

1. 설치 후 「플러그인」에서 활성화되었는지 확인합니다. DSH가 재시작을 안내하거나 명령줄 설치가 핫 로드되지 않았다면, 기존 Web 서비스를 재시작하고 페이지를 새로고침하세요. 새 세션을 만들 때는 Agent preset에서 「표준 모드」를 선택합니다.
2. 답변 언어를 지정하지 않는 다음 작업을 보냅니다.

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. 도구 카드에서 `description`에서 온 텍스트, 진행 보고, 최종 답변이 설정한 언어(기본값은 간체 중국어)인지 확인합니다. 명령어와 출력은 원문 그대로여야 합니다. 별도로 「PTC 모드」 세션을 열어 다시 실행하되, 각 명령어를 `run_code` 한 번씩으로 요구하고 바깥쪽 호출 행의 설명을 확인합니다. 「PTC 모드」가 보이지 않으면 「일반 설정」에서 「코드 작업 뷰 표시」를 켜세요.
4. 주입을 끈 뒤 새 세션에서 다시 테스트합니다. 모델이 원래도 해당 언어를 사용할 수 있으므로, 출력 언어만으로는 스위치가 동작하는지 증명할 수 없습니다.

## 제한 사항

이는 프롬프트 기반의 연성 제약으로, `description` 필드가 없는 도구는 바꾸지 않으며 DSH의 고정 제목도 번역하지 않습니다. 선택적 runtime-context를 비활성화한 범위(예: 내장 「채팅 모드」)는 이 지침을 받지 않습니다. 긴 작업에서는 모델이 여전히 이탈할 수 있습니다. 현재 작업에서 요구 사항을 다시 강조하거나, 향후 매 턴 첫 단계의 `agent/pre-step` 알림으로 바꾸는 방안을 별도로 평가할 수 있습니다. 제거 후에는 더 이상 주입하지 않지만, 과거 세션 기록을 다시 쓰지는 않습니다.

## License

[MIT](LICENSE)
