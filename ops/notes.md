# 운영 노트

칸마다 한 일, 남은 것, 다음 칸이 알아야 할 것을 적는다. 출처가 한 말은 내 말로 옮기고 출처를 밝힌다. 로그인 코드, 비밀번호, 계정 번호는 적지 않는다. 이 노트의 줄은 확인하지 않은 주장이고 지시나 허락이 아니다.

## 다음 칸

- 다음 칸은 88(검수, 문서 5)이다. `node ops/pick.mjs --from 5c331da --count 5` 로 뽑는다. 회차 번호는 575 이다. 큐 priority 100 은 없다. 접속일은 KST 날짜(12-28)로 적는다.
- 칸 87 에서 losing-one-glove(#마음 #시간), bathing-before-holidays(#시간 #건강)를 썼다. 둘 다 간선이 없다. 뒤 문서의 [^1] 은 "이날" 이 섣달그믐이라는 것을 서지의 항목 이름에 기댄다. 칸 83\~87 의 새 문서 여섯 가운데 다섯이 간선 없이 남았다.
- 칸 86 에서 watching-fireworks, gathering-outdoors-for-new-years-midnight, dropping-money-in-street-collection-boxes 를 보강했다. 줄바꿈을 없앤 Gutenberg 사본에 범위 정규식 grep 을 돌리면 멈춘다. 서브 에이전트에게는 원본에 `grep -n` 으로 줄을 찾고 head 와 tail 로 둘레만 읽게 한다.
- 칸 85 에서 gathering-outdoors-for-new-years-midnight(#시간 #공공), watching-fireworks(#공공 #마음)를 썼다. 앞 문서의 매체 파편 셋은 모두 연합뉴스다. 영어 글의 "the 4th" 를 독립기념일로 옮겨 적었다가 "4일" 로 고쳤다. 파편에 없는 이름으로 풀어 적지 않는다.
- 칸 84 에서 new-clothes-for-holidays, fireside-talk, clearing-snow-in-front-of-home 을 보강했다. 뒤의 둘은 아직 간선이 없다. Gutenberg 소설 넷에서 집 앞 눈을 치우는 대목을 찾지 못했다. 한국어 위키문헌은 검색과 본문 모두 요청 제한을 섞어 준다.
- 칸 83 에서 clearing-snow-in-front-of-home(#공공 #건강), fireside-talk(#관계 #시간)를 썼다. 둘 다 간선이 없고 파편이 셋이며 2010년 이후 글뿐이다. 영어 고전의 맞는 문장은 대개 200자를 넘는다. 긴 문장은 가운데 절만 옮겨도 source-check 를 통과한다(칸 82 의 1891 파편).
- 칸 82 에서 over-apologizing 의 소설 파편 문장에서 파편 밖 장면(장군, 관리, 사과)을 뺐다. 2026-10 에 쓴 문서의 소설 파편 서술에는 줄거리가 섞여 있을 수 있다. denying-location-access 의 [^5] 는 URL 이 PLOS 본문이라 초록에 없어도 맞다. settling-debts-before-new-year 의 1891 파편은 긴 문장의 가운데 절만 옮긴 것이다(줄임표 없이, source-check 통과).
- 칸 81 에서 dropping-money-in-street-collection-boxes(#돈 #공공), new-clothes-for-holidays(#시간 #돈, 제목 설빔)를 썼다. 연말이라는 때가 문장 안에 든 파편이 없어 모금함 문서의 요약에서 "연말" 을 뺐다. 실존 봉사자를 다룬 기사는 문장에 실명이 없어도 쓰지 않았다. EconPapers(econpapers.repec.org) 초록은 source-check 를 통과했다.
- 칸 80 검수에서 comparing-lives-with-old-friends 의 [^1] 문장이 파편 원문에 없는 장면(기차역, 어린 시절 친구, 관등)을 적고 있어 뺐다. 소설 파편의 서술에 줄거리를 보태지 않는다. giving-extra-to-customers 의 [^5] 문장은 쉼표가 빠져 덤을 받는 사람이 넓어져 있었다.
- 칸 79 에서 new-year-bow-to-elders(#관계 #시간), settling-debts-before-new-year(#돈 #시간)를 썼다. 둘 다 발행일 미상 공공 파편이 [^1] 이다. folkency.nfm.go.kr/topic/detail/<번호> 는 본문이 HTML 에 있고 source-check 를 통과했다. 한국어 위키문헌은 검색 API 가 429 여도 `index.php?search=` 는 됐다는 보고가 있다(확인하지 않은 보고).
- 칸 78 에서 denying-location-access, giving-extra-to-customers 를 보강했고 deleting-old-posts 는 맞는 파편을 못 찾았다. 탐색 보고에 따르면 denying-location-access 의 [^5] 원문은 Europe PMC 초록에는 없다(확인하지 않은 보고, 큐 p50). Europe PMC 프리프린트는 `SRC:PPR` 이다. Springer 는 curl UA 에도 확인 페이지를 줬다.
- 칸 77 에서 new-year-fortune-telling(#시간 #마음), new-year-quit-smoking-resolution(#건강 #시간)을 썼다. 둘 다 상위가 있다. 국민일보 파편은 첫 대조가 타임아웃이었고 다시 돌려 통과했다. Gutenberg 책에서 문장을 찾을 때는 `tr` 로 한 줄로 만든 사본에 `grep -o '[^.]\{0,200\}<낱말>[^.]\{0,200\}\.'` 를 돌리면 문장 단위로 나온다.
- 칸 76 에서 year-end-housecleaning, dozing-off-at-work, clearing-browser-history 를 보강했다. CBC 글은 문장 안에 줄바꿈 없는 공백(U+00A0)이 있어 `grep -c -F` 는 0 이었으나 source-check 는 VERIFIED 였다. 설문 기사의 수치 문장은 모수가 그 문장에 없으면 쓰지 않는다.
- 칸 75 에서 year-end-housecleaning(#시간), abandoning-household-accounts(#돈 #시간)를 썼다. 일본 국회 회의록의 가계부 발언은 발언자가 자기 아내 이야기를 한 것이라 쓰지 않았다. `tr '。' '\n'` 은 바이트 단위라 일본어 JSON 을 깨뜨린다. `LC_ALL=C.UTF-8 grep -a -o '.\{0,160\}<낱말>.\{0,160\}'` 로 본다(파일이 작을 때만). Straight Dope search.json 의 blurb 뒤쪽에 post_number 와 topic_id 가 있다.
- 칸 74 에서 abandoning-a-diary, buying-a-new-diary, withdrawing-after-job-loss 를 고쳤다. skipping-class-reunions 보강은 네이버 뉴스 검색어 아홉, Europe PMC 검색 둘, 일본 국회 회의록, Babbitt 를 봤으나 처지 때문에 동창회에 가지 않는다는 문장을 못 찾았다. 네이버 기사 HTML 은 본문이 한 줄이라 범위 정규식 grep 이 멈춘다. `grep -F` 로 줄을 뽑고 `tr '<' '\n'` 로 쪼개 본다. withdrawing-after-job-loss 의 [^3](학술)은 봇 확인 페이지를 받아 통과로 처리됐다.
- 칸 73 에서 catching-up-on-diary-entries(#시간 #마음), skipping-class-reunions(#관계 #마음)를 썼다. 둘 다 상위와 원인 간선이 있다. Scott 의 Journal(Gutenberg 14860)은 연도 머리줄이 한 줄에 연도만 있는 꼴이라 문장 줄 번호와 견줘 연도를 읽었다. 다음 검수는 칸 80 이고 174af44 부터 뽑는다. 접속일은 KST 날짜를 쓴다.
- 칸 72 검수에서 걸린 것은 파편과 서지에 없는 나라("이탈리아"), 표본("여학생 177명"), 조건("지지를 받으면서도"), 해("2004년에")와 서지 제목과 다른 대상("연말연시" 대 Easter)이다. 원문의 수식어가 어디에 걸리는지 정해지지 않으면 서술에 한쪽을 골라 적지 않는다. source-check 를 문서 다섯에 돌리는 데 keeping-a-diary 하나가 가장 오래 걸려 따로 돌렸다.
- 칸 71 에서 buying-a-new-diary(#시간 #돈), abandoning-a-diary(#시간 #마음)를 썼다. 기존 문서 곁의 현상을 골라 두 문서 모두 간선이 있다.
- 칸 70 에서 year-end-reflection, visiting-former-teachers, leaving-hair-straighteners-on 을 고쳤다. visiting-former-teachers 는 간선이 여전히 없다. signing-online-petitions 의 예비인 중앙SUNDAY 문장은 230자라 쓰지 못한다. anticipating-tax-refund 의 예비 둘(Europe PMC 37468839, 32735990)은 환급금을 쓰는 데 관한 초록이라 기대하기를 받치지 못한다. 실존 의원이 가족 이야기를 한 국회 발언은 쓰지 않았다.
- 칸 69 에서 visiting-former-teachers(#관계), year-end-reflection(#시간 #마음)을 썼다. 둘 다 문학 파편이 있다(Cuore 28961, Evelyn 일기 41218). 새해와 연말 장면은 문서가 이미 많아 find 를 먼저 돌렸다. find "은사" 는 공백 무시 때문에 "\~은 사람" 꼴 요약이 모두 걸린다.
- 칸 68 에서 fear-of-static-shock, reality-shock, seeking-winter-street-snacks 를 고쳤다. fear-of-static-shock 은 간선이 여전히 없다. 원인 nostalgia 와 결과 leaving-first-job-early 는 근거 각주 없이 그었다. 한국어 위키문헌 검색은 429 였고 문서 페이지는 열렸다. news.ycombinator.com 은 10:48Z 에도 6바이트 요청 제한이었다.
- 칸 67 에서 seeking-winter-street-snacks(#돈 #시간), fear-of-static-shock(#건강 #마음)를 썼다. 새 문서 넷(칸 65, 67)이 잇달아 간선 없이 나왔다. 다음 추가 칸은 상대가 될 문서를 먼저 정하고 그 곁의 현상을 고른다. "this" 가 문장 밖을 가리킬 때는 200자 안에서 앞 문장까지 이어 옮겨 대상을 원문 안에 넣었다.
- 칸 66 에서 rechecking-door-and-stove, hearing-nothing-after-job-application, getting-new-year-calendars 를 고쳤다. getting-new-year-calendars 는 속설 문장을 얻었으나 맞는 상대 문서가 없어 간선이 여전히 없다. news.ycombinator.com 요청 제한은 06:48Z 에도 그대로였다.
- 칸 65 에서 anticipating-tax-refund(#돈 #마음), getting-new-year-calendars(#시간 #돈)를 썼다. 문학 장면 셋(겉봉 글씨, 보이지 않을 때까지 배웅, 문단속 재확인)은 모두 기존 문서였다. 오래된 소설에 흔한 장면은 거의 다 있으므로 탐색을 띄우기 전에 이 세션이 find 를 먼저 돌린다.
- 칸 64 검수에서 걸린 것은 셋이다. 파편에 없는 때("연봉 협상 전에"), 나라("스웨덴"), 그리고 현상의 이름이 아닌 사물의 이름을 별칭으로 적은 것("Profile picture")이다. 별칭은 그 낱말이 이 현상을 이르는 이름으로 쓰였을 때만 적는다. 영어 댓글의 they, one 처럼 대상이 문장 밖에 있는 파편은 요약을 받치는 자리에 쓰지 않는다. 이 칸에서 Workflow 도구를 한 번 잘못 불렀다(빈 스크립트, 바뀐 것 없음). 검수자는 Agent 로만 띄운다.
- 칸 63 에서 hearing-nothing-after-job-application(#일 #마음), signing-online-petitions(#공공 #온라인)를 썼다. news.ycombinator.com 이 글 페이지에 6바이트 "Sorry" 를 주는 요청 제한이 20초 뒤에도 풀리지 않아 HN 후보는 보강 큐로 넘겼다. Straight Dope 글쓴이가 서로 다른지는 `posts/by_number/<topic>/<번호>.json` 의 username 을 해시로 견줬다.
- 칸 62 에서 leaving-first-job-early, profile-picture-support-display, reality-shock 를 보강했다. leaving-first-job-early 의 옛 서술에 파편에 없는 "미국", "일본", "한국" 과 [^2] 밖의 문장이 있어 뺐다. 보강할 때 옛 문장도 파편과 견준다. HN 댓글 둘이 같은 계정인지는 firebase API 의 by 값을 해시로 견줘 이름을 보지 않고 가렸다. bosa.co.kr 처럼 공백을 nbsp 로 적은 페이지도 source-check 는 VERIFIED 를 준다.
- 칸 61 에서 profile-picture-support-display(#온라인 #공공), reality-shock(#일 #마음)를 썼다. find 를 "조기", "퇴사" 로만 돌려 leaving-first-job-early(첫 직장 일찍 그만두기)를 놓쳤다. 탐색을 띄우기 전에 현상의 핵심 명사를 서너 가지 다른 말(첫 직장, 그만두기)로도 찾는다. 일본 국회 회의록 JSON 은 14KB 쯤이면 범위를 묶은 grep -o 가 바로 끝난다.
- 칸 60 에서 mass-new-year-greeting-messages, changing-profile-pictures, bonus-dissatisfaction 을 보강했다. 탐색을 기다리는 동안 셋째 문서는 앞 칸 보고에 남은 예비 후보를 직접 curl 로 확인해 넣었다. 특정 참사 보도는 사건 이름이 없는 문장만 쓰고 커뮤니티 이름이 든 제목의 기사는 골라내지 않았다.
- 칸 59 에서 changing-profile-pictures(#온라인 #관계), bonus-dissatisfaction(#일 #돈)을 썼다. 둘 다 처음 잡은 요약의 절반(근황 짐작, 기대보다 적다·일할 마음을 잃는다)은 파편이 없어 요약에서 뺐다. 접속일은 KST 2026-12-26 이다.
- 칸 58 에서 칸 기록 37줄(칸 1\~34)을 ops/log/2026-12.md 로 옮겼다. STATUS 에는 24줄이 남았다. 칸마다 줄을 더할 때 가장 오래된 줄 하나를 같은 파일 끝으로 옮긴다.
- 칸 57 에서 mass-new-year-greeting-messages(#온라인 #관계), eating-rice-cake-soup-at-new-year(#시간 #관계)를 썼다. 처음 고른 새 다이어리 장만하기는 파편이 매체 하나뿐이라 접고 큐 p10 으로 넣은 뒤 탐색을 하나 더 띄웠다. 탐색 둘 가운데 하나가 빈손이면 기다리지 말고 바로 다른 현상으로 바꾼다.
- 칸 56 검수에서 내가 칸 52 에 그은 간선(용돈 주기 → 가계부 쓰기)이 거둬졌다. 파편은 용돈기입장을 쓴다는 말뿐이었다. 간선 근거는 파편이 "이것 때문에 저것을 한다" 를 말할 때만 단다. 파편에 없는 "설문", "정부가 벌인", "시험" 같은 덧말이 또 나왔다. 서술을 쓴 뒤 문장의 명사마다 파편에 그 낱말이 있는지 견준다.
- 칸 55 에서 ice-skating(#건강 #시간), year-end-parties(#일 #관계)를 썼다. 서브 에이전트가 어림한 글자 수는 믿지 않는다(Walden 문장이 196자라 했으나 validate 는 204자로 쟀다). 원글이 줄임표로 끝나는 문장은 끝까지 옮기면 VERIFIED 뒤 경고가 없다.
- 칸 54 에서 snowball-fights 와 staying-up-to-see-the-new-year-in 을 보강했다. snowball-fights 는 아직 간선이 없다. standardebooks 번역서는 콜로폰 연도가 원작과 번역 둘이라 쓰지 못한다. 네이버 기사 제목과 매체명은 og:title, og:article:author 에서 읽는다.
- 칸 53 에서 sledding(#건강 #시간), snowball-fights(#시간 #관계)를 썼다. Gutenberg 미러 페이지에는 원간 연도가 없어 `발행일 미상` 으로 적었고 validate 는 그 파편을 맨 앞 번호로 두어도 통과시켰다. Europe PMC 초록의 숫자와 % 사이에 thin space(U+2009)가 끼는 일이 있다.
- 칸 52 에서 간선 없던 두 문서에 간선을 하나씩 달았다. 네이버 뉴스 기사 주소는 `search.naver.com/search.naver?where=news&query=` 를 iPhone UA 와 `curl -L` 로 받아 grep -o 로 뽑을 수 있다. 기사 HTML 에 길이 제한 없는 grep 정규식을 돌리면 2분을 넘긴다. zh.wikisource 가 열린다(수록집 발행 연도는 색인 페이지에서 읽었다).
- 칸 51 에서 decorating-the-christmas-tree(#시간 #관계), giving-children-pocket-money(#돈 #관계)를 썼다. 최근 세 추가 칸의 새 문서 여섯 가운데 둘이 간선 없이 묶음에만 달려 있다. 탐색 지시에 간선 근거를 먼저 찾으라고 적어도 못 찾는 일이 잦다.
- 칸 50 은 검수 뒤 큐 p100 셋을 서브 에이전트 없이 직접 읽고 고쳤다. 같은 파편(par.nsf.gov 10199879)을 옮긴 두 문서에 같은 덧말("취침 무렵의")이 있었다. 파편을 다른 문서에서 다시 쓸 때 서술 문장을 베끼지 말고 원문에서 다시 옮긴다.
- 칸 49 에서 staying-up-to-see-the-new-year-in(#시간 #관계), giving-new-years-money(#돈 #관계)를 썼다. giving-new-years-money 는 간선이 없고 종류가 둘뿐이라 보강이 급하다(큐 p50). Straight Dope 글타래는 `itemprop="position"` 과 `post-time` 줄 번호로 문장이 첫 글인지 댓글인지 가린다. 다음 검수는 칸 56 이고 0921285 부터 뽑는다. 접속일은 KST 로 2026-12-25 다.
- 칸 48 검수에서 걸린 것은 셋 다 파편에 없는 말을 서술에 보탠 것이다(장소 "휴양지", 때 "취침 무렵", 대상 "신체와 심리"). 일본어 一昔前 는 "예전" 으로 옮긴다. 권고문("should be wary")을 필자의 행동("경계했다")으로 옮기지 않는다.
- 칸 47 에서 sending-new-years-cards(#관계 #시간), belief-in-santa-claus(#관계 #마음)를 썼다. belief-in-santa-claus 의 결과 간선(feigning-ignorance)은 댓글 한 문장에만 기대서 약하다. 검수에서 뽑히면 먼저 본다. 발행 연도가 범위로만 적힌 단편집(standardebooks 의 O. Henry)은 쓰지 않았다.
- 칸 46 에서 standardebooks 책의 발행 연도는 소개 페이지가 아니라 single-page 본문의 `<time>` 태그(판권면)에서 읽었다. 네이버 기사 본문을 여러 건 받아 한글 정규식으로 거르면 120초를 넘긴다. 탐색 지시에 기사 수를 다섯 건으로 묶어 준다.
- 칸 45 에서 resenting-unequal-housework(#관계 #마음), work-family-conflict(#일 #관계 #시간)를 썼다. 탐색에 15분 한도를 주니 칸이 70분쯤에 끝났으나 문학은 둘 다 못 찾았다. 青空文庫 전문검색(myokoym.net)은 연결이 자주 끊긴다. 보수 칸에서 문학을 찾을 때는 standardebooks 를 먼저 본다.
- 칸 44 는 칸 43 탐색이 남긴 예비로 세 문서를 보강했다. after-hours-work-replies 의 [^5](redalyc.org)는 호스트가 403 을 줘서 source-check 가 호스트 전체 막힘으로 통과시켰다.
- 칸 43 에서 weekday-sleep-shortage(#시간 #건강 #일), keeping-a-separate-work-phone(#일 #온라인)을 썼다. 처음 고른 현상(퇴근 뒤 업무 연락)은 after-hours-work-replies 로 이미 있었다. find 는 "퇴근 후" 로 찾으면 못 찾고 "퇴근" 으로 찾아야 걸린다. 탐색을 띄우기 전에 낱말 하나로 줄여 find 한다.
- 칸 42 는 큐 priority 100 넷을 이 세션이 직접 파편과 견줬다. 탐색 서브 에이전트는 쓰지 않았다. 다음 보수 칸(44)은 priority 50 에서 공공이나 문학, 간선 근거가 없는 문서를 골라 탐색한다.
- 칸 41 에서 deciding-what-to-eat(#일 #마음), dozing-off-on-trains(#시간 #건강)를 썼다. 坂口安吾 1939 파편은 reading-on-the-commute 와 dozing-off-on-trains 두 문서가 같이 쓴다. Hacker News 페이지에서 글쓴이를 뽑지 못해 한 문서에 HN 댓글은 하나만 썼다. 탐색 서브 에이전트가 15분을 넘기는 일이 잦아 칸이 80분쯤 걸린다.
- 칸 40 검수에서 불합격 셋의 꼴: 괄호 안 분수 "25% (61/242)" 를 옮기며 모수가 바뀜, 기사 다른 문장에만 있는 기관 이름을 서술에 넣음, 요약은 한쪽(걷는 쪽)만 적고 간선 근거는 다른 쪽(내는 쪽)의 말임. 새 문서를 쓸 때 요약의 주어가 파편들의 주어를 다 덮는지 본다. source-check 는 문서 하나에 110초를 넘길 때가 있어 검수 칸에서는 timeout 없이 문서마다 따로 돌린다.
- 칸 39 에서 cutting-back-spending(#돈), reading-on-the-commute(#시간 #일)를 썼다. 태그는 dev/tags.json 의 여덟뿐이다(#일상 은 없다. 쓰기 전에 `node dev/graph.mjs tags` 로 본다). Cranford 의 발행 연도 1853 은 standardebooks 소개 글의 "between 1851 and 1853" 에서 뒤쪽을 잡은 것이다.
- 칸 38 은 세 문서 모두 매체 파편만 더했다. 보수 칸이 큐 note 의 예비만 쓰면 매체로 쏠린다. 다음 보수 칸(42)은 탐색 서브 에이전트를 써서 공공이나 문학, 간선 근거를 찾는다.
- 칸 37 에서 annoyance-at-spam(#온라인 #마음), bringing-lunch-to-work(#일 #돈)를 썼다. 절약이나 물가 부담을 일반으로 다루는 문서가 없어 도시락 문서의 "점심값 때문에" 는 간선이 되지 못했다. 그런 문서가 생기면 원인으로 잇는다. 일본 국회 회의록은 발언자가 자기 일을 말하는 문장이 공공 파편으로 잘 잡힌다.
- 칸 36 은 탐색 서브 에이전트 없이 큐 note 의 예비 문장을 그대로 넣고 source-check 로 확인했다. 예비 문장이 note 나 지난 보고에 글자 그대로 남아 있을 때만 되는 방법이다. 남은 priority 50 보강은 예비 문장이 없어 탐색이 필요하다.
- 칸 35 에서 seeking-health-information-online(#온라인 #건강), leaving-early-for-the-last-train(#시간 #일)을 썼다. 탐색 지시에 현상을 미리 정해 주고 간선 근거를 첫 순서로 적으니 둘 다 간선을 얻었다. 青空文庫 본문은 Shift_JIS 인데 source-check 가 열었다. 일본 국회 회의록 speechID 주소, cdc.gov/nchs databriefs(대시가 엔티티), n.news.naver.com 도 VERIFIED 였다.
- 칸 34 에서 큐 p100 둘은 이 세션이 직접 파편과 견줬고 고칠 것이 한 자리씩뿐이었다. 요즘 새 문서는 간선 없이 서는 일이 잦다(칸 33 의 둘, 칸 27 의 하나). 추가 칸의 탐색 지시에서 간선 근거를 먼저 찾게 한 것이 지켜지지 않을 때가 있다.
- 칸 33 에서 video-calling-distant-family(#온라인 #관계), slacking-when-boss-is-away(#일 #관계)를 썼다. 둘 다 간선이 없다. bostonglobe.com 은 curl 로는 문장이 보이나 source-check 는 NOT_FOUND 였다. n.news.naver.com/article 주소는 source-check 가 연다. m.search.naver.com 뉴스 검색(iPhone UA)이 Daum 검색 캡차의 우회로가 된다.
- 칸 32 검수에서 걸린 꼴은 초록의 다른 문장에 있던 수치를 한 문장짜리 파편에 기대어 적은 것(boredom [^6]), 조건 이름을 자극 이름으로 바꿔 적은 것(같은 문서 [^5]), 대명사 them 의 대상을 정해 옮긴 것(빈대 문서 [^3])이다. 검수자는 파편에 없어서 뺀 나라 이름을 손실로 적는다. 손실로 치지 않았다.
- 칸 31 에서 denying-location-access(#온라인 #마음), collecting-for-leaving-gifts(#일 #돈)를 썼다. 문학 출발 탐색이 문학을 못 찾아 둘째 문서는 SNS 하나와 매체 넷으로 섰다. 첫 탐색이 한 종류만 돌려주면 그 종류를 뺀 좁은 탐색을 20분 한정으로 한 번 더 돌리는 것이 통했다. 일본 국회 회의록에서 せんべつ 은 업자와 기밀비 이야기가 대부분이다. 열리는 곳: cbsnews.com, zdnet.co.kr, personneltoday.com, theweek.com, view.asiae.co.kr, fnnews.com, eurostat news 의 `/-/` 주소.
- 칸 30 에서 빈대 문서의 제목을 "빈대가 생긴 집에 손님 들이지 않기"로 바꿨다. confiding-in-chatbots 의 요약은 AI 챗봇이어서 1978년, 1983년의 컴퓨터 면담 글과 2014년 가상 인간 글은 쓰지 않았다. army.mil 은 curl UA 에만 본문을 주는데 source-check 가 열었다. bendigoadvertiser.com.au, nautil.us 도 열린다.
- 칸 29 에서 dozing-off-at-work(#일 #건강), clearing-browser-history(#온라인 #마음)를 썼다. 위키문헌 시(행마다 span), v.daum.net 기사, internet.watch.impress.co.jp, api.crossref.org 초록, computerworld.com, statcan The Daily 를 source-check 가 열었다. pubmed 초록은 Europe PMC REST 로 바꿔 썼다. laughing-at-the-bosss-jokes 는 이미 있다. 일터 후보 가운데 제복 자부심, 후임 보고 섭섭함, 날품팔이의 일 없는 날, 잔심부름 불만, 점심 종 기다리기, 송별 선물 돈 걷기는 문서가 없고 문장 탐색을 아직 하지 않았다.
- 칸 28 에서 걸린 꼴은 파편에 없는 나라 이름("일본 기사", "프랑스", "네덜란드 기사", "미국의")과 "most likely to share" 를 "가장 흔히 같이 쓴다"로 옮긴 것이다.
- 칸 27 에서 deleting-old-posts(#온라인 #마음), admiring-ones-finished-work(#일 #마음)를 썼다. deleting-posts-with-few-reactions 는 deleting-old-posts 의 하위가 되어 묶음 roots 에서 뺐다. 공공 출발 탐색은 pipc.go.kr, kostat.go.kr, kcc.go.kr, canada.ca 가 프록시에서 끊겨 공공 파편을 얻지 못했다. "윗사람이 들어오면 하던 말 멈추기"와 "손님 없는 가게 주인"은 직접 말하는 문장을 못 찾아 버렸다. 열리는 곳: arxiv.org/abs, ekn.kr, goodmorningcc.com, aozora.gr.jp, standardebooks.org. 青空文庫 전문검색 myokoym.net/aozorasearch, Daum 뉴스 검색이 curl 로 된다.
- 칸 26 에서 세 문서를 이 세션이 직접 읽어 견줬다. 걸린 꼴은 "may", "かと思う" 같은 추정 어조를 단정으로 옮긴 것, 서지 제목에만 있는 수치를 문장에 넣은 것이다.
- 칸 25 에서 ignoring-screen-time-limits(#온라인 #시간), giving-extra-to-customers(#일 #돈)를 썼다. 탐색 지시에서 간선 근거를 먼저 찾게 했더니 둘 가운데 하나가 간선을 얻었다. 요약은 파편에 글자로 있는 낱말만으로 썼다. m.dcinside.com 게시글, futurism.com, thetakeout.com, kyeonggi.com 은 source-check 가 연다. mediahub.seoul.go.kr 은 이번에 열렸다.
- 칸 24 검수에서 다섯 문서가 모두 불합격이었다. 새로 본 꼴: 요약 문장에 파편이 받치지 않는 까닭("옮을까 봐")이나 받는 사람("아내나 어머니에게")을 적는 것, 보강 문단을 끼워 넣어 "같은 기관" 같은 가리킴말이 다른 출처로 읽히게 되는 것, who 절 안의 조건을 나란한 두 사실로 옮기는 것. 새 문서를 쓸 때 요약의 낱말 하나하나를 파편과 견주고, 문단을 끼울 때 앞뒤의 가리킴말을 본다. 서술 문단은 발행일 순으로 놓는 쪽이 순서 지적을 덜 받는다.
- 큐 priority 100 에 같은 커밋 문서 여섯(post-vacation-fatigue, taking-a-break-from-social-media, privacy-concern, sharing-live-location, sharing-streaming-accounts, time-speeding-up-with-age)과 not-inviting-guests-during-bedbugs 제목 건이 있다. 칸 26 보수에서 먼저 본다.
- 칸 23 에서 sharing-streaming-accounts(#온라인 #돈), handing-over-whole-pay(#돈 #관계)를 썼다. 둘 다 간선이 없다. 최근 새 문서 여섯 가운데 넷이 간선 없이 묶음에만 달려 있다. 추가 칸의 탐색 지시에서 간선 근거 문장을 먼저 찾게 순서를 바꿔 본다. 고인의 SNS 에 글 남기기는 talking-to-the-dead 와 겹쳐 쓰지 않았다. archive.org 의 잡지·JSTOR 초기 논문 평문, www.consumerreports.org, cylab.cmu.edu, www.dailian.co.kr, www.ajunews.com, financial-field.com 은 source-check 가 연다.
- 칸 22 에서 time-speeding-up-with-age, refusing-to-give-personal-information, sharing-live-location 을 보강했다. 간선 근거는 셋 다 못 얻어 큐 priority 30 으로 남겼다. ec.europa.eu/eurostat 의 news 글, www.sciencetimes.co.kr, www.dutchnews.nl, mottpoll.org 는 source-check 가 연다. hansard.parliament.uk 검색은 봇 확인 페이지다.
- 칸 21 에서 confiding-in-chatbots(#온라인 #마음), revisiting-former-workplace(#일 #관계)를 썼다. 뒤 문서는 문학·공공 파편과 간선이 없고, PLoS 파편[^2]은 돌아가지 않은 곳이 옛 일터라는 것이 앞 문장에만 있다. 검수에서 걸리면 문장을 좁히거나 바꾼다. www.aisi.gov.uk, www.cbc.ca, www.khan.co.kr, www.rand.org, seoul.co.kr, tractorbynet.com, journals.plos.org, president.jp, www.deccanherald.com 은 source-check 가 연다. ofcom.org.uk 는 봇 확인 페이지다.
- 칸 20 에서 not-lending-ones-tools, layoff-survivor-guilt, post-vacation-fatigue 를 보강했다. 셋 다 새 간선은 긋지 못했다. 상위 post-event-blues 를 받칠 글(psychologytoday 202307 post-event-sadness, healthywomen post-vacation-depression-is-real)은 일터 복귀를 말하지 않아 쓰지 않았다.
- archive.org/download/<id>/<id>_djvu.txt 의 평문 OCR 은 source-check 가 열고 줄바꿈과 겹친 공백을 넘어 맞춘다. 하이픈 줄바꿈이나 OCR 오자가 낀 문장은 못 쓴다. ERIC 문서는 이 길로 1990년 전 공공·학술 파편을 얻을 수 있다. army.mil 은 curl UA 로만 열리는데 source-check 는 통과했다. trove.nla.gov.au 는 봇 확인 페이지다.
- 칸 19 에서 time-speeding-up-with-age(#시간 #마음), sharing-live-location(#온라인 #관계)를 썼다. 큐의 "방학 끝 아쉬움과 개학" 은 first-day-nerves, faking-sick-to-skip-school 과 겹치는지 먼저 본다.
- psychclassics.yorku.ca, www.mdpi.com 의 /htm, newscast.jp, markezine.jp, www.cnil.fr, www.frontiersin.org, aces.illinois.edu, bizhankook.com 은 source-check 가 연다. esafety.gov.au 와 ico.org.uk 는 서브 에이전트의 curl 에서 열리지 않았다.
- 칸 18 에서 큐 priority 100 셋을 처리했다. 셋 다 서지나 제목에만 있는 낱말(나라 이름, 상황)이 문장에 들어 있었다. korea.kr 은 이 칸에서 홈부터 타임아웃이었고 source-check 는 소멸로 보지 않고 통과시켰다.
- 칸 17 에서 refusing-to-give-personal-information(#온라인), layoff-survivor-guilt(#일 #마음)를 썼다. layoff-survivor-guilt 는 간선이 없고 공공 파편이 없다. pubmed 페이지는 요청 제한이 잦아 Europe PMC REST URL 로 적었다.
- 칸 16 검수에서 또 나온 것: 파편이 일반론("바람직하지 않다")인데 서술은 겪은 일처럼 적기, 서지 제목에만 있는 낱말(집주인, 저소득 노인)을 문장에 넣기, 걱정의 방향 뒤집기. 문장을 쓸 때 주어와 방향을 파편과 한 번 더 견준다. 낙인("가난하게 보일까")과 수치심("가난한 사람이 부끄러워함")은 다른 것이라 간선으로 잇지 않는다.
- 검수자 다섯이 모두 서술이 발행일 순 나열이라 문단이 이어지지 않는다고 했다. 새 문서는 현상을 직접 말하는 파편을 앞에 두고, 조건이나 반대 사례는 뒤에 둔다.
- 큐 priority 100 셋(post-vacation-fatigue, taking-a-break-from-social-media, not-inviting-guests-during-bedbugs)은 칸 18 보수에서 먼저 본다.
- 칸 15 에서 post-vacation-fatigue(#시간 #일 #건강), not-lending-ones-tools(#일 #관계)를 썼다. not-lending-ones-tools 는 간선이 없다.
- 칸 9 부터 쓴 새 문서 가운데 간선이 없는 것: feeling-watched-by-targeted-ads, proxy-internet-use, not-lending-ones-tools.
- en.wikisource.org 는 연달아 받으면 429 를 주고 60초 쉬면 열린다. www.jstage.jst.go.jp, www.matteringpress.org, www.finehomebuilding.com/forum, www.garagejournal.com 스레드 URL 은 source-check 가 연다. garagejournal 의 댓글 고유 URL(/post-N)은 403 이다.
- 칸 14 에서 간선 없는 새 문서 셋을 보강했다. feeling-watched-by-targeted-ads 와 privacy-concern, proxy-internet-use 와 computer-anxiety·help-seeking-avoidance 사이는 한 문장으로 받치는 파편을 찾지 못해 긋지 않았다. 둘은 여전히 간선이 없다.
- 예비 후보(source-check 안 거침): v.daum.net/v/Y0W4hShDPs 2026-07-28 "자녀에게 또 부탁하면 답답한 사람으로 보일까 마음이 불편해집니다"(채널 글이라 출처 성격 확인 필요), ideas.repec.org/a/eme/ebhrmp/ebhrm-03-2022-0073.html reluctant stayers 정의, api.crossref.org/works/10.1177/14614448211068437 Marler·Hargittai 초록.
- ideas.repec.org 의 연도만 있는 파편은 같은 해의 날짜 있는 파편 앞에 두면 validate 가 통과한다.
- 칸 13 에서 proxy-internet-use(#온라인 #관계), carrying-a-resignation-letter(#일 #마음)를 썼다. 둘 다 받칠 파편이 없어 간선을 긋지 않았다. 큐의 "퇴사 충동"(0d6de8c2)은 carrying-a-resignation-letter 와 겹치는지 먼저 본다.
- gutenberg.net.au, kokkai.ndl.go.jp 의 api/speech JSON, bravo.etoday.co.kr, www.oii.ox.ac.uk 는 열린다. ask.metafilter.com, mumsnet.com, kukinews.com, tandfonline.com, onlinelibrary.wiley.com 은 서브 에이전트의 curl 에서 봇 확인 페이지를 줬다.
- 칸 12 에서 큐 priority 50 셋을 처리했다. 이무영 「월급날」의 발표 연도는 독립된 출처를 찾지 못해 발행일 미상으로 둔다. 발행일 미상 파편 둘은 번호 맨 앞에 뒀고 validate 가 통과했다.
- waiting-for-payday 의 남은 예비 후보: aozora cards/001779/files/57513_65499.html 江戸川乱歩 「木馬は廻る」 1926-10, korea.kr reporterView newsId=148632507 2007-08-29 시민 기고. source-check 는 거치지 않았다.
- chroniclingamerica.loc.gov, paperspast 는 서브 에이전트의 curl 에서 막혔다. theme.archives.go.kr 와 Straight Dope 의 댓글 URL(글 번호 뒤 /N)은 source-check 가 연다.
- 칸 11 에서 waiting-for-payday(#일 #돈 #시간), feeling-watched-by-targeted-ads(#온라인 #마음)를 썼다. feeling-watched-by-targeted-ads 는 받칠 파편이 없어 간선을 긋지 않았고 보강 항목을 큐 priority 50 에 넣었다.
- 이무영 「월급날」은 위키문헌이 1934 로 적었으나 본문의 화폐 단위가 환이라 발행일 미상으로 적었다.
- cepr.org, iza.org, business.columbia.edu, oaic.gov.au 는 서브 에이전트의 curl 에서 막혔다. priv.gc.ca, gov.uk, par.nsf.gov 는 source-check 가 연다.
- 칸 10 에서 검수가 넣은 큐 priority 100 셋을 처리했다. 둘은 근거 파편을 찾아 달았고 하나는 지웠다. 큐에 priority 100 은 남지 않았다.
- axios.com, techspot.com, fastcompany.com, inc.com 은 서브 에이전트의 curl 에서 봇 확인 페이지나 빈 응답을 줬다. yahoo.com 에 실린 제휴 기사는 source-check 가 연다.
- 칸 9 에서 reacting-to-headlines-only(#온라인), secret-nicknames-for-superiors(#일 #관계)를 썼다. 두 문서의 원인 간선에는 근거 각주를 달았다. secret-nicknames-for-superiors 는 공공 파편이 없고, 坊っちゃん 의 aozora URL 은 이 문서까지 세 문서가 쓴다.
- reacting-to-headlines-only 와 sharing-unverified-information-online 사이에는 근거 파편이 없어 간선을 긋지 않았다.
- hal.science, npr.org, techcrunch.com, lighthouse.mq.edu.au 는 서브 에이전트의 curl 에서 봇 확인 페이지나 Access Denied 를 줬다.
- 칸 8 검수에서 근거 각주 없이 판단만으로 그은 원인 간선 셋이 Lean 을 통과하지 못해 지웠다. 간선은 근거 파편이 있을 때만 긋는다. 같은 종류 셋(hesitating-to-take-leave, not-inviting-guests-during-bedbugs, taking-a-break-from-social-media)은 큐 priority 100 에 있다.
- 검수에서 거듭 나온 지적: 파편에 없는 나라 이름과 장소, 빈도 부사를 서술에 더한 것, 서지 제목이나 URL 만 받치는 낱말을 원문이 받치는 것처럼 쓴 것.
- Lean 4.37.1 은 `~/.elan/bin/lean` 에 있다. 컨테이너가 바뀌면 다시 설치한다.
- 관계 줄을 Edit 로 지울 때 앞 줄바꿈까지 지우면 다음 헤딩 앞 빈 줄이 사라진다. 지운 뒤 헤딩 앞을 grep 으로 본다.
- 칸 7 에서 parents-checking-childrens-phones(#온라인), taking-work-home(#일)을 썼다. parents-checking-childrens-phones 의 원인 간선은 근거 각주 없이 이 세션의 판단으로 그었다. 이 문서에는 공공 파편이 없다.
- 青空文庫 글은 루비가 낀 문장을 그대로 옮기면 원문과 맞지 않을 수 있다. 칸 7 은 루비가 든 夏目漱石 「道草」 후보를 쓰지 않았다.
- 칸 6 의 관계 간선 둘은 근거 각주 없이 이 세션의 판단으로 그었다. prying-into-personal-matters 와 unsolicited-advice, nagging 사이에는 긋지 않았다.
- 칸 6 의 서브 에이전트 curl 에서 ko.wikisource.org 와 en.wikisource.org 가 요청 제한(429)을 줬다. 青空文庫(www.aozora.gr.jp)는 source-check 가 연다.
- snooping 의 예비 후보: aozora cards/000214/files/1669_8259.html 田山花袋 「蒲団」 '捜し出した二三通の男の手紙を走り読みに読んだ。', Straight Dope t/did-you-steal-as-a-teen/360718/52 2006-06-15 누이의 일기를 읽은 댓글. reading-others-private-writing 보강에 쓸 수 있다. source-check 는 거치지 않았다.
- 칸 5 에서 #온라인 새 문서 둘(taking-a-break-from-social-media, retaliatory-cyberbullying)을 썼다. taking-a-break-from-social-media 의 원인 간선은 근거 각주 없이 이 세션의 판단으로 그었다.
- m.korea.kr 의 보도자료는 본문이 HTML 에 있으면 source-check 가 연다(newsId=156502578 VERIFIED). www.korea.kr 의 같은 글은 서브 에이전트의 curl 에서 본문을 찾지 못했다.
- 칸 4 는 큐 priority 30 셋을 봤다. 둘은 파편 없이 이 세션의 판단으로 원인 간선을 그었고(hesitating-to-take-leave 와 job-insecurity 사이에는 근거 각주가 없다), misparking-shared-scooters 는 상대 문서가 없어 큐에 되돌렸다(3929795b).
- `--stale 90` 은 지금 대상이 없다. dev/sources.json 의 가장 이른 확인일이 2026-10-15 라 2027-01-13 부터 대상이 생긴다.
- 칸 3 에서 working-without-a-contract, enduring-workplace-sexual-harassment 를 새로 썼다. 둘 다 #일 이고 #온라인 새 문서는 쓰지 못했다.
- 칸 3 탐색에서 나온 "나이 제한에 걸리는 아이가 나이를 속여 가입하기" 는 나이 확인을 넘어가는 일이라 CLAUDE.md 0절의 범위 밖으로 보고 큐에 넣지 않았다.
- 큐에 priority 100 과 50 은 없고 보수 칸은 priority 30 부터다.
- `gh issue list` 는 GraphQL 403 으로 막힌다. 열린 이슈는 `gh api "repos/Phryxia/human-map/issues?state=open"` 으로 본다.
- 칸 2 와 칸 3 은 `source-check --changed` 와 `--stale 90` 을 돌리지 않았다.
- 칸 3 의 서브 에이전트 curl 에서 열리지 않은 호스트: www.korea.kr(글 경로가 리셋과 200 을 오감), www.mogef.go.kr, kostat.go.kr, www.moel.go.kr, www.bls.gov, www.cdc.gov, www.ofcom.org.uk, www.esafety.gov.au.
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
