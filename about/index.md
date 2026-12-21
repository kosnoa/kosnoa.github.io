---
layout: page
type: about
language: ko
title: 안녕하세요, 고승우입니다.
excerpt: 이음학교에서 미적분과 물리를 가르치고 있어요. 일본 음악을 좋아해서 공연도 보러 다녀요. 요즘은 DARE?랑 Encore를 만들고 있어요.
---

<div class="contents-index about-index">
  <div class="about-intro">
    <img src="{{ site.avatar | escape }}" width="84" height="84" alt="고승우의 깃허브 프로필 그림"
         onerror="(this.closest('.fancybox') || this).remove()">
    <div>
      <p>캐나다 워털루 대학교에서 수학을 공부했고, 지금은 이음학교에서 고등학생들에게 미적분과 물리를 가르치고 있어요.</p>
      <p>일본 음악을 좋아해서 공연도 보러 다녀요.</p>
    </div>
  </div>

  <nav class="topics" aria-label="이력서와 깃허브">
    <a href="{{ site.menu.resume | relative_url }}"><i class="fa fa-code" aria-hidden="true"></i>개발자 이력서</a>
    <a href="{{ '/resume/education/' | relative_url }}"><i class="fa fa-graduation-cap" aria-hidden="true"></i>교육 이력서</a>
    <a href="https://github.com/kosnoa" aria-label="깃허브 프로필"><i class="fa fa-github" aria-hidden="true"></i>깃허브</a>
  </nav>

<section class="shelf" aria-labelledby="projects" markdown="1">

### 요즘 만드는 것들 {#projects}

[DARE?](https://dare-jpop.vercel.app/)는 한국에서 공연한 일본 아티스트를 다섯 번 안에 맞히는 게임이에요. 만들면서 [후보를 어디까지 줄일지]({% post_url 2026-12-19-dare-jpop %}) 꽤 고민했어요. 힌트를 보고 직접 한 팀씩 지워 가는 재미는 남겨 두고 싶었거든요.

다녀온 공연을 지도에 모아 보고 싶어서 [Encore](https://encore.kosnoa.workers.dev/)도 만들었어요. 같은 공연장에 몇 번이나 갔는지 궁금하더라고요. [페스티벌 기록]({% post_url 2026-12-19-encore %})을 펼치면 날짜별로 누구를 봤는지, 그날 메모에 뭐라고 적어 뒀는지도 다시 볼 수 있어요.

</section>

<section class="shelf" aria-labelledby="teaching" markdown="1">

### 컴퓨터 수업 {#teaching}

지금 학교에 오기 전에는 컴퓨터를 가르쳤어요. 초등학생들과는 스크래치로 블록을 맞추고, 중고등학생들과는 파이썬으로 코드를 짰고요.

</section>

<section class="shelf" aria-labelledby="baekjoon" markdown="1">

### 백준 풀이 {#baekjoon}

제가 백준 문제를 풀 때는 주로 C++을 써요. 정수론 문제도 꽤 좋아하는데, [예전 글]({{ site.menu.archives | relative_url }})을 쭉 보니 온통 DFS랑 BFS 얘기네요. 블로그에 안 올린 풀이도 [깃허브](https://github.com/kosnoa/Baekjoon){:aria-label="깃허브 백준 풀이 저장소"}에 모아 뒀어요.

</section>

  <nav class="browse" aria-label="작업과 글 둘러보기">
    <a href="{{ '/' | relative_url }}#projects">프로젝트 보기</a>
    <a href="{{ '/blog/' | relative_url }}">최신 글</a>
    <a href="{{ site.menu.categories | relative_url }}">주제별 글</a>
  </nav>
</div>
