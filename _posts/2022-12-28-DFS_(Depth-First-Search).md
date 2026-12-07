---
title: "DFS - Depth-First Search"
date: "2022-12-28 16:13:34"
categories:
- Algorithm
- C++
tags:
- C++
- DFS
- Algorithm
- Graph
---

### DFS란?

DFS(Depth-First Search, 깊이 우선 탐색)는 그래프나 트리에서 한 경로를 가능한 깊이까지 탐색한 뒤, 이전 갈림길로 돌아와 아직 방문하지 않은 정점을 탐색하는 알고리즘이다. 미로에서 한 방향으로 끝까지 이동하다가 더 갈 수 없으면 돌아와 다른 길을 찾는 과정과 비슷하다.

### 동작 방식

정점을 방문하면 방문 표시를 하고, 연결된 정점 중 아직 방문하지 않은 곳으로 이동한다. 더 이상 이동할 곳이 없으면 이전 정점으로 돌아온다. 아래 코드에서는 이 과정을 재귀 호출로 구현했다.

인접 리스트로 표현한 그래프에서 DFS의 시간복잡도는 **O(V + E)**다. V는 정점 수, E는 간선 수다. 아래처럼 n × n 격자에서 각 칸의 네 방향을 확인하는 경우에는 **O(n²)**이다.

### 코드

아래 코드는 1인 칸을 상하좌우로 탐색한다. n과 n × n개의 값을 입력받아, 아직 방문하지 않은 1인 칸에서 DFS를 시작한다. 탐색 자체를 보여 주는 예제이므로 별도의 출력은 없다. 배열 범위 내의 양의 n을 입력한다고 가정한다.

```cpp
#include <iostream>
using namespace std;

int arr[1000][1000];
bool visited[1000][1000];
int dx[] = {-1, 0, 1, 0};
int dy[] = {0, -1, 0, 1};
int n;

void dfs(int y, int x)
{
    visited[y][x] = true;

    for (int i=0; i<4; i++)
    {
        int nx = x + dx[i];
        int ny = y + dy[i];

        if (nx < 0 || nx >= n || ny < 0 || ny >= n)
        {
            continue;
        }

        if(arr[ny][nx] == 1 && !visited[ny][nx])
        {
            dfs(ny, nx);
        }

    }
}

int main()
{
    cin >> n;

    for(int i=0; i<n; i++)
    {
        for (int j=0; j<n; j++)
        {
            cin >> arr[i][j];
        }
    }

    for (int i=0; i<n; i++)
    {
        for (int j=0; j<n; j++)
        {
            if (arr[i][j] == 1 && !visited[i][j])
            {
                dfs(i, j);
            }
        }
    }

    return 0;
}
```

재귀 호출마다 같은 n을 사용해야 하므로 main 안에 별도의 지역 변수 n을 선언하지 않는다. 격자가 크면 재귀 호출이 깊어질 수 있어, 실제 문제에서는 입력 크기와 실행 환경의 스택 제한도 확인해야 한다.
