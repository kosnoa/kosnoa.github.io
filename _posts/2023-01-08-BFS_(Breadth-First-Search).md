---
title: "BFS - Breadth-First Search"
date: "2023-01-08 20:41:34"
categories:
- Algorithm
- C++
tags:
- C++
- BFS
- Algorithm
- Graph
---

### BFS란?

BFS(Breadth-First Search, 너비 우선 탐색)는 시작 정점과 인접한 정점부터 차례로 탐색하는 알고리즘이다.

- 시작점에서 가까운 정점을 먼저 방문하고, 더 멀리 있는 정점으로 탐색 범위를 넓힌다.
- 한 경로를 깊이 따라가기보다 같은 거리의 정점을 먼저 살펴본다.
- 모든 간선의 이동 비용이 같을 때 두 정점 사이의 최단 거리를 구하거나, 도달할 수 있는 정점을 찾는 데 사용할 수 있다.

### BFS의 특징

- 일반적으로 재귀 호출 대신 큐와 반복문으로 구현한다.
- 사이클이 있는 그래프에서 같은 정점을 계속 탐색하지 않도록 방문 여부를 확인해야 한다.
- 정점을 큐에 넣을 때 방문 표시를 하면 같은 정점이 중복으로 들어가는 것을 막을 수 있다.
- 큐는 먼저 넣은 값을 먼저 꺼내는 FIFO(First In, First Out) 방식으로 동작한다.

### 동작 방식

시작점을 방문 처리하고 큐에 넣는다. 이후 큐가 빌 때까지 다음 과정을 반복한다.

1. 큐의 맨 앞에 있는 정점을 꺼낸다.
2. 그 정점과 연결된 이웃을 확인한다.
3. 아직 방문하지 않은 이웃을 큐에 넣고 방문 표시를 한다.

먼저 발견한 정점부터 처리하기 때문에 시작점에서 가까운 정점들을 먼저 탐색할 수 있다. 같은 거리의 정점 사이에서는 이웃을 확인하는 순서에 따라 방문 순서가 달라질 수 있다.

### 코드

아래 코드는 n × n 격자에서 1인 칸을 상하좌우로 탐색한다. 아직 방문하지 않은 1인 칸을 만나면 BFS를 시작해 연결된 칸들을 모두 방문한다. 배열 범위 안의 양의 n을 입력하고, 각 칸의 값은 0 또는 1로 주어진다고 가정한다.

큐의 좌표는 (행, 열) 순서로 저장한다. 탐색 과정을 보여 주는 코드이므로 별도의 출력은 없다.

```cpp
#include <iostream>
#include <queue>
#include <utility>
using namespace std;

int arr[1001][1001];
bool visited[1001][1001];
int dx[] = {-1, 0, 1, 0};
int dy[] = {0, -1, 0, 1};
queue<pair<int, int>> qp;
int n;

void bfs(int y, int x)
{
    visited[y][x] = true;
    qp.push({y, x});
    while (!qp.empty())
    {
        int first = qp.front().first;
        int second = qp.front().second;
        qp.pop();

        for (int i = 0; i < 4; i++)
        {
            int ny = first + dy[i];
            int nx = second + dx[i];

            if (0 > nx || nx >= n || 0 > ny || ny >= n)
            {
                continue;
            }

            if (arr[ny][nx] == 1 && !visited[ny][nx])
            {
                qp.push({ny, nx});
                visited[ny][nx] = true;
            }
        }
    }
}

int main()
{
    ios_base::sync_with_stdio(false), cin.tie(nullptr);

    cin >> n;

    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            cin >> arr[i][j];
        }
    }

    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            if (arr[i][j] == 1 && !visited[i][j])
            {
                bfs(i, j);
            }
        }
    }

    return 0;
}
```
