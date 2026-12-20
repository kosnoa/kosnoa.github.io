---
layout: page
type: about
language: ko
title: 안녕하세요, 고승우입니다.
excerpt: 이음학교에서 미적분과 물리를 가르치고 있어요. 백준에서 문제 푸는 걸 좋아하고, 일본 음악을 좋아해서 공연도 보러 다녀요.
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

<section class="shelf" aria-labelledby="teaching" markdown="1">

### 컴퓨터 수업 {#teaching}

지금 학교에 오기 전에는 컴퓨터를 가르쳤어요. 초등학생들과는 스크래치로 블록을 맞추고, 중고등학생들과는 파이썬으로 코드를 짰고요.

</section>

<section class="shelf" aria-labelledby="baekjoon" markdown="1">

### 백준 풀이 {#baekjoon}

제가 백준 문제를 풀 때는 주로 C++을 써요. 정수론 문제도 꽤 좋아하는데, [예전 글]({{ site.menu.archives | relative_url }})을 쭉 보니 온통 DFS랑 BFS 얘기네요. 블로그에 안 올린 풀이도 [깃허브](https://github.com/kosnoa/Baekjoon){:aria-label="깃허브 백준 풀이 저장소"}에 모아 뒀어요.

</section>

<section class="shelf" aria-labelledby="exam-check" markdown="1">

### 시험지를 검토하다가 {#exam-check}

[백준 19606번 풀이]({% post_url 2023-01-27-BOJ_19606 %})를 올리고 거의 4년 만에 다시 쓴 글은 [시험지 이야기]({% post_url 2026-12-06-exam-check-rules %})였어요.

학교에서 다른 선생님이 내신 영어 시험지를 검토할 일이 있었어요. 지문을 한참 읽다 보니 눈도 아프고 오타도 잘 안 보이더라고요. 오타만이라도 좀 찾아 주면 좋겠다 싶어서 [Exam Check]({% post_url 2026-12-07-exam-check-development-experience %})를 만들기 시작했어요.

제가 놓친 오타까지 찾아 주는 건 좋았는데, API를 이렇게 많이 쓰게 될 줄은 몰랐어요. 비용을 어떻게 줄일지는 아직 고민 중이에요.

</section>

  <nav class="browse" aria-label="작업과 글 둘러보기">
    <a href="{{ '/' | relative_url }}#projects">프로젝트 보기</a>
    <a href="{{ '/blog/' | relative_url }}">최신 글</a>
    <a href="{{ site.menu.categories | relative_url }}">주제별 글</a>
  </nav>
</div>
