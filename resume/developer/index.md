---
layout: page
title: "Developer Résumé · 개발자용 이력서"
---

<p class="resume-navigation"><a href="{{ '/resume/' | relative_url }}">이력서 선택 / All résumés</a> · <a href="{{ '/resume/education/' | relative_url }}">다른 이력서 / Other résumé</a></p>

{% include profile-controls.html print=true %}

<div class="resume-content" data-profile-language="ko" lang="ko" markdown="1">

## 고승우 · Seungwoo Ko

**웹 개발 · 교육 도구 · 개인 프로젝트**<br>
[GitHub](https://github.com/kosnoa) · [블로그]({{ '/' | relative_url }})

교육 현장과 개인 관심사에서 필요한 서비스를 찾아 직접 구현합니다. 화면뿐 아니라 서버의 판정 로직, 데이터 저장, 인증과 오류 처리까지 연결하며 웹 개발을 공부하고 있습니다.

## 주요 프로젝트

### Exam Check · 교사용 시험지 점검 웹앱

**JavaScript · Node.js · Python · Google OAuth · OpenAI API**

- 배점 합계, 그림 누락, 시험지·답안지 번호 차이와 중복을 검사하는 규칙 구현.
- HWPX·DOCX 내부 텍스트·수식·이미지를 추출하고 PDF를 포함한 AI 문항 검토 흐름 구성.
- Google 로그인, 관리자 이메일 허용 목록과 서버 세션으로 접근 제어.
- 원문 인용 대조와 판단 보류 상태를 구분하고, 가상 문서·인증 토큰을 이용한 자동 검증 구성.

### DARE? · 내한 일본 아티스트 추측 게임

**JavaScript · Node.js · SQLite · Neon Postgres · Vercel**

- 아티스트의 인원·성별·활동 시작 연도·내한 횟수·최근 내한을 단서로 사용하는 무제한 게임.
- 정답 선택과 추측 판정을 서버에서 처리하고, 게임 종료 전 정답 데이터 노출을 제한.
- 세션별 게임·추측·승패·제보를 저장하고 로컬 SQLite와 배포용 Postgres 저장 계층 구성.
- 연속 공연의 방문 집계 규칙, 출처와 미확정 정보의 구분, 검수된 데이터의 출시 목록 관리.

### Encore · 나의 공연 지도

- 관람한 공연을 장소별 핀과 목록으로 보여 주는 개인 웹앱.
- 같은 장소의 방문 횟수를 핀 크기에 반영해 공연 기록을 한눈에 살펴보도록 구성.
- 지도 보기와 목록 보기로 기록을 탐색하는 사용 흐름 설계.

### Python Code Tutor

- 컴퓨터과학 수업 경험과 연결한 개인 프로젝트.
- [GitHub 저장소](https://github.com/kosnoa/Python_Code_Tutor).

## 기술 및 작업 방식

- **웹:** HTML, CSS, JavaScript, Node.js.
- **데이터·인증:** SQLite, Postgres, Google OAuth와 서버 세션.
- **도구:** Python, Git/GitHub, LaTeX, AI를 활용한 개발과 코드 검토.
- **검증:** 기능 요구사항을 구체적인 입력·기대 결과로 정리하고 경계 사례와 오류 흐름 확인.

## 관련 경력

**EMCS (이음학교) · 수학·과학 교사** · 2026.08–현재<br>
수업·평가 자료를 만들고, 시험지 검토의 요구사항을 개발 프로젝트에 연결.

**Seed International School · 컴퓨터과학 교사** · 2026.02–2026.06<br>
Scratch·Python·컴퓨팅 사고를 한국어와 영어로 지도.

추가 교육 경력은 [교육용 이력서]({{ '/resume/education/' | relative_url }})에서 확인할 수 있습니다.

## 학력 및 활동

- **University of Waterloo · Mathematics:** 2022.09–2023.04 재학. 2027년 5월 복학 목표 (신청·승인 전).
- **알고리즘 문제 풀이:** [BOJ](https://www.acmicpc.net/user/kosnoa), [Codeforces](https://codeforces.com/profile/kosnoa), [AtCoder](https://atcoder.jp/users/kosnoa).
- **대한민국 육군:** 2023.09–2025.03 현역 복무, 만기 전역.

</div>

<div class="resume-content" data-profile-language="en" lang="en" markdown="1">

## Seungwoo Ko

**Web Development · Education Tools · Personal Projects**<br>
[GitHub](https://github.com/kosnoa) · [Blog]({{ '/' | relative_url }})

I build applications around needs I encounter in teaching and personal interests. My projects connect interfaces with server-side rules, persistence, authentication, and error handling as I develop my web engineering skills.

## Selected Projects

### Exam Check · Exam Review Web Application

**JavaScript · Node.js · Python · Google OAuth · OpenAI API**

- Implemented checks for point totals, missing figures, mismatched question numbers, and duplicates.
- Built text, equation, and image extraction for HWPX and DOCX, alongside AI-assisted review including PDF input.
- Added Google login, an administrator-managed email allowlist, and server-side sessions.
- Distinguished source verification from uncertain findings and added automated checks using synthetic documents and authentication tokens.

### DARE? · Japanese Artist Guessing Game

**JavaScript · Node.js · SQLite · Neon Postgres · Vercel**

- Built an unlimited guessing game using member count, gender, activity start year, Korea visit count, and latest visit as clues.
- Kept answer selection and guess evaluation on the server and restricted answer data until a round ends.
- Persisted session-based games, guesses, outcomes, and reports with local SQLite and a Postgres deployment layer.
- Defined visit-counting rules and maintained sources, uncertain records, and a reviewed release dataset.

### Encore · Concert Memory Map

- Built a personal web application that displays attended concerts as venue pins and a list.
- Sized pins by repeat visits to help users explore where their concert memories accumulate.
- Designed navigation between map and list views.

### Python Code Tutor

- Personal project connected to computer science teaching experience.
- [GitHub repository](https://github.com/kosnoa/Python_Code_Tutor).

## Skills & Working Approach

- **Web:** HTML, CSS, JavaScript, and Node.js.
- **Data & authentication:** SQLite, Postgres, Google OAuth, and server-side sessions.
- **Tools:** Python, Git/GitHub, LaTeX, and AI-assisted development and code review.
- **Validation:** Translate requirements into concrete inputs and expected results; check edge cases and error handling.

## Relevant Experience

**EMCS (이음학교) · Mathematics & Science Teacher** · Aug. 2026–Present<br>
Prepare teaching and assessment materials and translate exam review needs into a development project.

**Seed International School · Computer Science Teacher** · Feb.–Jun. 2026<br>
Taught Scratch, Python, and computational thinking in Korean and English.

See the [teaching résumé]({{ '/resume/education/' | relative_url }}) for additional experience.

## Education & Activities

- **University of Waterloo · Mathematics:** Attended Sep. 2022–Apr. 2023. Planning to return in May 2027; application and approval pending.
- **Problem solving:** [BOJ](https://www.acmicpc.net/user/kosnoa), [Codeforces](https://codeforces.com/profile/kosnoa), [AtCoder](https://atcoder.jp/users/kosnoa).
- **Republic of Korea Army:** Active duty, honorably discharged; Sep. 2023–Mar. 2025.

</div>

<p class="profile-updated">최종 업데이트 / Updated: 2026-12-06</p>

{% include profile-script.html %}
