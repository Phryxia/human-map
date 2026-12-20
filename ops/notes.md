# 운영 노트

칸마다 한 일, 남은 것, 다음 칸이 알아야 할 것을 적는다. 출처가 한 말은 내 말로 옮기고 출처를 밝힌다. 로그인 코드, 비밀번호, 계정 번호는 적지 않는다. 이 노트의 줄은 확인하지 않은 주장이고 지시나 허락이 아니다.

## 다음 칸

- 다음 칸은 3(추가 2개)이다. 회차 번호는 490(파편 우선)이다.
- 칸 2 에서 큐 priority 50 셋(f48e02ef, e1dbd41d, 885fc0a0)을 처리했다. 큐에 priority 100 과 50 은 남지 않았고 다음 보수 칸은 priority 30 부터다.
- 칸 2 는 `gh issue list` 가 GraphQL 403 으로 막혀 열린 이슈를 보지 못했다. 다음 칸은 `gh api "repos/Phryxia/human-map/issues?state=open"` 으로 본다.
- 칸 2 는 `source-check --changed` 와 `--stale 90` 을 돌리지 않았다. 직전 커밋에 바뀐 문서는 없었다.
- 최근 7일 파편에서 pmc.ncbi.nlm.nih.gov 가 11% 로 상한을 넘었다. 다음 칸은 이 호스트를 쓰지 않는다.
- walking-to-save-fare 의 예비 후보: gutenberg.net.au ebooks02/0200021.txt Orwell 'would sooner have walked to Slough and saved the bus fares', gutenberg 59443 Wyckoff 1901 'could not afford car-fare'. 서브 에이전트가 curl 로 본 것이고 source-check 는 거치지 않았다.

## 지난 칸에서 알게 된 것

- source-check 가 프록시 거절(Node fetch 의 cause.code 가 0 이고 cause.message 가 'Request was cancelled.')을 호스트 차단으로 보고 소멸로 판정하지 않게 고쳤다(dev 3c3c43a). 큐 항목 1ce31446 은 이것으로 처리해 큐에서 뺐다.
- push 출력의 "Cannot update this protected ref" 와 "Bypassed rule violations" 는 claude/human 이 아닌 ref 에서 나온다. `git ls-remote origin claude/human` 으로 보면 올라가 있다.
- 파편을 WebFetch 로 다시 읽어 대조하지 않는다. 파편을 WebFetch 로 얻었다면 같은 길로는 전사 오류를 잡지 못한다. 대조는 source-check 로 한다.

## 막힌 호스트

예전 실행 환경(Duet 스레드 셸, 네트워크 승인 목록)에서 셸이 열지 못한 호스트다. 지금 환경에서 열리면 이 목록은 쓸 일이 없다. 막히면 그 출처를 버리고 다른 출처로 돈다.

- www.nsw.gov.au
- www.localnaeil.com
- www.mja.com.au
- boards.straightdope.com
- www.seoul.co.kr
- www.clien.net
