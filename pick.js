/* 아무거나 추천(roll)과 말로 찾기(hear). app.js가 PICK(A)로 불러 쓴다. 서버도 인공지능 모델도 쓰지 않고 이 화면 안에서만 돈다.
   roll: 재홍 님(2026-12-24) "고르는 것 자체가 귀찮은 사람이 있으니 아주 쉽게 아무거나 추천받게, 매번 같은 로직이면 시시하다". 누르면 바로 한 집을 보여 준다. 고르는 기준(RECIPE)만 매번 바꾸고, 최근에 쓴 기준과 집은 피한다. 룰렛·주사위 같은 게임은 넣지 않는다("앱이 후져진다"고 했다).
   hear: "누구랑 갈 건데, 뭐 먹고 싶은데"를 낱말 규칙으로 알아듣는다. 새 표현은 WHO, MOOD에 한 줄 더하면 된다. 틀리면 안 되는 것(주차, 노포, 전망, 캐치테이블)은 확인된 집에서만 고르고(SURE), 없으면 없다고 말한다.
   tips: '이렇게 말해 보세요'에 뜨는 예시. 지금 자료에서 만들고, 실제로 맞는 집이 셋 이상 나오는 말만 보여 준다. 자료나 기능이 바뀌면 여기 후보(TRYS)도 함께 고친다(재홍 님, 2026-12-26). */
const PICK = A => {
const sq = s => String(s || '').toLowerCase().replace(/\s/g, ''), menu = p => (p.f || '') + ' ' + p.n, rnd = a => a[Math.floor(Math.random() * a.length)];
const K = (...k) => p => k.includes(p.k), RE = (r, no) => p => r.test(menu(p)) && !(no && no.test(menu(p)));
const HOT = RE(/국밥|탕|전골|찌개|칼국수|수제비|곰국|설렁|해장|만둣국|만두국|떡국|짬뽕|우동|라멘|쌀국수|샤브|어죽|순두부|백숙|국수|훠궈|잔치/, /탕수육|비빔|막국수|콩국수|냉|들기름|볶음우동/), COLD = RE(/냉면|밀면|막국수|콩국수|물회|소바|메밀|빙수|초계|냉우동/), SPICY = RE(/매운|매콤|떡볶이|낙지볶음|쭈꾸미|주꾸미|마라|짬뽕|닭볶음|닭도리|떡도리|두루치기|제육|불족|코다리|오징어볶음|육개장|아귀찜|아구찜|부대찌개|똠|탄탄|닭발|비빔국수|쫄면|김치찌개|닭갈비|민물매운탕|불고기골목/), HANG = RE(/해장|국밥|북엇|북어|황태|콩나물|짬뽕|복국|복어|곰탕|설렁|순대국|선지|대구탕|재첩|다슬기|올갱이|동태탕|생태탕|육개장|콩국수/), LIGHT = RE(/두부|쌈밥|나물|보리밥|샐러드|메밀|막국수|냉면|죽|백숙|곤드레|비건|사찰|생선구이|고등어|청국장|된장|초밥|스시|쌀국수|국수/, /족발|비빔국수/), FAT = RE(/삼겹|곱창|대창|막창|족발|치킨|통닭|튀김|돈까스|돈가스|카츠|버거|피자|갈비|탕수육/), SEA = p => p.k == '해산물' || /회|초밥|스시|해물|조개|굴|게장|생선|갈치|대구탕|낙지|주꾸미|쭈꾸미|장어|꽃게|물회/.test(p.f || '');
const hour = () => A.kst().getUTCHours(), month = () => A.kst().getUTCMonth() + 1;

/* ───────── 아무거나 추천 ───────── */
const SEASON = () => { const m = month(); return m > 11 || m < 3 ? ['추운 날 당기는 국물집으로 골랐습니다', p => HOT(p) || /굴|방어|과메기/.test(menu(p))] : m < 6 ? ['봄에 당기는 메뉴로 골랐습니다', RE(/주꾸미|쭈꾸미|도다리|나물|쌈|멍게|바지락|미나리|막국수|꽃게|보리밥/)] : m < 9 ? ['더운 날 당기는 시원한 메뉴로 골랐습니다', p => COLD(p) || /삼계|백숙|장어/.test(menu(p))] : ['가을에 당기는 메뉴로 골랐습니다', RE(/전어|대하|새우|꽃게|게장|버섯|추어|장어|갈비|전골/)]; };
const CLOCK = () => { const h = hour(); return h >= 5 && h < 10 ? ['아침에 속 편한 집으로 골랐습니다', p => HANG(p) || K('국밥·탕')(p) || p.jp && K('빵·카페')(p)] : h < 14 && h >= 10 ? ['점심으로 좋은 집입니다', p => p.gp < 3 && K('면·만두', '국밥·탕', '분식', '한식', '일식', '중식')(p)] : h >= 14 && h < 17 ? ['지금 시간에 가볍게 먹기 좋은 집입니다', p => K('분식', '면·만두', '빵·카페')(p)] : h >= 17 && h < 21 ? ['저녁으로 좋은 집입니다', K('고기', '해산물', '다이닝', '양식', '한식', '중식')] : ['늦은 시간에 어울리는 집입니다', p => p.kd.includes('drink') || K('술집', '국밥·탕')(p)]; };
const RECIPE = [
  {k: 'most', w: 2, f: () => ['여러 사람이 겹쳐 고른 집입니다', p => p.sp.length > 2]},
  {k: 'season', w: 2, f: SEASON}, {k: 'clock', w: 2, f: CLOCK},
  {k: 'old', f: () => ['오래 이어 온 집으로 골랐습니다', p => p.mo.includes('old')]},
  {k: 'guide', f: () => ['미쉐린과 인플루언서가 함께 고른 집입니다', p => p.inf > 0 && p.m.some(m => m.g)]},
  {k: 'spicy', f: () => ['매콤한 메뉴로 골랐습니다', SPICY]},
  {k: 'cheap', f: () => ['부담 없이 한 끼 하기 좋은 집입니다', p => p.pr == 1]},
  {k: 'hidden', wide: 1, f: () => ['아직 덜 알려진 집으로 골랐습니다', p => p.sp.length == 1 && p.jh && !p.m.some(m => m.g)]},
  {k: 'jh', wide: 1, f: () => ['이번에는 입모아를 만든 홍재가 고른 집입니다', p => p.jh]},
  {k: 'tv', f: () => ['방송과 인플루언서가 함께 고른 집입니다', p => p.inf > 0 && p.sp.length > p.inf && !p.m.some(m => m.g)]},
  {k: 'solo', w: 3, wide: 1, f: (B, last) => { const n = {}; for (const p of B) for (const c of p.sp) if (/^(yt|ig)$/.test(A.CH()[c].k)) n[c] = (n[c] || 0) + 1; const L = Object.keys(n).filter(c => n[c] > 3 && c != last); if (!L.length) return null; const c = rnd(L); return ['이번에는 ' + A.josa(A.nick(c), '이', '가') + ' 고른 집입니다', p => p.sp.includes(c), c]; }},
  {k: 'kind', w: 2, f: (B, last) => { const n = {}; for (const p of B) if (p.k) n[p.k] = (n[p.k] || 0) + 1; const L = Object.keys(n).filter(k => n[k] > 2 && k != last); if (!L.length) return null; const k = rnd(L); return ['이번에는 ' + k.replace('·', '이나 ') + ' 쪽으로 골랐습니다', p => p.k == k, k]; }},
  {k: 'rand', f: () => [A.mine() ? '저장한 집 가운데 하나입니다' : '믿는 사람들이 고른 집 가운데 하나입니다', () => true]}];
const MEM = 'matbi.play'; let mem = {r: [], p: [], c: '', d: ''}; try { mem = {...mem, ...JSON.parse(localStorage.getItem(MEM) || '{}')}; } catch {}
const keep = () => { try { localStorage.setItem(MEM, JSON.stringify(mem)); } catch {} }, put = (k, v, n) => { mem[k] = [v, ...mem[k].filter(x => x != v)].slice(0, n); };
const order = L => L.map(p => [Math.random() ** (1 / A.good(p)), p]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
/* B: 지금 화면의 집, W: 같은 곳에 있는 집 전부. 사람이나 조건을 골라 두었으면 그 안에서만 뽑는다. */
function roll(B, W, tied) {
  if (!B.length) return null; const M = []; let T = B.filter(p => p.k != '빵·카페'); if (T.length < 3) T = B; let U = W.filter(p => p.k != '빵·카페' || T == B);
  /* 배고파서 누르는 단추라, 예약해야 하는 코스 요리는 직접 고르지 않은 한 나오지 않는다 */ const easy = L => { const X = L.filter(p => p.gp != 3 && p.k != '다이닝'); return tied || X.length < 8 ? L : X; }; T = easy(T); U = easy(U);
  for (const r of RECIPE) { if (r.wide && tied) continue; const src = r.wide ? U : T, g = r.f(src, r.k == 'solo' ? mem.c : r.k == 'kind' ? mem.d : ''); if (!g) continue; let L = src.filter(g[1]), wide = r.wide; if (L.length < 4 && !tied && U.length > T.length) { const X = U.filter(g[1]); if (X.length > 3) { L = X; wide = 1; } } if (L.length > (tied || r.k == 'rand' ? 0 : 3)) M.push({k: r.k, n: g[0], c: g[2], L, w: r.w || 1}); }
  const un = p => !mem.p.includes(p.id), M1 = M.filter(m => m.L.some(un)), M2 = M1.length ? M1 : M, fresh = M2.filter(m => !mem.r.includes(m.k)), Z = fresh.length ? fresh : M2.filter(m => m.k != mem.r[0]).length ? M2.filter(m => m.k != mem.r[0]) : M2; let x = Math.random() * Z.reduce((s, m) => s + m.w, 0), m = Z[0]; for (const z of Z) if ((x -= z.w) <= 0) { m = z; break; }
  const O = [...order(m.L.filter(un)), ...order(m.L.filter(p => !un(p)))]; /* 최근에 보여 준 집은 맨 뒤로 */ put('r', m.k, Math.min(5, M.length - 1)); if (m.k == 'solo') mem.c = m.c; if (m.k == 'kind') mem.d = m.c; keep(); return {k: m.k, n: m.n, count: m.L.length, P: O.slice(0, 30)}; }
const saw = id => { put('p', id, 40); keep(); };

/* ───────── 말로 찾기 ───────── */
/* 누구랑: [말, 이름표, 점수, 확인해 줄 시설] */
const has1 = (p, a) => ((p.nf || {}).am || []).includes(a);
const WHO = [
  [/시?부모님|어머니|아버지|어머님|아버님|엄마|아빠|장모님?|장인|어르신|할머니|할아버지|친정|시댁/, '부모님과', p => (K('한식', '국밥·탕', '해산물', '고기', '중식', '일식')(p) ? 2 : 0) + (p.gm.includes('biz') ? 1 : 0) - (K('술집', '분식', '아시안')(p) ? 3 : 0) - (SPICY(p) ? 1 : 0), ['park']],
  [/아이|애기|아기|아들|딸|애들|유아|조카|초등학생|유치원/, '아이와', p => (K('한식', '면·만두', '양식', '중식', '분식')(p) ? 2 : 0) - (K('술집', '다이닝')(p) ? 4 : 0) - (SPICY(p) ? 3 : 0) + (/돈까스|돈가스|카츠|국수|만두|피자|파스타|갈비|불고기/.test(menu(p)) ? 1 : 0), ['chair']],
  [/소개팅|썸|선보|첫 ?데이트/, '소개팅', p => (K('양식', '일식', '다이닝')(p) ? 3 : 0) + (p.gp > 1 ? 1 : 0) - (K('국밥·탕', '술집', '분식', '고기')(p) ? 3 : 0)],
  [/여자 ?친구|남자 ?친구|여친|남친|데이트|애인|와이프|아내|남편|커플|연인/, '데이트', p => (K('양식', '일식', '다이닝', '아시안')(p) ? 2 : 0) + (p.gm.includes('talk') ? 1 : 0) - (K('국밥·탕', '분식')(p) ? 1 : 0)],
  [/거래처|접대|대접|클라이언트|고객사|상무님?|전무님?|임원|사장님?|교수님?|상견례|귀한 손님/, '대접하는 자리', p => (p.gm.includes('biz') ? 3 : 0) + (p.gp == 3 ? 1 : 0) - (K('분식', '술집')(p) || p.gp == 1 ? 3 : 0), ['book']],
  [/회식|단체|팀(?= ?(?:점심|저녁|원|회식|끼리))|팀원|동료|부서|송년회|신년회|뒤풀이|동창|모임|여럿|워크숍|워크샵/, '여럿이', p => (K('고기', '해산물', '중식', '술집', '한식')(p) ? 2 : 0) - (K('다이닝', '분식')(p) ? 2 : 0) + (/족발|보쌈|곱창|삼겹|회|전골|탕수육/.test(p.f || '') ? 1 : 0) + (has1(p, '단체') ? 3 : 0)],
  [/혼자|혼밥|나 ?홀로|혼술/, '혼자', p => (K('국밥·탕', '면·만두', '분식', '일식')(p) ? 3 : 0) + (p.gm.includes('fast') ? 1 : 0) + (has1(p, '혼밥') ? 3 : 0) - (K('고기', '다이닝', '해산물')(p) || p.gp == 3 ? 3 : 0)],
  [/친구/, '친구와', p => (p.kd.includes('drink') || K('분식', '아시안', '양식', '고기')(p) ? 1 : 0)]];
const MOOD = [
  [/생일|기념일|결혼|프로포즈|특별한 ?날|축하/, '특별한 날', p => (p.gp == 3 ? 3 : 0) + (p.m.some(m => /스타/.test(m.g || '')) ? 1 : 0) - (p.gp == 1 ? 3 : 0), ['book']],
  [/해장|숙취|술 ?마셨|술 ?마셔서|술 ?먹었|속 ?쓰|속이 ?안 ?좋/, '해장', p => HANG(p) ? 5 : -2],
  [/뜨끈|뜨거운|따뜻|따끈|국물|비 ?오|비가|비 ?와|눈 ?오|눈이|눈 ?와|추워|춥|추운|쌀쌀|으슬|감기|몸살/, '뜨끈한 국물', p => HOT(p) ? 5 : -2],
  [/시원|더워|덥|더운|더울|찜통|폭염/, '시원한 것', p => COLD(p) ? 5 : -2],
  [/매운|매콤|맵|얼얼|스트레스|빨간|화끈|열받|화나|짜증/, '매운 것', p => SPICY(p) ? 5 : -2],
  [/가볍|가벼|건강|담백|속 ?편|살 ?빼|다이어트|소화|부담 ?없이 ?먹/, '가볍게', p => LIGHT(p) ? 4 : FAT(p) ? -4 : 0],
  [/든든|배고|허기|푸짐|잔뜩|배부|많이 ?먹|힘 ?나|몸보신|보양/, '든든하게', p => K('고기', '국밥·탕')(p) ? 2 : /백숙|삼계|장어|갈비|정식|쌈밥/.test(menu(p)) ? 2 : 0],
  [/기름진|느끼|튀긴|바삭/, '기름진 것', p => FAT(p) ? 4 : -1],
  [/분위기/, '분위기 좋은 데', p => K('양식', '다이닝', '일식')(p) ? 2 : K('분식', '국밥·탕')(p) ? -3 : 0],
  [/얘기|이야기|대화|편하게|편한 ?데|수다|천천히/, '편하게 얘기', p => (p.gm.includes('talk') ? 2 : -1) - (p.gm.includes('fast') ? 1 : 0)],
  [/빨리|빠르게|급하|급해|간단|금방|후딱|시간 ?없|바빠|바쁘/, '빨리 한 끼', p => p.gm.includes('fast') ? 4 : -2],
  [/숨은|안 ?알려|덜 ?알려|현지인|나만 ?아는|동네 ?사람/, '덜 알려진 집', p => p.sp.length < 2 && !p.m.some(m => m.g) ? 3 : -3],
  [/유명|핫한|핫플|줄 ?서|인기|검증|확실한|소문난/, '많이 겹친 집', p => p.sp.length * 1.5],
  [/색다른|이색|새로운|안 ?먹어 ?본|특이|이국/, '색다른 것', p => K('아시안')(p) || /양고기|양갈비|타코|마라|훠궈|커리|민물|참게/.test(menu(p)) ? 4 : 0],
  [/2차|이차|입가심/, '2차', p => K('술집')(p) ? 4 : p.kd.includes('drink') ? 1 : -2],
  [/점심/, '점심', p => p.gp < 3 ? .5 : -.5], [/밤에|야식|새벽|늦은|늦게/, '늦은 시간', p => p.kd.includes('drink') || K('국밥·탕')(p) ? 2 : 0], [/아침/, '아침', p => HANG(p) || K('국밥·탕')(p) || p.jp && K('빵·카페')(p) ? 3 : 0]];
const FOOD = [[/고깃집|고기집|고기|육류/, '고기', K('고기')], [/회식/, '', null], [/횟집|생선회|회(?=$|[\s,.]|나|랑|가|는|를|도|에|먹|말)/, '회', p => /회(?!관|동|현)/.test(p.f || '') && !/육회|회관/.test(p.f || '')], [/해산물|해물|수산/, '해산물', SEA], [/중국집|중식|중국 ?음식|중화/, '중식', K('중식')], [/일식|일본 ?음식/, '일식', K('일식')], [/스시|초밥/, '초밥', RE(/스시|초밥|오마카세/)], [/양식|이탈리안|레스토랑/, '양식', K('양식', '다이닝')], [/파스타|스파게티/, '파스타', p => /파스타|스파게티|이탈리안|라구|라자냐|뇨끼/.test(menu(p))], [/한식|집밥|백반|(?:^|[\s,])밥집/, '한식', K('한식')], [/분식/, '분식', K('분식')], [/동남아|베트남|태국|인도 ?음식|아시안/, '아시안', K('아시안')], [/국밥/, '국밥', p => p.k == '국밥·탕' || /국밥/.test(menu(p))], [/면 ?요리|면류|국수류|면 ?종류|면(?=$|[\s,.])/, '면', K('면·만두')], [/코스|파인다이닝|오마카세/, '코스', p => p.k == '다이닝' || /코스|오마카세/.test(menu(p))], [/치킨|통닭/, '치킨', RE(/치킨|통닭|닭강정/)], [/빵집?|베이커리/, '빵', RE(/빵|크루아상|도넛|베이글|식빵|소금빵|베이커리|꽈배기|케이크/)], [/술집|한잔|한 ?잔|술(?! ?마셨| ?먹었| ?깨)|소주|맥주|와인|막걸리|안주/, '술 한잔', p => p.kd.includes('drink')], [/카페|커피|디저트|케이크|달달|단 ?거|빙수/, '디저트', p => p.k == '빵·카페']];
/* 확인된 집에서만 고르는 것: [말, 열쇠, 이름표, 맞는 집]. 맞는 집을 비워 두면 app.js의 NEED를 쓴다. 자리는 조사로 확인한 값(am)만 본다. */
const SURE = [[/캐치 ?테이블/, 'cu', '캐치테이블 예약', p => p.nf && p.nf.cu], [/주차|차 ?가지|차로|차 ?끌|발레/, 'park', '주차'], [/유아 ?의자|아기 ?의자/, 'chair', '유아의자'], [/예약/, 'book', '예약'], [/예약없이집/, 'walk', '예약 없이', p => p.nf && (p.nf.r == '불가' || p.nf.w)],
  [/(?:함께|같이) ?고른|겹[쳐치친][가-힣]*|(?:여러|많은) ?(?:명|사람|곳|채널)[들이에서]* ?(?:다 ?)?(?:고른|추천|간|다녀)[가-힣]*/, 'many', '함께 고른 집', p => A.many(p)],
  [/노포|오래된|옛날|전통(?!주)|레트로|세월/, 'old', '오래된 집', p => p.mo.includes('old')], [/전망|경치|뷰 ?(?:가|좋|맛집)/, 'view', '전망', p => has1(p, '전망')],
  [/야외|테라스|루프탑/, 'out', '야외석', p => has1(p, '야외석')], [/넓은|널찍/, 'wide', '넓은 자리', p => has1(p, '넓음')], [/바 ?(?:자리|좌석)|카운터석/, 'bar', '바 좌석', p => has1(p, '바 좌석')], [/좌식/, 'floor', '좌식', p => has1(p, '좌식')]];
/* 모으지 않는 것(재홍 님, 2026-12-26과 12-28). 말로 물으면 전화로 물어보라고 알려 준다. OPEN: 영업시간이 확인된 집이 적어 고르는 조건으로는 쓰지 않는다. 확인된 집은 점수(match)에서 앞에 온다. */
const OPEN = /지금 ?(?:문|영업|열|하는)|문 ?연|영업 ?중|열려/;
const ASK = [[/룸|개별 ?실|방 ?있|방이|독립된/, '룸'], [/콜키지|와인 ?(?:을 ?)?(?:가져|들고)/, '콜키지'], [/조용|시끄럽지|오붓|아늑/, '조용한 자리'], [/단체석|단체 ?(?:자리|손님|되|가능)/, '단체석'],
  [/휠체어|장애인|계단|문턱|엘리베이터|유모차/, '휠체어·유모차 출입'], [/반려 ?(?:견|묘|동물)|강아지|애견|펫/, '반려동물 동반'], [/할랄/, '할랄'], [/수유실|기저귀/, '수유실'], [/콘센트|와이파이/, '콘센트·와이파이'], [/흡연/, '흡연 자리']];
/* 못 먹는 재료: 말로 "빼고"라고 하면 대표 메뉴 이름으로만 거른다. 알레르기라고 하면 거르고도 추천하지 않는다(재홍 님이 받기로 함, 2026-12-29). 우리는 재료와 조리 과정을 모른다. */
const BAN = [[/돼지 ?고기|돼지(?!갈비)|돈육/, '돼지고기', /돼지|돈육|삼겹|오겹|목살|항정|가브리|갈매기살|족발|보쌈|제육|두루치기|수육|순대|돈까스|돈가스|카츠|가츠|동까스|탕수육|감자탕|뼈해장|햄|부대|베이컨|김치찌개|고기국수|돔베|라멘|차슈|막창|바비큐|만두|교자|딤섬/], [/소고기|쇠고기|한우/, '소고기', /소고기|쇠고기|한우|소갈비|갈비탕|갈비찜|등심|안심|차돌|양지|우설|육회|불고기|곰탕|설렁|사골|도가니|스테이크|규카츠|규동|곱창|대창|양곱|육개장|스키야키|샤브|버거/], [/닭고기|닭/, '닭고기', /닭|치킨|통닭|삼계|백숙|찜닭|야키토리|초계|오야코/],
  [/갑각류/, '갑각류', /새우|대하|게장|꽃게|대게|홍게|킹크랩|랍스터|로브스터|가재|게살|크랩|쉬림프|에비|딱새우|참게|해물|짬뽕/], [/견과(?:류)?|땅콩|호두|아몬드|잣/, '견과류', /땅콩|견과|호두|아몬드|잣|피스타치오|마라|탄탄|팟타이/], [/새우/, '새우', /새우|대하|쉬림프|에비|해물|짬뽕/], [/조개(?:류)?|굴|패류/, '조개류', /조개|굴(?!비)|바지락|홍합|가리비|전복|꼬막|재첩|해물|짬뽕|봉골레/], [/생선/, '생선', /생선|고등어|갈치|회(?!관)|초밥|스시|대구탕|동태|생태|물회|장어|아귀|복국|복어|연어|참치|멸치|어죽|추어|매운탕/], [/해산물|해물/, '해산물', /해산물|해물|회(?!관)|초밥|스시|조개|굴(?!비)|게장|꽃게|대게|새우|낙지|오징어|문어|쭈꾸미|주꾸미|생선|고등어|갈치|장어|아귀|복국|멸치|짬뽕|물회|전복|꼬막/],
  [/밀가루|글루텐|밀(?=$|\s)/, '밀가루', /국수|칼국수|수제비|빵|만두|파스타|피자|우동|라멘|짜장|짬뽕|튀김|돈까스|버거|전(?=$|[·,\s])|케이크|도넛|베이글|크루아상/], [/메밀/, '메밀', /메밀|막국수|소바|냉면/], [/계란|달걀|난류/, '계란', /계란|달걀|에그|오므|빵|케이크/], [/우유|유제품|유당|치즈/, '유제품', /우유|치즈|크림|버터|피자|빵|케이크|라떼|아이스크림|젤라또|파스타/], [/콩|대두/, '콩', /콩|두부|된장|청국장|순두부|비지/]];
const ban = w => BAN.find(([r]) => r.test(w)), banOf = b => p => !b[2].test(menu(p));
const need = k => { const s = SURE.find(s => s[1] == k); return [s[2], s[3] || (p => p.nf && A.NEED[k] && A.NEED[k][1](p))]; };
const STOP = new Set('맛집 추천 가자 갈 간 건데 거 데 곳 집 근처 정도 같이 함께 먹고 싶어 싶은데 싶다 먹을 먹기 오늘 내일 저녁 점심 아침 우리 좀 뭐 뭔가 어디 어디서 있는 없는 좋은 괜찮은 맛있는 만한 하는 할 가는 갈만한 나온 다녀온 고른 추천한 알려줘 찾아줘 골라줘 해줘 줘 쪽 쪽으로 에서 이서 둘이 셋이 넷이 사람 명 원 만 안쪽 이하 이내 정식 요리 음식 메뉴 식당 가게 거기 여기 저기 그냥 진짜 아주 너무 되게 약간 조금 말고 빼고 하고 인데 이고 이랑 누구 누구랑 국물 날 날씨 기분 느낌 스타일 종류 하나 한곳 한군데 어때 어디가 갈까 먹지 먹을까 뭐먹지 자리 되는 돼 있으면 좋겠어 좋겠는데 좋겠다 먹으러 가고 모시고 데리고 주말 평일 이번 다음 아무거나 아무 갈건데 있어 없어 당겨 땡겨 유튜버 방송 치고 끝나고 들러 들를 골프 한 다 둘 되고 돼요 되나 있나 나오는 나왔던 갔던 간집'.split(' '));
const trim = t => t.replace(/(에서는|에서|에게|한테|으로|까지|부터|근처|쪽|이랑|랑|하고|인데|이고|이나|은|는|이|가|을|를|도|의|에|나|과|와|로|만)$/, '');
const NO = '(?:말고|빼고|빼 ?줘|빼(?=$|[\\s,.])|제외|싫|별로|못 ?먹|못먹|안 ?먹|안 ?땡|안 ?당|안 ?되|질렸|질려|물렸|물려|지겨|아닌 ?거|아닌 ?데|피하고)';
const about = w => { w = w.trim(); if (!w) return null; const bn = BAN.find(([r]) => { const m = w.match(r); return m && m[0].length >= trim(w).length; }); if (bn) return [bn[1], p => bn[2].test(menu(p))]; for (const [r, n, f] of FOOD) if (f && r.test(w)) return [n, f]; for (const [r, n, f] of MOOD) if (r.test(w)) { const g = {'매운 것': SPICY, '기름진 것': FAT, '뜨끈한 국물': HOT, '시원한 것': COLD}[n]; if (g) return [n, g]; } const t = trim(w); if (t.length > 1 && !STOP.has(t) && A.PL().some(p => p.on && (p.f || '').includes(t))) return [t, p => menu(p).includes(t)]; return null; };
/* 글을 읽어 {hard: 꼭 맞아야 하는 것, soft: 점수, need: 확인해 줄 시설, tags: 알아들은 말}을 돌려준다. */
function hear(text) {
  let t = ' ' + String(text || '').replace(/[!?~"'“”‘’]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; const o = {hard: [], soft: [], need: [], tags: [], ask: [], cafe: false, where: null}, tag = (n, k, r = 5) => { if (n && !o.tags.some(x => x[0] == n)) o.tags.push([n, k || '', r]); };
  /* 알레르기: 앞에 적은 재료를 찾는 음식으로 읽지 않는다 */
  for (let i = 0, m; i < 3 && (m = t.match(/((?:[가-힣]+(?:, ?| |이?랑 |하고 |와 |과 )?){0,3}?)(?:에|이|가|은|는)? ?(?:알레르기|알러지|알레지)[가-힣]*(?: ?(?:있|심|때문|라서|인데|환자|없)[가-힣]*)?/)); i++) { if (!/없[가-힣]*$/.test(m[0])) { o.alg = o.alg || []; let w = m[1]; if (/(?:^|\s)게$/.test(w.trim())) { w = w.replace(/게\s*$/, '갑각류'); } for (const b of BAN) if (b[0].test(w)) { const own = w.match(b[0])[0].trim(); w = w.replace(new RegExp(b[0].source + '(?:[가-힣]*)', 'g'), ' '); o.alg.push(own); o.hard.push({n: b[1] + ' 빼고', f: banOf(b), no: 1}); tag(own + ' 알레르기', '', 9); } if (!o.alg.length) tag('알레르기', '', 9); t = t.replace(m[0], ' ' + w + ' '); } else t = t.replace(m[0], ' '); }
  /* "예약 안 해도 되는"은 예약 없이 가는 집, "주차 필요 없고"는 따지지 않는다는 뜻이다. 조건으로 넣지 않는다. */
  t = t.replace(/예약 ?(?:을 ?)?(?:없이|안 ?하고|안 ?해도|안 ?받|필요 ?없)[가-힣]*(?: ?(?:되|돼|가능)[가-힣]*)?/, () => { o.need.push('walk'); o.must = [...(o.must || []), 'walk']; tag('예약 없이', '', 8); return ' '; });
  t = t.replace(/([가-힣]+?)(?:는|은|도|가|이|을|를)? ?(?:필요 ?없|상관 ?없|신경 ?안|안 ?따[지져]|없어도|못 ?해도|안 ?(?:해도|돼도|되도|되어도))[가-힣]*(?: ?(?:돼(?!지)|되|괜찮|좋|상관 ?없)[가-힣]*)?/g, (a, w) => /비싸|비싼|멀/.test(w) ? a : ' ');
  /* 매운 것, 비싼 것, 줄 서는 것을 싫다고 한 말 */
  t = t.replace(/(?:안|덜) ?(?:매운|매콤|맵|매워)[가-힣]*|맵지 ?(?:않|안)[가-힣]*|(?:^| )순한 ?(?:맛|거|것|걸로)?[가-힣]*/, () => { o.hard.push({n: '매운 것 빼고', f: p => !SPICY(p), no: 1}); tag('매운 것 빼고', 'no', 9); return ' '; });
  t = t.replace(/(?:안|덜) ?(?:느끼|기름)[가-힣]*|(?:느끼|기름지)(?:하지)? ?(?:않|안)[가-힣]*/, () => { o.hard.push({n: '기름진 것 빼고', f: p => !FAT(p), no: 1}); tag('기름진 것 빼고', 'no', 9); return ' '; });
  t = t.replace(/(?:안|덜) ?비싼|비싸지 ?(?:않|안)[가-힣]*|(?:너무 ?)?비싼 ?(?:거|건|것|데|곳|집)?(?:은|는|이|만)? ?(?:말고|빼고|싫|부담|제외)[가-힣]*/, ' 저렴한 ');
  const un = []; t = t.replace(/([가-힣]{1,6}지) ?(?:않|안 ?)[가-힣]+/g, a => { if (/시끄럽지|기다리지|서지/.test(a)) return a; un.push(a.trim()); return ' '; }); if (un.length) o.un = un;
  let m0; if (m0 = t.match(/줄 ?(?:서는|서기|서)? ?(?:거|건|것|데|곳|집)?(?:은|는|이)? ?(?:싫|말고|빼고|못 ?서)[가-힣]*/) || t.match(/(?:줄|웨이팅|대기)[을이은]? ?(?:안|덜|없|적)[가-힣 ]*?(?:서는|서도|는|이|은|고|게)(?=[\s,.])|(?:안|덜) ?기다[가-힣]*/)) { o.hard.push({n: '줄 서는 집 빼고', f: p => !has1(p, '줄섬'), no: 1}); o.line = 1; tag('줄 서는 집 빼고', 'no', 9); t = t.replace(m0[0], ' '); }
  for (const [r, n] of ASK) if (r.test(t)) { o.ask.push(n); t = t.replace(new RegExp('(?:' + r.source + ')[가-힣]*', 'g'), ' '); } if (OPEN.test(t)) { o.open = 1; t = t.replace(new RegExp('(?:' + OPEN.source + ')[가-힣]*', 'g'), ' '); }
  /* 싫은 것부터 뺀다: "회 말고", "아이가 매운 걸 못 먹어", "어제 고기 먹었어" */
  for (const re of [new RegExp(`((?:[가-힣A-Za-z]+ )?[가-힣A-Za-z]+?)(?:이)?(?: ?(?:걸|거|것|건|게|종류|음식|쪽))?(?:은|는|이|가|을|를|도|만)? ?${NO}[가-힣]*`), /(?:어제|아까|점심에|아침에)\s?([가-힣]+?)(?:을|를|도)? ?먹었[가-힣]*/]) for (let i = 0; i < 4; i++) { const m = t.match(re); if (!m) break; const ws = m[1].trim().split(' '); let g = null, used = ''; for (let j = ws.length - 1; j >= 0 && !g; j--) { g = about(ws[j]); used = ws.slice(j).join(' '); } if (!g || /술/.test(ws[ws.length - 1]) && re.source.includes('어제')) { t = t.replace(m[0], m[0].replace(/먹|싫|말|빼|제|별|안|못|질|물|지|아닌|피/, '·')); continue; } o.hard.push({n: g[0] + ' 빼고', f: p => !g[1](p), no: 1}); tag(g[0] + ' 빼고', 'no', 9); const k = m.index + m[0].indexOf(used); t = t.slice(0, k) + ' ' + t.slice(m.index + m[0].length); }
  /* 고른 사람 */
  const CH = A.CH(), NICK = {백종원: ['bjw', 'b3'], 성시경: ['ssk'], 허영만: ['bb'], 전현무: ['jhm'], 풍자: ['ttg'], 최자: ['cj'], 미슐랭: ['mic'], 미쉐린: ['mic'], 타베로그: ['tbl'], 백명점: ['tbl'], 삼대천왕: ['b3'], 홍재: ['jh'], 흑백: ['hbc'], 의원: ['nat'], 우슐랭: ['pst'], 우체국: ['pst'], 우정청: ['pst'], 부산우정청: ['pst'], 집배원: ['pst'], 정치인: ['nat'], 윤남노: ['nam'], 김대명: ['kdm'], 대명이따라: ['kdm']}, NM = new Map(); for (const c in CH) if (c != 'jh') for (const n of [CH[c].n, A.nick(c)]) if (sq(n).length > 1) NM.set(sq(n), [c]); for (const n in NICK) { const L = NICK[n].filter(c => CH[c]); if (L.length) NM.set(n, L); }
  const by = []; for (const n of [...NM.keys()].sort((a, b) => b.length - a.length)) { const r = new RegExp([...n].map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s?') + '(?:이|가|의|도|네)?', 'i'); if (r.test(t)) { by.push([n, NM.get(n)]); t = t.replace(r, ' '); } }
  if (by.length) { const n = by.map(([k, L]) => L.length > 1 ? k : L[0] == 'jh' ? '홍재' : L[0] == 'mic' ? '미쉐린' : A.nick(L[0])).join(', '); o.hard.push({n: n + ' 픽', f: p => by.every(([, L]) => L.some(c => A.has(p, c)))}); tag(n + ' 픽', '', 1); }
  /* 값: "만 원 이하", "2만원 안쪽", "싸게", "비싸도" */
  t = t.replace(/(?:한 ?사람|한 ?명|1 ?인|1 ?명|각자|인)(?:당|에|이|분)? ?(?=[\d한두세네만])/, ' '); /* 일본 지도의 값은 엔이다. "2천 엔 안쪽", "1만 엔 넘게". 원으로 말하면 열로 나눈 어림값으로 찾고 그렇게 적는다 */ const Y = (A.yen || /[\d천만] ?엔/.test(t)) && t.match(/(?:(\d+(?:\.\d+)?) ?만 ?)?(?:(\d[\d,]*) ?(천)? ?)?(엔|원) ?(?:짜리)? ?(이하|안쪽|안으로|안에서|이내|미만|까지|정도|대|선|넘|이상)?/), yv = Y && (Y[1] || Y[2]) ? ((+Y[1] || 0) * 1e4 + (Y[2] ? +Y[2].replace(/,/g, '') * (Y[3] ? 1e3 : 1) : 0)) / (Y[4] == '원' ? 10 : 1) : 0;
  if (yv) { const up = /넘|이상/.test(Y[5] || ''), nm = `한 사람 ${Y[4] == '원' ? '약 ' : ''}${yv.toLocaleString('ko-KR')}엔${up ? '부터' : '까지'}`, first = p => ((p.nf.pm || [])[0] || [])[1] || [0, 1500, 5000, 6000][p.pr], firstW = p => ((p.nf.pm || [])[0] || [])[1] || [0, 15000, 50000, 60000][p.pr]; o.won = 1; o.hard.push({n: nm, f: p => p.pr && (p.jp ? up ? first(p) >= yv : first(p) <= yv : Y[4] == '원' && (up ? firstW(p) >= yv * 10 : firstW(p) <= yv * 10))}); tag(nm, '', 7); t = t.replace(Y[0], ' '); }
  let m = yv ? null : t.match(/(?:(\d+(?:\.\d+)?)|(한|두|세|네|다섯|십|이|삼|오))? ?만 ?(?:(\d)천)? ?원?(?:짜리)? ?(이하|안쪽|안으로|안에서|이내|미만|까지|정도|대|선|넘|이상)?/); if (m && (m[1] || m[2] || /만 ?원/.test(m[0]))) { const n = +(m[1] || {한: 1, 두: 2, 이: 2, 세: 3, 삼: 3, 네: 4, 다섯: 5, 오: 5, 십: 10}[m[2]] || 1) + (+m[3] || 0) / 10, up = /넘|이상/.test(m[4] || ''), nm = `한 사람 ${Math.floor(n)}만${m[3] ? ' ' + m[3] + '천' : ''} 원${up ? '부터' : '까지'}`; /* 단계(p.pr)만 보면 2만 원을 말해도 5만 원짜리가 섞인다. 맨 앞 메뉴의 값도 함께 본다. */
    const first = p => ((p.nf.pm || [])[0] || [])[1] || [0, 15000, 50000, 60000][p.pr]; o.won = 1; o.hard.push({n: nm, f: p => p.pr && !p.jp && (up ? first(p) >= n * 1e4 : p.pr == 1 && n >= 1.5 || p.pr <= (n < 1.5 ? 1 : n <= 5 ? 2 : 3) && first(p) <= n * 1e4)}); tag(nm, '', 7); t = t.replace(m[0], ' '); }
  else if (m = t.match(/싸게|(?:^|\s)싼(?: ?(?:데|곳|집|거|것|걸로|식당))?[은는이가로]?(?=[\s,.])|저렴[가-힣]*|가성비[가-힣]*|부담 ?없[가-힣]*|돈 ?없[가-힣]*|주머니/)) { o.won = 1; o.hard.push({n: '부담 없는 값', f: p => p.pr == 1}); tag('부담 없는 값', '', 7); t = t.replace(m[0], ' '); } else if (m = t.match(/비싸도|비싼[가-힣]*|고급[가-힣]*|제대로|플렉스/) || t.match(/(?:^|[^기망뷰치에\s]) ?좋은 ?(?:데|곳)/)) { o.soft.push(p => p.gp == 3 ? 3 : p.gp == 1 ? -3 : 0); tag('좋은 데', '', 7); t = t.replace(m[0], m[0].replace(/(?:좋은|비싸도|비싼|고급|제대로|플렉스).*/, ' ')); }
  /* 몇 명 */
  if (m = t.match(/(\d+) ?(?:명|인(?=$|[\s,.분])|사람)|(두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무) ?(?:명|사람)|(둘이|셋이|넷이|다섯이|여섯이|일곱이|여덟이)서?/)) { const n = +m[1] || {둘이: 2, 셋이: 3, 넷이: 4, 다섯이: 5, 여섯이: 6, 일곱이: 7, 여덟이: 8, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 스무: 20}[m[2] || m[3]]; tag(n + '명', '', 3); if (n > 4) { o.soft.push(p => (has1(p, '단체') ? 3 : 0) + (K('고기', '해산물', '중식', '한식')(p) ? 1 : K('분식')(p) ? -2 : 0)); } t = t.replace(m[0], ' '); }
  for (const [r, k, n] of SURE) if (r.test(t) && !(k == 'book' && o.need.includes('cu'))) { o.need.push(k); o.must = [...(o.must || []), k]; tag(n, '', 8); t = t.replace(r, ' '); }
  /* 음식 이름과 기분을 사람보다 먼저 지워 "회식"이 "회"로, "아이스"가 "아이"로 읽히지 않게 순서를 둔다. */
  for (const [r, n, f, need] of WHO) { const m = t.match(r); if (m) { o.soft.push(f); tag(n, '', 2); for (const k of need || []) if (!o.need.includes(k)) o.need.push(k); t = t.replace(m[0], ' '); if (n == '여럿이') t = t.replace(/회식/g, ' '); } }
  for (const [r, n, f, need] of MOOD) { const m = t.match(r); if (m) { o.soft.push(f); tag(n); for (const k of need || []) if (!o.need.includes(k)) o.need.push(k); t = t.replace(new RegExp('(?:' + r.source + ')[가-힣]*', 'g'), ' '); if (n == '해장') t = t.replace(/술(?:을|도|좀)? ?(?:많이 ?)?(?:마[셨셔시]|먹)[가-힣]*/, ' '); } }
  /* 역이나 동네를 함께 말했으면 거기서부터 재고, 자리를 말하지 않았을 때만 내 위치를 쓴다. 걷는 길은 모르므로 직선거리로 잰다. */
  let walk = 0; t = t.replace(/(?:(?:걸어서?|도보(?:로)?) ?)?(\d+) ?분(?: ?(?:거리|이내|안쪽|안|내|정도))*(?:에서|에|의|인|로)?(?: ?(?:걸어서?|도보(?:로)?))?/, (a, n) => /걸|도보|거리|이내|안/.test(a) ? (walk = Math.max(.2, Math.round(Math.min(+n, 30) * .067 * 10) / 10), ' ') : a).replace(/가까운|걸어서?[가-힣]*|도보(?:로)?/g, () => { walk = walk || 1; return ' '; });
  let mine = walk; t = t.replace(/내 ?(?:근처|주변|위치|앞)|여기(?:서| ?근처| ?주변)|이 ?(?:근처|주변)/g, () => { mine = 9; return ' '; }); const here = () => { const q = A.me(), r = mine < 9 && walk || 1.5; if (q) { o.where = {n: '내 근처', f: p => Math.hypot(p.x - q.x, p.y - q.y) < r, at: q}; tag('내 근처', 'at', 0); } else o.far = 1; }; if (mine == 9) here();
  /* 어디서: 동네, 구, 도시. 남은 낱말을 하나씩 본다. 숟가락이 닿지 않는 낱말은 메뉴 이름인지 본다. */
  t = t.replace(/(경남|경기)(?:도)? ?(고성|광주)(?:시|군)?(?=[\s에의])/, (m, a, b) => { const c = a + ' ' + b; if (o.where || !['경남 고성', '경기 광주'].includes(c)) return m; /* 강원 고성, 광주광역시와 이름이 같은 도시 */ o.where = {n: c, f: p => p.ct == c}; tag(c, 'at', 0); return ' '; });
  const foods = []; for (const w0 of t.split(/[\s,.·]+/).filter(Boolean)) { const c = [w0, trim(w0), trim(trim(w0))].filter((x, i, a) => x.length > 1 && a.indexOf(x) == i && !STOP.has(x)); if (!c.length) continue; if (!o.where) { const s = c.find(x => x != '고기' /* 용인 고기동이 아니라 먹는 고기 */ && A.spot(x)); if (s) { const q = walk && A.stop(s); o.where = q ? {n: s, f: p => Math.hypot(p.x - q.x, p.y - q.y) < walk, at: q} : {n: s, f: A.spot(s)}; o.walk = q ? walk : 0; tag(s + (q ? ` 직선 ${walk < 1 ? walk * 1000 + 'm' : walk + 'km'}` : ''), 'at', 0); t = t.replace(w0, ' '); continue; } }
    const c2 = [...c, ...c.filter(x => /.집$/.test(x) && x.length > 2).map(x => x.slice(0, -1))]; if (FOOD.some(([r, , f]) => f && c2.some(x => { const m = x.match(r); return m && m[0].trim().length >= x.length - (/집$/.test(x) ? 1 : 0); }))) continue; const s = c2.find(x => x.length > 1 && !STOP.has(x) && A.PL().some(p => p.on && (p.f || '').includes(x))); if (s) { const mt = /^(?:돼지|소|쇠|닭)고기$/.test(s) && ban(s); foods.push([s, mt ? p => mt[2].test(menu(p)) : p => menu(p).includes(s)]); t = t.replace(w0, ' '); } }
  if (walk && !o.where && !o.far) here();
  for (const [r, n, f] of FOOD) { const m = t.match(r); if (m && f) { foods.push([n, f]); if (n == '디저트' || n == '빵') o.cafe = true; t = t.replace(m[0], ' '); } }
  /* 떡볶이처럼 거의 다 매운 음식에 '덜 매운'이라고 하면 맵지 않은 집을 가려낼 자료가 없다 */ const hs = o.hard.findIndex(h => h.n == '매운 것 빼고'); if (hs > -1 && foods.length && !A.PL().some(p => p.on && !SPICY(p) && foods.some(f => f[1](p)))) { o.hard.splice(hs, 1); o.tags = o.tags.filter(x => x[0] != '매운 것 빼고'); o.mild = 1; }
  if (foods.length) { o.hard.push({n: foods.map(f => f[0]).join(' 또는 '), f: p => foods.some(f => f[1](p)), food: 1}); foods.forEach(f => tag(f[0], '', 6)); }
  o.tags.sort((a, b) => a[2] - b[2]); return o; }
/* 알아들은 말에 맞는 집을 점수대로 늘어놓는다. 꼭 맞는 집이 없으면 가까운 동네로 넓히고, 그다음 시설, 값, 사람, 음식 순으로 푼다. 무엇을 풀었는지는 off로 알려 준다. */
function match(o, base) {
  const eat = p => o.cafe || p.jp && o.tags.some(x => x[0] == '아침') /* 일본의 아침은 빵집과 찻집도 끼니다 */ || p.k != '빵·카페' || o.hard.some(h => h.food), H = [...o.hard, ...(o.must || []).map(k => ({n: need(k)[0], f: need(k)[1], must: 1}))], off = [], at = o.where, all = A.PL().filter(p => p.on && eat(p)), B = at ? all : base.filter(eat), kind = h => h.no ? 'no' : h.must ? 'must' : h.food ? 'food' : / 픽$/.test(h.n) ? 'who' : 'won';
  let mid = null; const near = r => { if (!mid && at.at) mid = [at.at.x, at.at.y]; if (!mid) { const L = all.filter(at.f), m = k => L.map(p => p[k]).sort((a, b) => a - b)[L.length >> 1]; mid = L.length ? [m('x'), m('y')] : [1e9, 1e9]; } return p => Math.hypot(p.x - mid[0], p.y - mid[1]) < r; };
  const go = (cut, r) => (at && r != 'any' ? r ? all.filter(p => at.f(p) || near(r)(p)) : all.filter(at.f) : r ? all : B).filter(p => H.every(h => cut.includes(kind(h)) || h.f(p)));
  const TRY = [[[], 0], ...(at ? [[[], 2], [[], 4]] : []), [['must'], 0], ...(at ? [[['must'], 4]] : []), [['must', 'won'], 0], ...(at ? [[['must', 'won'], 8]] : [[['must', 'won'], 'any']]), [['must', 'won', 'who'], at ? 8 : 0], [['must', 'won', 'food'], 0], [['must', 'won', 'who', 'food'], 0], [['must', 'won', 'who', 'food', 'no'], 'any']]; let R = [];
  for (const [cut, r] of TRY) if ((R = go(cut, r)).length) { for (const h of H) if (cut.includes(kind(h)) && !(R.length && R.every(h.f))) off.push(h); const here = at && r ? R.filter(at.f) : []; if (here.length) R = here; else if (r) off.push({n: at ? at.n : '', near: r == 'any' ? '전국' : '가까운 동네'}); break; }
  const S = R.map(p => { const n = A.now(p); return [p, o.soft.reduce((s, f) => s + f(p), 0) + Math.min(p.sp.length, 4) * .7 + p.inf * .3 + (p.jh ? .3 : 0) + (p.nf ? .3 : 0) + (n ? n[0] == 'open' ? 1.5 : -5 : 0) + o.need.reduce((s, k) => s + (need(k)[1](p) ? 1.6 : 0), 0) - (mem.p.indexOf(p.id) > -1 ? 2 : 0)]; }).sort((a, b) => b[1] - a[1]), top = S.length ? S[0][1] : 0, good = S.filter(s => s[1] > top - 4 && (!o.soft.length || s[1] > -1));
  const O = (good.length > 2 ? good : S).slice(0, 40).map(s => [s[0], s[1] + -Math.log(-Math.log(Math.random() * .998 + .001)) * .8]).sort((a, b) => b[1] - a[1]).map(s => s[0]); o.off = off.map(h => h.n); return {P: O.slice(0, 30), count: o.soft.length ? Math.max(good.length, Math.min(3, S.length)) : S.length, hit: o.soft.length ? good.length : S.length, off}; }
/* 이 집에서 확인된 것과 확인하지 못한 것 */
const algTx = o => `${o.alg.length ? o.alg.join(', ') + ' ' : ''}알레르기는 재료와 조리 중에 섞이는지를 확인할 수 없어 추천하지 않습니다. 가기 전에 가게에 꼭 물어보세요.`;
const note = o => [o.mild ? '덜 매운지는 확인할 수 없으니 가게에 물어보세요.' : '', o.alg ? algTx(o) : '', o.un ? `‘${o.un.join(', ')}’은 알아듣지 못해 빼고 찾았습니다.` : '', o.ask.length ? `${A.josa(o.ask.join(', '), '은', '는')} 자료를 모으지 않으니 가게에 전화로 물어보세요.` : '', o.open ? '영업시간은 확인된 집이 적으니 가기 전에 전화로 물어보세요.' : '', o.far ? '아직 어디 계신지 모릅니다. 첫 화면의 ‘내 근처’에서 자리를 정하면 가까운 집부터 찾습니다.' : ''].filter(Boolean).join(' ');
const tell = (o, p) => { const ok = [], no = []; for (const k of new Set(o.need)) { const [n, f] = need(k); if (k == 'many' || k == 'old' || (o.off || []).includes(n)) continue; f(p) ? ok.push(n) : (o.must || []).includes(k) && no.push(n); } return [ok.length ? `${ok.join(', ')} 확인됨.` : '', no.length ? `${A.josa(no.join(', '), '은', '는')} 확인된 자료가 없으니 전화로 물어보세요.` : '', o.line ? '줄을 선다고 확인된 집만 뺐습니다.' : '', o.won && !(o.off || []).some(n => / 원(?:까지|부터)$|^부담 없는 값$/.test(n)) ? '가격을 확인한 집에서만 골랐습니다.' : '', note(o)].filter(Boolean).join(' '); };

/* ───────── 이렇게 말해 보세요 ───────── */
/* 예시를 글로 박아 두면 자료와 기능이 바뀔 때 어긋난다. 그래서 사람, 방송, 도시, 메뉴는 지금 켜진 집에서 뽑고, 후보마다 말로 찾기를 실제로 돌려 맞는 집이 셋 이상이고 아무것도 풀지 않은 말만 보여 준다. 느린 휴대폰에서 창이 멈칫하지 않게 하나씩 내놓는다. try1(글)은 app.js의 listen: {o, M}을 돌려준다. */
const WORD = {고기: '고깃집', '국밥·탕': '국밥집', '면·만두': '면 요리', 해산물: '해산물', 중식: '중국집', 한식: '한식집', 분식: '분식', 일식: '일식', 양식: '양식', '빵·카페': '빵집', 아시안: '아시안'};
const top = (L, f, min) => { const n = {}; for (const p of L) for (const k of [].concat(f(p))) if (k) n[k] = (n[k] || 0) + 1; return Object.keys(n).filter(k => n[k] >= min).sort((a, b) => n[b] - n[a]); };
const mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function trys() {
  const on = A.PL().filter(p => p.on), CH = A.CH(), m = month(), dish = p => (p.f || '').split(/[·,]/).map(x => x.trim()).filter(x => x.length > 1 && x.length < 6), by = c => on.filter(p => p.sp.includes(c));
  const who = r => mix(top(on, p => p.sp, 40).filter(c => r.test(CH[c].k))), said = (c, w) => { const k = mix(top(by(c), p => WORD[p.k], 5).slice(0, 4))[0]; return k && w(A.nick(c), k); };
  const [a, b] = who(/^(yt|ig)$/), [tv] = who(/^tv$/), far = c => c != '서울', city = [...new Set([...mix(top(on.filter(A.here), p => p.ct, 12).filter(far).slice(0, 8)), ...mix(top(on, p => p.ct, 25).filter(far).slice(0, 12))])], menu1 = c => mix(top(on.filter(p => p.ct == c), dish, 4).slice(0, 3))[0], food = c => { const d = menu1(c); return d && `${c} ${d}`; };
  /* 앞에서부터 고른다. 한 묶음에서 하나만 나온다. 맨 앞 다섯은 이 앱만의 것: 겹쳐 고른 집, 고른 사람, 방송, 지역 */
  if (A.yen) { const [q1, q2, q3, q4] = A.jq(), at = (q, t) => q && q + '에서 ' + t; return [[at(q1, '혼자 라멘'), '혼자 빨리 먹을 라멘'], [a && said(a, (n, k) => `${A.josa(n, '이', '가')} 고른 ${k}`)], [at(q2, '고기'), at(q2, '라멘')], [at(q3, '해장'), '어제 술 마셔서 해장'], ['한 사람 2,000엔 안쪽'], ['예약되는 고깃집'], [at(q4, '고기')], ['꼬치에 소주 한잔', '술 한잔'], ['커피랑 빵'], ['추운데 뜨끈한 국물'], ['초밥', '회'], ['고기 말고 가볍게']].map(g => g.filter(Boolean)); }
  return [
    ['여러 사람이 고른 고깃집', '여러 사람이 고른 국밥집', '여러 사람이 고른 면 요리'], [a && said(a, (n, k) => `${A.josa(n, '이', '가')} 고른 ${k}`)], [food(city[0]), food(city[1])], [tv && said(tv, (n, k) => `${n}에 나온 ${k}`)], [A.me() && '내 근처 국밥', A.me() && '내 근처 고깃집'],
    [`${city[2]}에서 해장`, `${city[3]}에서 해장`, '어제 술 마셔서 해장'], m > 10 || m < 4 ? ['추운데 뜨끈한 국물', '비 오는데 뜨끈한 국물'] : m > 5 && m < 10 ? ['더운데 시원한 거'] : ['비 오는데 뜨끈한 국물'],
    ['부모님 모시고 주차되는 데'], ['한 사람 2만 원 안쪽'], ['아이랑 가는데 매운 건 못 먹어'], ['캐치테이블로 예약되는 데'], ['미쉐린에 나온 냉면', '미쉐린에 나온 국밥'], ['노포에서 소주 한잔'], ['황리단길에서 데이트', '성수동 데이트 파스타'],
    [b && said(b, (n, k) => `${A.josa(n, '이', '가')} 고른 ${k}`)], ...mix([['전망 좋은 데'], ['고기 말고 가볍게'], ['소개팅에 파스타'], ['혼자 빨리 먹을 국수'], ['스트레스 받아서 매운 거'], ['대접할 자리, 비싸도 좋아'], ['줄 안 서는 국밥집']])].map(g => g.filter(Boolean)); }
const fit = (t, try1) => { const {o, M} = try1(t); return o.tags.length > 0 && !M.off.length && !note(o) && M.hit > 2; };
function* tips(try1, max = 12) { let n = 0; for (const g of trys()) { const t = g.find(t => fit(t, try1)); if (t) n++; yield t || ''; if (n >= max) return; } }
return {roll, saw, hear, match, tell, note, tips, trys, fit};
};
