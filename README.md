# kosnoa's Personal Blog

[kosnoa.com](https://kosnoa.com/)에 개발기, 알고리즘·C++ 풀이와 공연 경험을 기록하는 Jekyll 블로그입니다.

## 로컬 실행

이 저장소 디렉터리에서 Ruby와 Bundler를 사용합니다. 의존성 버전은 `Gemfile.lock`을 기준으로 하며, 단순 미리보기를 위해 `bundle update`를 실행하지 않습니다.

```sh
bundle check
# 의존성이 없을 때만 실행
bundle install
bundle exec jekyll serve
```

터미널에 표시된 로컬 주소에서 결과를 확인합니다. 빌드만 하려면 `bundle exec jekyll build`를 사용합니다. 두 명령은 사이트를 원격으로 배포하지 않습니다.

## 파일 관리

- `_posts/`: 게시 글 원본. [작성 안내](posting.md)를 참고합니다.
- `post_image/`: 글에서 참조하는 사진.
- `_layouts/`, `_includes/`, `_sass/`, `assets/`: 테마와 화면 구성.
- `_config.yml`, `Gemfile`, `Gemfile.lock`: 사이트 설정과 의존성.
- `_site/`: 생성 결과물. 원본 대신 직접 수정하지 않습니다.
- `archive_post/`: 로컬 보관 글. Git 추적과 Jekyll 빌드에서 제외하며, 파일은 로컬에 보존합니다.
- `.gjc/`: 로컬 작업 기록. Git 추적과 Jekyll 빌드에서 제외합니다.
- `graphify-out/`: 로컬 분석 결과. Git 추적과 Jekyll 빌드에서 제외합니다.

제외 규칙은 과거 커밋이나 이미 배포된 사본을 삭제하지 않습니다. 보관 글을 다시 공개하거나 Git에 강제로 추가하지 않습니다.

기존 글의 날짜·카테고리는 URL에 영향을 주므로 일괄 변경하지 않습니다. 시간대·테마·의존성 변경과 commit/push/배포는 글 작성이나 로컬 확인과 별도로 다룹니다.

## 발행 전 확인

저장소 루트에서 아래 명령을 실행합니다. 임시 폴더에서 빌드하므로 기존 `_site/`와 작성 중인 글을 건드리지 않습니다.

```sh
python3 -B -m unittest discover -s .github/tests
bundle exec ruby .github/tests/test_blog.rb
```

사이트 테스트는 추적 중인 글에 공개·목록 숨김·발행 제외·사이트맵 제외 표본을 더합니다. 페이지 이동, 기존 주소, 한국 시간, BOJ 풀이, 검색, 피드, 사이트맵, 공유 정보와 제목 구조를 검사합니다. 일반 `jekyll build`는 아직 Git에 추가하지 않은 로컬 글도 읽습니다.

Chrome과 Node.js의 `playwright` 모듈이 있는 환경에서는 로컬 서버를 켠 뒤 `node .github/tests/blog_ui.cjs http://127.0.0.1:4000`으로 메뉴, 검색 오류 복구, 복사, 이력서 확대, 목차와 키보드 동작도 점검합니다. 이 검사는 외부 요청을 차단하고 가상 클립보드만 사용합니다.

- `baseurl: ''`은 커스텀 도메인의 루트를 뜻합니다. `/`로 바꾸면 GitHub 메타데이터에 따라 주소 앞에 다른 경로가 붙을 수 있습니다.
- 피드는 [RSS](/feed.xml) 한 곳에서 생성합니다. 예전 `/rss/`는 브라우저에서 새 피드로 이동합니다. HTML 이동을 따르지 않는 구독 리더에는 `https://kosnoa.com/feed.xml`을 등록합니다.
- 방문 분석은 운영 빌드를 `https://kosnoa.com`에서 열 때만 시작합니다. 과거 기록을 비교할 때도 ‘호스트 이름’이 `kosnoa.com`과 정확히 일치하는 조회만 집계합니다. 이전 도메인 `kosnoa.github.io`는 별도로 봅니다.

## 이력서 수정일

이력서 미리보기는 저장소에 포함한 PDF.js로 문서 전체 폭을 표시합니다. ‘크게 읽기’는 250%로 확대하고 ‘화면 맞춤’은 100%로 돌아갑니다. 50%p씩 최대 400%까지 확대할 수 있습니다. 확대 상태에서 문서 안을 스크롤하고 텍스트를 선택하거나 링크를 열 수 있습니다. 라이브러리 버전과 교체 방법은 [PDF.js 안내](assets/lib/pdfjs/README.md)를 참고합니다.

PDF를 교체할 때 각 `resume/*/index.md`의 한국어 요약과 대표 링크도 확인합니다. 미리보기와 다운로드는 같은 원본을 사용합니다.

개발자용이나 교육용 이력서 PDF를 기존 위치에 같은 이름으로 올리면 해당 페이지에 PDF를 커밋한 날이 한국 시간 기준으로 표시됩니다. 두 이력서의 수정일은 각각 관리하며 PDF 내용이 그대로면 날짜도 유지됩니다.

GitHub 웹에서 교체한 PDF가 `master`에 반영되면 [GitHub Actions](.github/workflows/resume-dates.yml)가 수정일을 확인합니다. 날짜가 다를 때만 봇이 해당 `index.md`의 `updated`를 수정해 커밋하고 GitHub Pages에 다시 빌드를 요청합니다. 웹에서 작업한 뒤에는 로컬에서 `git pull --ff-only`로 변경 사항을 가져올 수 있습니다.

로컬에서 PDF와 수정일을 한 커밋에 담으려면 Python 3이 설치된 환경에서 저장소를 복제한 뒤 아래 명령을 한 번 실행합니다. 기존 Git 훅을 쓰고 있다면 먼저 설정을 확인합니다.

```sh
git config --local core.hooksPath .githooks
```

## 테마 출처

[NexT](https://github.com/simpleyyt/jekyll-theme-next) 기반이며, 기존 JusticeHui 포크 안내는 아래 주석에 남겨 두었습니다. 현재 운영 절차는 위 안내와 `posting.md`를 따릅니다.

<!-- # JusticeHui가 PS하는 블로그

### 알고리즘 튜토리얼 프로젝트
[github projects](https://github.com/justiceHui/justiceHui.github.io/projects)에서 작성할 예정 혹은 너무 예전에 작성하여 수정이 필요한 게시물들을 관리하고 있습니다.<br>
원하시는 내용이나 수정해야 할 것이 있으면 issue로 넣어주시면 감사하겠습니다.

### 오류 제보
[github issues](https://github.com/justiceHui/justiceHui.github.io/issues)로 주시거나, 게시물에 댓글로 달아주시면 확인 후 수정하겠습니다.

### Pull requests
사이트 이용 중 불편하신 점을 직접 수정하고 싶으면 pull requests를 넣어주세요. 확인 후 반영하겠습니다.

### 브라우저 지원 여부
![Browser support](http://iissnan.com/nexus/next/browser-support.png)

### Repository Fork
이 블로그를 포크 후 수정해서 사용하실 생각이라면 아래 내용을 확인해주세요.

1. 이 폴더들을 **제외한** 나머지 폴더는 **필요없는 폴더입니다**.
  * `_data`, `_includes`, `_layouts`, `_posts`, `_posts`, `_sass`
  * `about`, `archives`, `assets`, `categories`, `category`, `navigator`, `tag`, `tags`
2. 아래 폴더/파일을 **삭제해주세요**.
  * `_data/teacher.yml`
  * `about/award/` 폴더 전체
  * `about/secpro/` 폴더 전체
  * `teach/` 폴더 전체
3. 이 내용들을 **수정해야 합니다**.
  * `_includes/judge_profile.html` 10번째 줄
  * `_includes/_layout.html`의 google analytics 관련 부분
  * `_includes/index.html`의 github chart 관련 부분
  * `about/index.md`, `navigator/index.html` 전체
  * `_config.yml`의 Disqus 관련 부분
  * `_includes/advertise.html` 전체
  * (사이드바에 광고를 넣지 않는다면) `_includes/_macro/sidebar.html` 하단 `{% include advertise.html %}` 부분 삭제
4.  포스팅 작성 방법은 [여기](https://github.com/justiceHui/justiceHui.github.io/blob/master/posting.md)를 참고해주세요. 

bundle exec jekyll serve 로컬로 실행

-->
