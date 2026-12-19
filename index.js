import {face,emotion,labels as moodNames,levelName,points,picker,tint} from './mood.js?v=0850';
import {checkpoint,record,deletionPlan,recount,tokenOf} from './rollback.js?v=0840';
import {collectOpening, inferOpening, planOpening} from './opening.js?v=0840';
import {touchTurn, touchLines, lovers, alias, undoTouch, caughtTouch, KINDS as touchKinds, josa} from './touch.js?v=0630';
// 미트볼 X · 화면과 실리태번 연결
// core.js : 상태, 비밀, AI에 보낼 지시문, 답에서 변화 읽기 / time.js : 날짜와 시간 계산
// 화면은 render()가 그리고, 누른 동작은 data-act → act(), 입력값은 change()가 받는다.
import {
    ruleNames,
    key,
    defaults,
    initial,
    dateOf,
    toMin,
    addPerson,
    cut,
    clamp,
    fields,
    prompt,
    promiseLabel,
    personChanges,
    sameName,
    bySchedule,
    parse,
    apply,
    tidyState,
    seedPerson,
    nextSecretId,
    findLeaks,
    splitSigns,
    addFoundSecret,
    moveTime,
    shiftTime,
    undoTime,
    cycleDay,
    issue,
    moodOf,

    bagItem,
    bagText,
    isUser,
    langEn,
    stripPetal,
    logCash,
    petalBlocks
} from './core.js?v=0840';
import {
    DAY,
    clockOf as fmt,
    parseWhen,
    parseClock,
    holiday,
    repeatsOn,
    REPEATS,
    dday,
    daysAway,
    longDate,
    markedSkip
} from './time.js?v=0500';
const ctx = () => SillyTavern.getContext(), $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, k => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        '\'': '&#39;'
    }[k]));
const element = (id, tag = 'div') => {
    const n = document.createElement(tag);
    n.id = id;
    n.className = 'sp-ui';
    n.dataset.mx = '1';
    return n;
};
const box = html => '<section>' + html + '</section>';
// 마우스를 올리면 뜨는 설명. 화면에는 이름만 두고 자세한 건 여기에 적는다
const TIPS = {
    pace: '사건이 얼마나 빨리 넘어가는지예요. 기존은 프리셋과 모델에 맡겨요.',
    attempt: '내 행동은 시도로 보고 새 입력마다 20면체를 굴려요. 미리 굴린 값은 그대로 써요. 상대의 의사와 상황도 반영해요.',
    cast: '한 명: 상대 캐릭터 중심. 세계: 주변 인물과 세상까지 움직여요.',
    style: '담백: 군더더기 없이. 속마음: 상대의 속생각을 조금 비쳐요.',
    length: '답 한 번의 길이예요. 맞춤은 장면에 맞게 알아서.',
    genre: '이야기 분위기를 이 장르 쪽으로 기울여요.',
    voice: '배경 · 몸짓 묘사를 얼마나 자세히 쓸지예요.',
    amount: '대사와 서술의 비율이에요.',
    lang: '본문을 쓰는 언어예요. 상태창은 한국어로 유지돼요.',
    'c.target': '답 한 번의 대략적인 글자 수예요. 0이면 정하지 않아요.',
    freq: '선택지를 얼마나 자주 받을지예요. 적을수록 토큰이 줄어요.',
    choices: '입력창 위에 뜨는 선택지 개수예요. 0이면 주사위만 남아요.',
    level: '주사위(20면) 성공 기준이에요. 높을수록 어려워요.',
    quick: '입력창 바로 위에 행동 선택지를 보여 줘요. 선택지를 눌러도 입력한 글은 지워지지 않아요.',
    cai: '사칭 살짝 방식이에요. 전개 탭 맨 위에서 바꿔요.',
    auto: '본편 답 끝에 붙는 작은 기록으로 시간 · 장소 · 수치를 갱신해요. 따로 AI를 부르지 않아요.',
    art: '인물 그림을 보여 줘요. 표정 태그가 있으면 감정에 맞게 바뀌어요.',
    multi: '등록한 인물을 최대 3명까지 함께 보여 줘요.',
    relations: '서로의 호감 · 신뢰와 관계 이름, 바뀐 이유를 기록해요.',
    moods: '현재 기분을 0부터 100까지 표시해요.',
    stats: '체력과 직접 만든 추가 수치예요.',
    thought: '위에서 고른 표정 또는 말풍선만 표시해요.',
    plan: '대화에 나온 일정과 약속을 달력에 넣어요.',
    money: '지갑 잔액과 가방 물건을 기록해요.',
    music: '장면에 맞는 노래를 추천해요. 직접 요청하면 AI를 한 번 불러요.',
    assistant: '고양이 도우미예요. 잘못된 값을 고치거나 기억해 둔 오류를 알려 줘요.',
    layout: '왼쪽에 메뉴, 가운데에 채팅을 둬요.',
    hide: '답이 오면 내가 보낸 입력을 접어서 화면을 줄여요.',
    quiet: '켜면 모브 · 돌발 사건 · 외부 연락 없이 둘만의 장면으로 가요.',
    encounters: '관계가 움직일 만한 작은 사건을 가끔 넣어요.',
    news: '장면과 관련된 세상 소식을 가끔 넣어요.',
    touch: '연인이 된 인물이 가끔 몰래 내 폰을 만져요 · 연락처 이름, 달력, 쪽지, 지갑, 가방, 약속. AI를 따로 부르지 않아요. 연인 사이의 스킨십도 자연스럽게 허용해요.',
    phoneScene: '연락하다가 인물이 찾아오거나 전화하는 등 직접 움직이면 본편 답이 한 번 저절로 이어져요. 가끔만, 성격과 관계에 맞을 때만이에요.',
    talkLock: '장면 전환과 행동 묘사를 줄이고 대사를 주고받는 위주로 가요. 사칭 살짝 · 롤플 대화에 좋아요.',
    touchRate: '몰래 만지는 빈도예요. 연달아 하지 않게 네 번은 쉬어요.',
    sideProfile: '연락창 · 도우미 · 첫 장면 읽기 · 추천곡 · 수치 보완을 이 연결로 보내요. 본편 연결은 그대로예요.',
    phone: '본문 안에서 문자 · 전화 장면이 나오게 해요. 독립 연락창과는 따로예요.',
    contact: '상대가 먼저 연락하는 빈도예요.',
    smsLang: '문자에 쓰는 언어예요.',
    difficulty: '호감과 신뢰가 오르는 속도예요.',
    speed: '체력 · 기분 · 수치가 한 번에 변하는 크기예요.',
    step: '흐름: 턴마다 정한 시간만 흘러요. 자유: AI가 장면에 맞게 넘겨요.',
    holidays: '달력에 명절과 공휴일을 표시해요.',
    remind: '오늘 일정과 다가오는 약속을 알려 줘요.',
    secretAuto: '이야기에서 숨기는 일이 생기면 비밀 목록에 넣어요. AI가 누설하지 않게 지시하지만 완전히 막지는 못해요.',
    pass: '켜면 OOC로 말할 때도 지금 상태를 같이 보내요.',
    translate: '답이 끝나면 자동으로 번역해요. AI 번역은 요금이 들 수 있어요.',
    manualTr: '답마다 번역 버튼을 달아요.',
    trFirst: '번역이 있으면 번역을 먼저 보여 줘요.',
    warnTr: '입력을 번역으로 바꾸기 전에 비용을 알려 줘요.',
    engine: '무료 번역기 또는 연결한 AI로 번역해요.',
    trWhen: '번역을 언제 할지예요.',
    menu: '왼쪽 메뉴 글자 크기예요.',
    face: '인물 그림 크기예요.',
    font: '패널 글꼴이에요.',
    'c.size': '채팅 본문 글자 크기예요.',
    'c.unit': '돈 단위예요. 코인처럼 바꾸면 원으로 얼마인지 환산을 적을 수 있어요.',
    cash: '지금 가진 돈이에요. 처음에는 5만원이에요.'
};
const tip = k => TIPS[k] ? ' title="' + esc(TIPS[k]) + '"' : '';
// 롤플 방식 : 이것 하나로 내 캐릭터를 얼마나 써 줄지 정한다
const RP = [
    ['풀사칭', '한 편의 소설처럼 AI가 다 써요. 내 입력은 지시나 대충 적은 행동으로 보고, 내 캐릭터의 말 · 행동 · 속마음까지 AI가 이어서 써요.'],
    ['롤플', '내 캐릭터는 AI가 전혀 쓰지 않아요. 상대와 주변의 반응만 쓰고, 내가 움직일 차례에 멈춰요.'],
    ['사칭 살짝', '내 입력을 자연스러운 대사 · 행동으로 다듬어 답 맨 앞에 넣고, 이어서 상대 반응을 써요. 입력에 없는 말이나 행동은 더하지 않아요.']
];
const rpNow = () => c.cai ? 2 : c.imp === '전부' ? 0 : 1;
const rpPicker = () => '<div class=mx-rp><b title="AI가 내 캐릭터를 얼마나 써 줄지 정해요. 마우스를 올리면 설명이 떠요.">롤플 방식</b><div class=sp-row>' + RP.map(([n, d], i) => b('rp:' + i, n, rpNow() === i, d)).join('') + '</div></div>';
const b = (a, t, on = false, title = '') => '<button type="button" data-act="' + esc(a) + '" class="' + (on ? 'active' : '') + '" title="' + esc(title) + '">' + esc(t) + '</button>';
const row = (...v) => '<div class="sp-row">' + v.join('') + '</div>';
const select = (title, k, v, options) => '<label' + tip(k) + '>' + esc(title) + '<select data-opt="' + k + '">' + options.map(x => '<option ' + (x === v ? 'selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>';
const input = (title, k, v, type = 'text') => '<label' + tip(k) + '>' + esc(title) + '<input data-val="' + k + '" type="' + type + '" value="' + esc(v) + '"></label>';
const toggle = (title, k, on) => '<label' + tip(k) + '>' + esc(title) + '<input type=checkbox data-check="' + k + '" ' + (on ? 'checked' : '') + '></label>';
const tell = notifyMX;
let c, s, tab = '인물', person = 0, fold = false, ooc = false, pass = false, dice = 0, more = false, editor = false, plus = false, month, day, turn = null, prev = null, note = '', activeChat = '', busy = false, started = false, nowTimer = 0, typedNow = true;
const root = element('sp-root', 'aside'), bar = element('sp-bar'), handle = element('sp-handle'), buttons = element('sp-buttons'), gear = element('sp-pref'), translator = element('sp-tr'), pop = element('sp-pop');
pop.hidden = true;
const tabs = [
    '장면',
    '달력',
    '연락',
    '설정'
];
const idOf = () => String(ctx().getCurrentChatId?.() || ctx().chatId || '');
let twin = '';
const legacy = () => !!(twin || globalThis.mflTalkCard || globalThis.mb4KeepRecordsHome);
const myDir = decodeURIComponent((import.meta.url.match(/third-party\/([^/?#]+)\//) || [])[1] || '');
const newer = (a, b) => {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < 3; i++)
        if ((x[i] || 0) !== (y[i] || 0))
            return (x[i] || 0) > (y[i] || 0);
    return false;
};

// 같은 확장이 다른 폴더에도 켜져 있으면 하나만 남겨요.
async function checkTwins() {
    if (twin || document.querySelectorAll('#sp-root').length < 2)
        return;
    let mine = '';
    try {
        mine = (await (await fetch(new URL('manifest.json', import.meta.url), { cache: 'no-store' })).json()).version;
    } catch {
        return;
    }
    const seen = new Set();
    for (const el of document.querySelectorAll('script[src*="third-party/"]')) {
        const name = decodeURIComponent((el.getAttribute('src').match(/third-party\/([^/?#]+)\//) || [])[1] || '');
        if (!name || name === myDir || seen.has(name))
            continue;
        seen.add(name);
        let m;
        try {
            m = await (await fetch('/scripts/extensions/third-party/' + encodeURIComponent(name) + '/manifest.json', { cache: 'no-store' })).json();
        } catch {
            continue;
        }
        if (m?.display_name !== '미트볼 X')
            continue;
        if (newer(m.version, mine) || m.version === mine && name < myDir) {
            twin = name;
            render();
            return;
        }
        if (!confirm('미트볼 X가 두 폴더에서 같이 켜져 있어서 버튼이 두 번 떠요.\n예전 것(' + name + ', ' + (m.version || '?') + ')을 끄고 새로고침할까요? 파일은 그대로 남아요.'))
            continue;
        const ext = await import('/scripts/extensions.js');
        await ext.disableExtension('third-party/' + name);
        return;
    }
}
const active = () => c.enabled && !legacy() && !!activeChat && idOf() === activeChat;

const historyKey=key+'_history';
let history59=[];
function recount59(){
    const {next,rows}=recount(s,ctx().chat,c,persona());
    const labels=['호감','신뢰','내 호감','내 신뢰','체력','기분'];
    const lines=[...s.persons,s.me].map((p,i)=>{
        const q=next.persons[i]||next.me;
        return (s.names[i]||'나')+'　'+[...fields,'hp','mood'].map((k,j)=>p[k]===q[k]?'':labels[j]+' '+p[k]+' → '+q[k]).filter(Boolean).join(' · ');
    });
    if(!confirm('남은 답변 '+rows.length+'개에 저장된 변화량으로 다시 계산해요. AI 호출 없음\n호감·신뢰는 관계에 맞춘 시작값, 체력 80, 기분 70 기준입니다. 직접 입력한 수치와 초기 설정값은 덮어씁니다. 일정·비밀·소지품은 유지합니다.\n\n'+lines.join('\n')+'\n\n적용할까요?'))return;
    s=next;history59=rows;prev=null;note='';resetPanels();commit();
}
function persist() {
    if (!active())
        return;
    ctx().chatMetadata[key] = s;
    ctx().chatMetadata[historyKey]=history59;
    ctx().saveMetadataDebounced?.();
}

function config() {
    ctx().extensionSettings[key] = c;
    ctx().saveSettingsDebounced();
}

const themeChoices=['딸기우유','세이지','사탕','연애','메신저','기존'];
// 화면 디자인은 하나로 둔다 (테마 고르기 없음)
const currentTheme=()=>'딸기우유';
function themePicker(){
    return '<div class=mx-themes aria-label="미트볼 화면 스타일">'+themeChoices.map((v,i)=>
        '<button type="button" data-act="theme52:'+i+'" aria-pressed="'+(currentTheme()===v)+'"><i></i>'+(v==='기존'?'C테 원본':i===4?'CAI':v)+'</button>').join('')+'</div><small>실리태번의 테마와 내 말 다듬기 설정은 유지돼요.</small>';
}
let openingState={};
function openingPicker(){
    if(s.start||s.turns||s.lastId!=null)return '';
    const {busy,rows,error,summary}=openingState;
    return '<div class=mx-opening>'+pet('focus')+'<b>첫 장면 자동 세팅</b><small>첫 메시지·카드·페르소나와 연결된 로어북의 관련 항목을 보조 AI로 읽어요. 직접 적은 내용은 유지해요.</small>'+
        (busy?'<p role=status>시작 정보를 읽고 있어요…</p>':rows?
        '<small>'+esc(summary)+'</small>'+rows.map(([label,v])=>mxLine(label,v)).join('')+
        (rows.length?row(b('useOpening','적용하고 시작',true),b('editOpening','채운 뒤 수정'),b('dropOpening','취소')):b('dropOpening','다시 설정')):
        (error?'<p>'+esc(error)+'</p>':'')+b('readOpening','로어북 읽고 자동으로 채우기 · AI 1회',true))+'</div>';
}
async function readOpening(){
    if(!active()||s.start||s.turns||s.lastId!=null||openingState.busy)return;
    const task=openingState={busy:true};
    const snapshot=JSON.stringify(s),chatLength=ctx().chat.length;
    const valid=()=>task===openingState&&active()&&tab==='시작'&&!s.start&&ctx().chat.length===chatLength&&JSON.stringify(s)===snapshot;
    render();
    try{
        const {source,failed}=await collectOpening(ctx(),s.names);
        if(!valid())return;
        const data=await inferOpening({...ctx(),generateRaw:sideRaw},source);
        if(!valid())return;
        const {next,rows}=planOpening(s,data,source,new Set(s.openingLocks||[]));
        const books=[...new Set(source.lore.map(item=>item.book))];
        const summary=(books.length?'로어북 '+books.join(', ')+' · '+source.lore.length+'항목':'관련 로어북 항목 없음 · 카드와 대화 참고')+(failed.length?' · 불러오지 못한 책 '+failed.length+'개':'')+(rows.length?'':' · 새로 채울 내용이 없어요.');
        openingState={next,rows,summary,snapshot,chatLength};
    }catch{
        if(valid())openingState={error:'자동으로 읽지 못했어요. 연결을 확인하거나 직접 시작할 수 있어요.'};
    }finally{
        if(task===openingState)openingState={error:'입력이 달라져 분석을 중단했어요.'};
        if(active()&&tab==='시작')render();
    }
}
function openingAction(a){
    if(a==='readOpening'){readOpening();return}
    if(a==='dropOpening'){openingState={};render();return}
    const {next,snapshot,chatLength}=openingState;
    openingState={};
    if(!next||s.start||tab!=='시작'||snapshot!==JSON.stringify(s)||ctx().chat.length!==chatLength){
        render();return tell('입력이 바뀌어 적용하지 않았어요. 다시 읽어 주세요.');
    }
    s=next;
    day=dateOf(s.now);month=day.slice(0,7);
    if(a==='useOpening'){s.start=true;tab='인물'}
    commit();
}
const unit52=()=>s.unit || c.unit;
const rate52=()=>s.unit ? (s.unitRate||0) : c.rate;
function missing52(p){
    if(!p||s.lastId==null||!c.relations)return [];
    if(p.reported)return fields.filter(k=>!p.reported.includes(k)&&!Object.hasOwn(p.delta||{},k));
    const data=parse(ctx().chat[s.lastId]?.mes||'').data;
    const who=s.names[s.persons.indexOf(p)];
    const received=new Set(Object.keys(p.delta||{}));
    for(const entry of personChanges(data.people)){
        if(sameName(s,entry.name)===who)for(const k of fields)if(Number.isFinite(entry[k]))received.add(k);
    }
    return fields.filter(k=>!received.has(k));
}
function recoveryPanel(p){
    const missing=missing52(p);
    if(!missing.length)return '';
    const labels=['호감','신뢰','내 호감','내 신뢰'];
    return '<div class=mx-repair><b>마지막 답에서 빠진 값</b><p>'+missing.map(k=>labels[fields.indexOf(k)]).join(' · ')+'</p><small>직전 입력과 답변에서 변화량을 다시 추정해요. 확인 전에는 저장하지 않아요.</small>'+b('repair11',tray.pending?'분석 중…':'누락 수치 복구 · AI 1회',true)+'</div>';
}

function load() {
    openingState={};
    resetPanels();
    conPick.clear();
    clearQueue();
    translations.clear();
    undoInput = null;
    helper = {};
    welcome = false;
    c = {
        ...structuredClone(defaults),
        ...ctx().extensionSettings[key]
    };
    activeChat = idOf();
    fold = !!c.folded;
    const saved = ctx().chatMetadata?.[key];
    s = {
        ...initial(),
        ...structuredClone(saved || {})
    };
    if (!saved)
        s.cash = Number(c.startCash) || 0;
    tidyState(s);
    seedAll(true);
    history59=structuredClone(ctx().chatMetadata?.[historyKey]||[]);
    const last=ctx().chat[s.lastId];
    if(!history59.length && s.before && last && !last.is_user && s.got===tokenOf(s.lastId,last))
        record(history59,s.lastId,last,checkpoint(s.before));
    editing = 0;
    if (!c.rev) {
        c.holidays = true;
        c.rev = 1;
    }
    if (c.rev < 2) {
        // 0.4.0 : 수치 이름을 그대로 AI에 보내고, 관계 난이도는 세 단계로
        if (c.labels[0] === 'H')
            c.labels[0] = '체력';
        if (c.labels[1] === 'M')
            c.labels[1] = '기분';
        if (c.difficulty === '기존')
            c.difficulty = '보통';
        c.rev = 2;
        config();
    }
    if (c.rev < 3) {
        // 0.5.4 : 사칭 · 내 말 다듬기 · 살구빛 편지를 롤플 방식 세 가지로 합친다
        if (!c.cai && c.imp !== '전부')
            c.imp = '없음';
        c.literary = false;
        c.rev = 3;
        config();
    }
    if (!s.names.length && ctx().characterId != null)
        addPerson(s, ctx().name2);
    person = s.names.length ? 0 : -1;
    tab = s.start ? '인물' : '시작';
    more = false;
    editor = false;
    plus = false;
    ooc = false;
    dice = lastRoll62 = 0;
    pass = false;
    prev = null;
    turn = null;
    note = '';
    month = dateOf(s.now).slice(0, 7);
    day = dateOf(s.now);
    clear();
    render();
    decorate();
    if(active() && s.start && !history59.length && s.lastId>=ctx().chat.length)
        tell('이전 버전에서 삭제한 답의 수치가 남아 있어요. 고양이 → 남은 대화로 수치 재계산에서 확인하세요.');
}
const current = () => person < 0 ? s.me : s.persons[person] || s.me;
const name = () => person < 0 ? '나' : s.names[person] || '나';

function remember(reason) {
    prev = structuredClone(s);
    s.trail = [
        reason,
        ...s.trail
    ].slice(0, 8);
}

function clear() {
    ctx().setExtensionPrompt(key, '', 1, 1, false, 0);
}
// 최근 몇 개의 글과 지금 입력창 : 이 안에 이름이 나온 인물만 상태를 보낸다
const recentText = () => [...(ctx().chat || []).slice(-6).map(x => x?.mes || ''), $('send_textarea')?.value || ''].join('\n');
const hint = () => moreHint();

function commit() {
    persist();
    render();
}
const fileURL = n => new URL('./' + n, import.meta.url).href;
const paths = {
    plus: 'M5 12H19M12 5V19',
    tr: 'M2 5H14M8 2V5M12 5Q11 13 3 16M5 8Q6 11 11 14M12 21L17 9L22 21M14 17H20',
    wallet: 'M19 8V4L5 6Q3 6 3 9V18Q3 20 5 20H20V9H5M21 12H16A2 2 0 0 0 16 16H21Z',
    wear: 'M8 4Q12 10 16 4L22 7L20 12L17 11V20H7V11L4 12L2 7Z',
    bag: 'M9 5Q12 0 15 5M5 19V10A7 6 0 0 1 19 10V19Q19 21 17 21H7Q5 21 5 19M8 17V13H16V17M10 9H14',
    heart: 'M12 20C-6 8 7 0 12 8C17 0 30 8 12 20Z',
    trust: 'M12 2L20 6V12Q20 18 12 22Q4 18 4 12V6ZM8 12L11 15L16 9',
    leaf: 'M12 21V14Q12 5 21 5Q21 14 12 14Q11 7 3 8Q4 15 12 15',
    panel: 'M5 4H19Q21 4 21 6V18Q21 20 19 20H5Q3 20 3 18V6Q3 4 5 4ZM14 4V20M10 10L8 12L10 14',
    dice: 'M4 7L12 2L20 7V17L12 22L4 17ZM4 7L12 12L20 7M12 12V22M8 13V14M16 15V16M12 6.5V7',
    close: 'M6 6L18 18M6 18L18 6',
    back: 'M15 5L8 12L15 19',
    unlock: 'M7 11H17Q19 11 19 13V18Q19 20 17 20H7Q5 20 5 18V13Q5 11 7 11ZM8 11V8A4 4 0 0 1 15.5 6M12 14.5V16.5',
    pen: 'M5 19L6 15L15.5 5.5A2 2 0 0 1 18.5 8.5L9 18ZM13.5 7.5L16.5 10.5',
    eye: 'M2.5 12Q7 5.5 12 5.5T21.5 12Q17 18.5 12 18.5T2.5 12M12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9',
    bell: 'M6 17V11A6 6 0 0 1 18 11V17L20 18H4ZM10 21H14',
    lock: 'M7 11H17Q19 11 19 13V18Q19 20 17 20H7Q5 20 5 18V13Q5 11 7 11ZM8 11V8A4 4 0 0 1 16 8V11M12 14.5V16.5',
    flag: 'M6 21V4M6 5H18L15.5 9L18 13H6',
    key: 'M14 10A4 4 0 1 0 10 14A4 4 0 0 0 14 10M13 13L20 20M17 17L19 15',
    chat: 'M5 5H19Q21 5 21 7V15Q21 17 19 17H11L6 21V17H5Q3 17 3 15V7Q3 5 5 5Z',
    note: 'M5 4H19V14L14 20H5ZM19 14H14V20M8.5 8.5H15.5M8.5 12H12',
    star: 'M12 3Q13 11 21 12Q13 13 12 21Q11 13 3 12Q11 11 12 3'
};
const icon = k => '<svg class="mx-i mx-' + k + '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[k] + '"/></svg>';
const ib = (a, k, title, txt = '') => '<button type="button" data-act="' + a + '" aria-label="' + esc(title) + '" title="' + esc(title) + '">' + icon(k) + esc(txt) + '</button>';

function sky() {
    const t = new Date(s.now * 60000), h = t.getUTCHours(), night = h < 6 || h >= 19, w = localWeather(s.weather), snow = /눈|snow/i.test(w), rain = /비|소나기|장마|rain|storm/i.test(w) && !snow, cloud = rain || snow || /흐|구름|안개|cloud|fog/i.test(w), tone = night ? 'night' : h >= 16 ? 'sunset' : 'day';
    const art = '<svg class="mx-weather" viewBox="0 0 100 52" aria-hidden="true">' + (night ? '<path fill="#fff5cd" d="M68 6a13 13 0 1 0 14 17Q66 23 68 6"/><path stroke="#fff" d="M32 11h6m-3-3v6m52 0h4m-2-2v4"/>' : '<circle cx="66" cy="19" r="13" fill="#ffda83"/><circle cx="66" cy="19" r="17" fill="#ffdc82" opacity=".24"/>') + '<path fill="white" opacity="' + (cloud ? '.94' : '.58') + '" d="M14 34q-7-10 8-11q8-18 23-6q10-4 15 6q14 0 10 11Z"/>' + (rain ? '<path stroke="#6585af" stroke-width="2" stroke-linecap="round" d="M22 38l-3 6m15-5l-3 6m16-7l-3 6m15-5l-3 6"/>' : snow ? '<g fill="white"><circle cx="21" cy="40" r="2"/><circle cx="37" cy="45" r="2"/><circle cx="55" cy="40" r="2"/></g>' : '') + '</svg>';
    return '<div class="sp-sky ' + tone + (rain ? ' rainy' : snow ? ' snowy' : '') + '">' + art + b('달력', t.getUTCMonth() + 1 + '월 ' + t.getUTCDate() + '일 ' + '일월화수목금토'[t.getUTCDay()]) + '<strong>' + fmt(s.now) + '</strong><span>' + esc([
        w
    ].filter(Boolean).join(' · ')) + '</span>' + ib('fold', 'close', '접기') + (s.place ? b('route','⌖ '+s.place) : '') + '</div>';
}
// ── 알림과 도우미 고양이 ──
let alertTimer;

function notifyMX(t) {
    let el = $('mx-toast');
    if (!el) {
        el = element('mx-toast');
        el.setAttribute('role', 'status');
        document.body.append(el);
    }
    el.textContent = t;
    el.hidden = false;
    clearTimeout(alertTimer);
    alertTimer = setTimeout(() => el.hidden = true, 2400);
}
let welcome = false, helper = {}, editing = 0, keepForm = true;
const mascot = f => '<img class="mx-cat" src="' + fileURL('mascot_' + f + '.webp') + '" alt="미트볼 고양이">';
// 미트볼콘 : 빈 자리와 안내 화면에 무작위로 하나씩 (대화를 바꿀 때까지는 같은 그림)
const CONS = [
    'hi', 'heart', 'blanket', 'box', 'focus', 'gasp', 'groom', 'pray', 'proud', 'roll', 'sad', 'sulk', 'tongue', 'blank'
].map(n => 'meatcon/' + n + '.webp').concat(['happy', 'idle', 'party', 'sad', 'sleep', 'surprise', 'think'].map(n => 'mascot_' + n + '.webp'));
const conPick = new Map();
const con = (slot, cls = '') => {
    if (!conPick.has(slot))
        conPick.set(slot, CONS[Math.floor(Math.random() * CONS.length)]);
    return '<img class="mx-con ' + cls + '" src="' + fileURL(conPick.get(slot)) + '" alt="" draggable="false">';
};
const keys = {
    now: '시간',
    cash: '잔액',
    place: '장소',
    weather: '날씨',
    stage: '관계',
    like: '상대 호감',
    trust: '상대 신뢰',
    mine: '내 호감',
    faith: '내 신뢰',
    wear: '차림새',
    hp: '체력',
    mood: '기분'
};

function catPanel() {
    const {msg, waiting, items = [], notes = []} = helper;
    return '<div class="mx-help"><div>' + mascot(waiting ? 'think' : helper.face || 'idle') + '<p>' + esc(waiting ? '생각하고 있어…' : msg || '뭘 도와줄까? 바꾸고 싶은 걸 말해 줘. 적용 전에 보여줄게.') + '</p></div>' + items.map(([k, v], i) => '<label>' + keys[k] + ' → ' + esc(k === 'now' ? longDate(dateOf(v)) + ' ' + fmt(v) : v) + '<input type="checkbox" data-edit="' + i + '" checked></label>').join('') + (items.length ? row(b('applyHelp', '선택 적용'), b('cancelHelp', '취소')) : '') + (notes.length ? '<ul>' + notes.map(x => '<li>' + esc(x.text) + (x.at != null ? b('jump:' + x.at, '#' + x.at) : '') + '</li>').join('') + '</ul>' : '') + '<textarea id="mx-ask" rows="2" placeholder="예) 지금 토요일 아침이야 / 틀린 거 있었어?"></textarea>' + row(b('help', '질문 · 변경 요청'), b('undo', '되돌리기')) + '<small>시간·수치·장소 고치기와 오류 확인은 무료 · AI 연결은 확인 후 1회</small></div>';
}
// '지금 토요일 아침이야', '날짜 12월 20일로' 같은 말만 시간으로 읽는다

function readTime(q) {
    if (!/날짜|시간|시각|지금|오늘은/.test(q) || /잔액|체력|기분|장소|날씨|관계|차림새/.test(q))
        return null;
    const text = q.replace(/오늘은|지금은|지금|날짜|시간(?!\s*(?:뒤|후))|시각/g, ' '), clock = parseClock(text), today = toMin(dateOf(s.now));
    let hit = parseWhen(text, s.now)?.date;
    const wd = text.match(/([일월화수목금토])요일/);
    if (wd && !/다음|뒤|후/.test(text))
        hit = dateOf(today + [
            0,
            -1,
            1,
            -2,
            2,
            -3,
            3
        ].find(n => '일월화수목금토'[new Date((today + n * DAY) * 60000).getUTCDay()] === wd[1]) * DAY);
    if (!hit && clock == null)
        return null;
    return (hit ? toMin(hit) : today) + (clock ?? s.now - today);
}

async function ask() {
    const q = $('mx-ask').value.trim().slice(0, 700);
    if (!q || busy || turn && !turn.done)
        return;
    const p = current(), id = activeChat, who = name(), values = Object.fromEntries(Object.keys(keys).filter(k => k !== 'now').map(k => [
            k,
            Object.hasOwn(s, k) ? s[k] : k === 'mood' ? moodOf(p, s.now) : p[k]
        ]));
    if (/오류|틀린|잘못|문제/.test(q) && /뭐|무엇|있|알려|말해|목록|[?？]/.test(q)) {
        const n = s.issues.length;
        helper = {
            msg: n ? '기억해 둔 게 ' + n + '개 있어.' : '아직 기억해 둔 오류가 없어.',
            face: n ? 'think' : 'happy',
            notes: [...s.issues].reverse()
        };
        render();
        return;
    }
    const time = readTime(q);
    if (time != null) {
        helper = {
            items: [[
                    'now',
                    time
                ]],
            who,
            msg: '이야기 시간을 이렇게 맞출까? 마지막으로 시간이 넘어간 뒤에 ‘사흘 뒤’처럼 적힌 일정도 같이 옮길게.',
            face: 'think'
        };
        render();
        return;
    }
    let data = {}, m = q.match(/^(잔액|지갑|체력|기분|장소|날씨|관계|차림새)(?:을|를|은|는)?[ :]*(.+?)(?:으로|로)?(?: 바꿔.*| 변경.*)?$/);
    if (m) {
        const k = Object.keys(keys).find(k => keys[k] === m[1]) || 'cash', v = m[2].replace(/,/g, '').replace(/원$/, '');
        if (typeof values[k] === 'string' && !/[?？]/.test(v) && v.length < 40 && !v.includes(' '))
            data[k] = v;
        else if (/^-?\d+만?$/.test(v))
            data[k] = parseInt(v) * (v.endsWith('만') ? 10000 : 1);
    }
    let msg = '이렇게 바꿀까?';
    if (!Object.keys(data).length) {
        if (!confirm('보조 AI에 1회 요청해요. 대화 기록은 빼고 지금 수치와 질문만 보내요. 계속할까요?'))
            return;
        const h = helper = { waiting: true };
        busy = true;
        render();
        try {
            // 채팅 기록을 통째로 보내지 않도록 짧은 단독 요청으로 부른다
            const out = String(await sideRaw({
                systemPrompt: 'You are a small helper inside a roleplay state tracker. Answer the request briefly, plainly and kindly in Korean, without flattery. Propose only the changes the user clearly asked for, as final values, using these keys: ' + Object.keys(values).join(', ') + '. Return JSON only: {"say":"answer in Korean","edits":{"key":value}}.',
                prompt: 'Character: ' + who + '\nCurrent values: ' + JSON.stringify(values) + '\nRequest: ' + q,
                trimNames: false
            }) ?? '');
            const r = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
            data = r.edits || {};
            msg = cut(r.say, 450) || msg;
        } catch {
            msg = '응답을 읽지 못했어. 변경한 건 없어.';
            data = {};
        } finally {
            busy = false;
            h.waiting = false;
        }
        if (id !== idOf() || helper !== h || who !== name())
            return;
    }
    const items = Object.entries(data).filter(([k, v]) => k !== 'now' && Object.hasOwn(keys, k) && typeof v === typeof values[k] && (typeof v === 'string' || Number.isFinite(v)) && !(person < 0 && [
        ...fields,
        'stage'
    ].includes(k))).map(([k, v]) => [
        k,
        typeof v === 'string' ? cut(v) : k === 'cash' ? Math.round(v) : clamp(v, fields.includes(k) ? -100 : 0, 100)
    ]);
    helper = {
        items,
        msg,
        who,
        face: items.length ? 'think' : 'idle'
    };
    render();
}

function applyHelp() {
    if (helper.who !== name())
        return;
    const list = helper.items.filter((_, i) => root.querySelector('[data-edit="' + i + '"]')?.checked);
    if (!list.length)
        return;
    remember('도우미');
    for (let [k, v] of list) {
        if (k === 'mood')
            v = clamp(v - moodOf(current(), s.now) + current().mood, -100, 200);
        if (k === 'now') {
            shiftTime(s, v - s.now, s.times.findLast(x => x.at != null)?.at ?? null);
            issue(s, '시간을 ' + longDate(dateOf(v)) + ' ' + fmt(v) + '로 바로잡았어요');
            month = dateOf(v).slice(0, 7);
            day = dateOf(v);
            continue;
        }
        const p = Object.hasOwn(s, k) ? s : current();
        if (fields.includes(k)) {
            p.delta[k] = v - p[k];
            p.why[k] = '도우미로 직접 변경';
        }
        p[k] = v;
    }
    helper = {
        msg: list.length + '개 바꿨어.',
        face: 'happy'
    };
    commit();
}

// ── 실리태번 왼쪽 메뉴 ──
function initPanels() {
    const sh = $('sheld'), holder = $('top-settings-holder');
    if (!sh || !holder)
        return;
    const bounds = () => {
        const r = sh.getBoundingClientRect();
        for (const k of [
                'left',
                'width',
                'top',
                'height'
            ])
            holder.style.setProperty('--mx-box-' + k, r[k] + 'px');
    };
    new ResizeObserver(bounds).observe(sh);
    window.addEventListener('resize', bounds);
    bounds();
    for (const d of holder.querySelectorAll(':scope > .drawer > .drawer-content')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mx-full';
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/></svg>';
        const restore = () => {
            d.classList.remove('mx-large');
            btn.title = '전체화면 · 채팅 영역';
            btn.setAttribute('aria-label', btn.title);
            btn.setAttribute('aria-pressed', 'false');
        };
        restore();
        btn.onclick = e => {
            e.preventDefault();
            e.stopPropagation();
            bounds();
            if (d.classList.contains('mx-large'))
                restore();
            else {
                d.classList.add('mx-large');
                btn.title = '왼쪽으로 복원';
                btn.setAttribute('aria-label', btn.title);
                btn.setAttribute('aria-pressed', 'true');
            }
        };
        d.prepend(btn);
        new MutationObserver(() => {
            if (d.classList.contains('closedDrawer') && d.classList.contains('mx-large'))
                restore();
        }).observe(d, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
}

function toolrow() {
    const input = $('send_textarea');
    if (buttons.nextElementSibling !== input)
        input.before(buttons);
    if (translator.previousElementSibling !== input)
        input.after(translator);
    buttons.innerHTML = ib('plus', 'plus', '내 상태 · 작가 노트 · 장면 지시 · OOC') + (c.independentPhone!==false && s.names.length ? b('phone11','✉'+(unread11()?' '+unread11():''),phoneBox.open,'연락') : '');
    buttons.querySelector('button').classList.toggle('active', !!plus || ooc || !!s.pulse || !!s.skipNext);
    translator.innerHTML = ib('tr', 'tr', '입력 번역' + (paid() ? ' · AI 1회' : ''));
    bar.hidden = false;
}

// ── 첫 화면 (상태창) ──
const left = n => n >= 1440 ? Math.round(n / 1440) + '일 남음' : n >= 60 ? Math.round(n / 60) + '시간 남음' : Math.ceil(n) + '분 남음';

const tray={item:0,slot:0,reverse:false,pick:[],who:0,call:false,epoch:0};
const phoneBox=document.createElement('dialog');
phoneBox.id='mx11phone';
document.body.append(phoneBox);
phoneBox.addEventListener('close',()=>{try{if(active())toolrow()}catch{}});
function resetPanels(){
    phoneBox.close();
    phoneBox.replaceChildren();
    Object.assign(tray,{item:0,slot:0,reverse:false,pick:[],who:0,call:false,epoch:tray.epoch+1,pending:false});
}
function localWeather(v){
    const words={overcast:'흐림',cloudy:'구름 많음',cold:'추움',chilly:'쌀쌀함',sunny:'맑음',clear:'맑음',warm:'따뜻함',hot:'더움',rain:'비',rainy:'비',snow:'눈',snowy:'눈',windy:'바람',cool:'서늘함',foggy:'안개',partly:'약간',light:'가벼운',heavy:'강한',humid:'습함',dry:'건조함',stormy:'폭풍',drizzle:'이슬비',mild:'온화함'};
    return String(v||'').replace(/[a-z]+/gi,w=>Object.hasOwn(words,w.toLowerCase())?words[w.toLowerCase()]:w);
}
function formatChange(p,k){
    const d=p.delta?.[k];
    return d?'<span class="change60 '+(d>0?'gain':'loss')+'">'+(d>0?'↑':'↓')+Math.abs(d)+'</span>':'';
}
function deltaText(p,k){
    const d=p.delta?.[k];
    return d ? (d>0?'+':'')+d : p.reported?.includes(k)||(!p.reported&&s.lastId!=null&&!missing52(p).includes(k))?'±0':'—';
}
function bubble57(p,who=person){
    if(!c.thought)return '';
    const own=who<0,act=own?'self57':'thought',view=own&&s.pulse?.emotion?s.pulse:p;
    const text=own?(s.pulse?.thought||s.me.localThought):p.thought;
    if(!c.pixel)return text?.trim()?'<button class="mx57 thought" data-act="'+act+'">'+esc(text)+'</button>':'';
    const i=emotion(view),l=view.intensity||1;
    return '<button class="mx57 pixel" aria-label="'+(own?'내 상태':'표정')+' · '+levelName(i,l)+'" data-act="'+act+'">'+face(i,l)+'</button>';
}
// 상태판 기분 : 심즈 무드렛처럼 네모 타일, 누르면 카드 (기분 이름 +세기 · (이유) · 설명)
const MOOD_SAY=['마음이 편안해요.','마음이 상대에게 쏠려 있어요.','무언가에 푹 빠져 있어요.','마음이 불편해요.','몸 상태가 신경 쓰여요.'];
function stageMood(p,who=person){
    const own=who<0,view=own&&s.pulse?.emotion?s.pulse:p;
    const i=emotion(view),l=view.intensity||1,d=own?0:Number(p.delta?.mood)||0;
    const why=own?'':String(p.why?.mood||p.why?.like||p.why?.trust||'').trim();
    const text=String(own?(s.pulse?.thought||s.me.localThought||''):p.thought||'').trim();
    const tile=size=>'<i class=mx-tile style="--tile:'+tint(i)+'">'+face(i,l).replace('width="24" height="24"','width="'+size+'" height="'+size+'"')+'</i>';
    const card='<span class=mx-card>'+tile(26)+'<span><b>'+esc(levelName(i,l))+(d?' '+(d>0?'+':'')+d:'')+'</b>'+(why?'<em>('+esc(why)+')</em>':'')+'<small>'+MOOD_SAY[Math.floor(i/8)]+'</small></span></span>';
    return '<div class="mx-moods"><button type=button class=mx-ml data-act="mood" aria-label="'+esc(levelName(i,l))+'">'+tile(20)+card+'</button></div>'+(c.thought&&text?'<button type=button class=mx-think data-act="'+(own?'self57':'thought')+'">'+esc(text)+'</button>':'');
}
function showAffinity60(){
    const who=$('who57'),output=$('score57'),preview=$('affinity60');
    if(!who||!output||!preview)return;
    const n=s.persons[s.names.indexOf(who.value)]?.mine||0;
    preview.textContent=n+' → '+clamp(n+Number(output.value),-100,100);
}
function self57(){
    const v=s.pulse||{}, who=v.target||s.names[person<0?s.last||0:person]||s.names[0];
    return '<div class=self57><header><b>♡ 내 상태</b><small>다음 이야기 한 번만</small>'+b('plus','닫기')+'</header>'+picker(v)+'<div class=heart57><select id=who57 aria-label="호감 대상">'+s.names.map(n=>'<option '+(who===n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><b>♡ 내 호감<small id=affinity60></small></b>'+b('step57:-1','−')+'<output id=score57>'+(v.change||0)+'</output>'+b('step57:1','＋')+'</div><textarea maxlength=240 rows=2 id=mind57 placeholder="말로 꺼내지 않은 내 속마음…">'+esc(v.thought||'')+'</textarea><footer>'+b('clear57','비우기')+b('set57','다음 답에 전달',true)+'</footer></div>';
}

function pet(image){
    return c.assistant?'<img class=mx11pet alt="" src="'+esc(fileURL('meatcon/'+image+'.webp'))+'">':'';
}
const mxMeter=(n,color)=>'<div class=mx11meter><div style="width:'+clamp(n,0,100)+'%;background:'+color+'"></div></div>';
const mxLine=(a,v)=>'<div class=mx11line><b>'+esc(a)+'</b><span>'+esc(v)+'</span></div>';
function sceneCard(){
    return '<div class="mx11card sky11">'+fmt(s.now)+' · '+esc(localWeather(s.weather))+'<strong>'+esc(s.place||'장소 미정')+'</strong>'+b('route','동선')+(c.music?b('music11','♫ 추천곡'):'')+'</div>';
}
function partsPanel(p,body,key='p.'){
    const field=body?'body':'wear',raw=p[field]||'';
    const items=raw.split(/[,，;·\n/]+/).map(t=>t.trim()).filter(Boolean);
    const idx=Math.min(tray.slot,Math.max(0,items.length-1)),part=items[idx]||'';
    const pos=body?(/머리|얼굴|눈|head|face/i.test(part)?[45,17]:/팔|손|hand|arm/i.test(part)?[15,79]:/무릎|다리|발|knee|leg|foot/i.test(part)?[55,117]:/가슴|배|등|chest/i.test(part)?[45,57]:null):(/바지|하의|치마|pants|skirt/i.test(part)?[69,126]:/신발|부츠|구두|shoe|boot/i.test(part)?[76,155]:/코트|재킷|coat|jacket/i.test(part)?[22,57]:/상의|셔츠|티셔츠|shirt/i.test(part)?[55,65]:null);
    const svg=body?'<svg viewBox="0 0 90 160"><g fill="#a6cbc5" stroke="#558d86"><circle cx="45" cy="17" r="13"/><path d="M38 31 22 38 8 86l9 4 14-34 2 26-6 66h13l5-54 5 54h13l-6-66 2-26 14 34 9-4-14-48-16-7Z"/></g>':'<svg viewBox="0 0 110 170"><path fill="none" stroke="#935f5e" stroke-width="2" d="M49 12a6 6 0 1 1 8 6v5L16 39h80L57 23"/><path fill="#263d5e" d="M32 84h46l6 67H61l-6-46-6 46H26Z"/><path fill="#506986" d="M36 28l19 12 19-12 5 67H31Z"/><path fill="#443944" d="M36 27 15 38 4 99l15 4 9-38-4 52 21 4 4-68ZM74 27l21 11 11 61-15 4-9-38 4 52-21 4-4-68Z"/><path fill="#312c31" d="M27 152h22v10H18q0-8 9-10M61 152h22q9 2 9 10H61Z"/>';
    return '<div class=mx11split><div class="'+(body?'mx11body':'mx11coat')+'">'+svg+(pos?'<circle cx="'+pos[0]+'" cy="'+pos[1]+'" r="7" fill="#ca5575" stroke="white" stroke-width="2"/>':'')+'</svg></div><div>'+(body&&c.stats?mxLine(c.labels[0],p.hp)+mxMeter(p.hp,'#df7892'):'')+(items.map((v,i)=>b('part11:'+i,v,i===idx)).join('')||'아직 기록이 없어요.')+'</div></div>'+input(body?'몸 상태':'차림새',key+field,raw);
}
function inline(){
    const p=current(),other=s.persons[person<0?s.last||0:person]||s.persons[0];
    let html='';
    switch(note){
    case 'wallet':
        html='<div class=mx11card>'+pet('proud')+'내 잔액<strong>'+esc(s.cash.toLocaleString()+unit52())+'</strong>'+esc(dateOf(s.now))+'</div><div class=mx11receipt>'+([...s.ledger].reverse().slice(0,6).map(x=>mxLine(dateOf(x.t).slice(5)+' '+(x.m||'거래'),(x.v>0?'+':'')+x.v.toLocaleString()+unit52())).join('')||'최근 거래 없음')+'</div><details><summary>잔액·화폐 수정</summary>'+walletSettings()+'</details>';break;
    case 'bag': {
        const all=s.bag.map(v=>bagItem(v)),idx=Math.min(tray.item,all.length-1),it=all[idx];
        html=pet('box')+'<div class=mx11grid>'+all.map((v,i)=>'<button data-act="pick11:'+i+'" class="'+(idx===i?'active':'')+'"><strong>'+(/열쇠|key/i.test(v.n)?'⚿':/음료|차$|커피|coffee/i.test(v.n)?'☕':/책|book/i.test(v.n)?'📖':/약|붕대|거즈/.test(v.n)?'✚':/옷|셔츠|코트/.test(v.n)?'👕':'📦')+'</strong>'+esc(v.n)+' ×'+v.q+'</button>').join('')+'</div>'+(it?mxLine(it.n,it.d||'설명 없음')+row(b('plusItem:'+idx,'＋'),b('drop:'+idx,it.q>1?'−':'제거')):'가방이 비어 있어요.')+row('<input id=sp-item maxlength=60 placeholder="물건 이름 · 설명"><input type=number id=sp-num min=1 value=1 aria-label="수량">',b('additem','추가'));break;
    }
    // 지갑 · 가방 · 차림새는 어느 인물을 보고 있든 언제나 내 것
    case 'wear':html=partsPanel(s.me,false,'me.')+b('health','몸 상태');break;
    case 'health':
        html=partsPanel(p,true)+(c.moods?mxLine(c.labels[1],moodOf(p,s.now))+mxMeter(moodOf(p,s.now),'#619ec7'):'')+b('edit','세부 수치 수정');break;
    case 'relation':
        if(other){
            const n=s.names[s.persons.indexOf(other)];
            html='<div class=mx11pair>'+esc(n)+'　♡　'+esc(persona())+'<strong>'+esc(other.stage||'관계 미정')+'</strong></div>'+row(b('dir11:0',n+' → 나',!tray.reverse),b('dir11:1','나 → '+n,tray.reverse))+fields.slice(tray.reverse?2:0,tray.reverse?4:2).map((k,i)=>mxLine(i?'신뢰':'호감',other[k]+'  '+deltaText(other,k))+mxMeter((other[k]+100)/2,i?'#649fc7':'#cd6481')+(other.delta[k]?'<small>'+esc(other.why[k])+'</small>':'')).join('')+'<small>−100 ~ 100 · — 미수신 · ±0 변화 없음</small>'+touchPanel(n)+recoveryPanel(other)+b('edit','관계 수정');
        }break;
    case 'route':html='<div class=mx11route>'+[...(s.recentPlaces||[]),s.place||'장소 미정'].map(v=>'<span>'+esc(v)+'</span>').join('↓')+'</div>';break;
    case 'music11':html='<div class=mx11track><i></i><div>♫ 추천 음악<strong>'+esc(s.song||'아직 추천곡이 없어요.')+'</strong></div></div>'+b('song11','곡 추천받기 · AI 1회');break;
    case 'cat':html=b('recount59','남은 대화로 수치 재계산 · 무료')+(person>=0?recoveryPanel(p):'')+mxLine(name()+' · 호감 / 신뢰',deltaText(p,'like')+' / '+deltaText(p,'trust'))+'<small>— 미수신 · ±0 변화 없음</small>'+catPanel();break;
    default:return '';
    }
    return '<div class=mx11panel><header>'+(note==='health'?esc(name())+' · ':'')+esc(({wallet:'내 지갑',bag:'내 가방',wear:'내 차림새',health:'몸과 기분',relation:'관계',route:'동선',music11:'추천곡',cat:'도우미'})[note])+b('close11','×')+'</header>'+html+'</div>';
}
function patchTray(){
    const panel=$('sp-inline');
    if(panel)panel.innerHTML=inline();
}
function togglePanel(a){
    const homeView=tab==='인물';
    note=note===a?'':a;
    tray.slot=0;
    if(homeView)patchTray();
    else{tab='인물';render()}
}
function panelAction(a,k,i,el){
    if(['health','route','music11','relation','close11'].includes(a))togglePanel(a==='close11'?'':a);
    else if(a==='part11'){tray.slot=i;patchTray()}
    else if(a==='pick11'){tray.item=i;patchTray()}
    else if(a==='dir11'){tray.reverse=!!i;patchTray()}
    else if(a==='phone11'){openPhone();toolrow()}
    else if(a==='song11')askPanel('music');
    else if(a==='repair11')repair11();
    else if(a==='recount59')recount59();
    else if(a==='touchUndo11'||a==='touchCaught11'){
        remember(a==='touchUndo11'?'몰래 한 것 되돌리기':'들켰다고 하기');
        if((a==='touchUndo11'?undoTouch:caughtTouch)(s,i)){commit();if(a==='touchCaught11')tell('😳 다음 답에서 반응해요.')}
    }
    else return false;
    return true;
}
async function repair11(){
    if(tray.pending||!active())return;
    const epoch=tray.epoch,id=s.lastId,msg=ctx().chat[id];
    const idx=person<0?(s.last||0):person,p=s.persons[idx],who=s.names[idx];
    if(!msg||msg.is_user)return tell('분석할 답변이 없어요.');
    const missing=missing52(p);
    if(!missing.length)return;
    const source=msg.mes, initialStats=JSON.stringify(p);
    tray.pending=true;
    tell('누락된 관계 변화만 확인 중이에요.');
    try{
        const result=await sideRaw({
            systemPrompt:'Evaluate the last exchange for the named character. Return JSON only with missing signed integer deltas -3..3. like,trust: character toward user; mine,faith: user toward character. Use 0 absent evidence. Include why in Korean. Never use totals.',
            prompt:JSON.stringify({character:who,user:persona(),missing,previous:cut(ctx().chat[id-1]?.mes,1200),reply:cut(parse(source).body,3500)}),trimNames:false
        });
        if(epoch!==tray.epoch||!active()||s.lastId!==id||s.persons[idx]!==p||JSON.stringify(p)!==initialStats||ctx().chat[id]?.mes!==source)return;
        const obj=JSON.parse(String(result).trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
        const values=missing.filter(k=>Number.isInteger(obj[k])&&Math.abs(obj[k])<=3&&!p.reported?.includes(k));
        if(!values.length)throw Error();
        const names={like:'호감',trust:'신뢰',mine:'내 호감',faith:'내 신뢰'};
        if(!confirm(who+' · 추정치\n'+values.map(k=>names[k]+' '+p[k]+' → '+clamp(p[k]+obj[k],-100,100)).join('\n')+'\n'+cut(obj.why,120)+'\n이 변화량을 적용할까요?'))return;
        remember('누락 수치 보완');
        p.reported??=fields.filter(k=>!missing.includes(k));
        p.delta??={};
        p.why??={};
        for(const k of values){
            const prev=p[k];
            p[k]=clamp(prev+obj[k],-100,100);
            p.delta[k]=p[k]-prev;
            p.why[k]='재평가 · '+cut(obj.why);
            (p.reported??=[]).push(k);
        }
        commit();
    }catch{if(epoch===tray.epoch)tell('수치를 읽지 못해 그대로 두었어요.')}
    finally{if(epoch===tray.epoch)tray.pending=false}
}
// 관계 창의 💌 : 연인이 몰래 한 것 최근 세 개와 들킴 · 되돌리기
function touchPanel(n){
    if(!c.touch||!lovers(s).includes(n))return '';
    const t=s.touch||{},log=(t.log||[]).map((x,i)=>[x,i]).filter(([x])=>x.who===n),last=log.at(-1),note=t.note?.who===n?t.note.t:'';
    if(!last&&!note)return '<small>💌 '+esc(n)+'만 내 폰을 몰래 만져요. 아직은 조용해요.</small>';
    return '<div class=mx11touch><b>💌 몰래 한 것</b>'+(note?'<p>📝 '+esc(note)+'</p>':'')+log.slice(-3).reverse().map(([x])=>mxLine(touchKinds[x.k].icon+' '+touchKinds[x.k].name,x.t+(x.undone?' · 되돌림':x.caught?' · 들킴':''))).join('')+(last&&!last[0].undone?row(last[0].caught?'':b('touchCaught11:'+last[1],'😳 들켰다고 하기'),b('touchUndo11:'+last[1],'되돌리기')):'')+'</div>';
}
function thread11(n){
    const meta=ctx().chatMetadata;
    const threads=meta.mx11Threads??=[];
    let t=threads.find(v=>v.name===n);
    if(!t){t={name:n,log:[],draft:''};threads.push(t)}
    return t;
}
// ── 연락 (오른쪽 메신저) ──
// 목록 → 대화방. 보낼 때마다 AI 1회, 본편 답에서 온 문자는 AI를 더 부르지 않는다.
// 이름 : 내가 바꾼 이름 > 연인이 몰래 바꾼 이름 > 원래 이름
const shown11=n=>thread11(n).nick||alias(s,n)||n;
const unread11=()=>(ctx().chatMetadata?.mx11Threads||[]).filter(t=>s.names.includes(t.name)).reduce((a,t)=>a+(t.unread||0),0);
// 특수 메시지 : [photo] [voice] [location] [gift] [money] (한국어 태그도 받는다)
const KIND11={photo:['📷','사진'],사진:['📷','사진'],voice:['🎤','음성 메시지'],음성:['🎤','음성 메시지'],location:['📍','위치'],위치:['📍','위치'],gift:['🎁','선물'],선물:['🎁','선물'],money:['💸','송금'],송금:['💸','송금']};
// 미트볼콘 이모티콘 : [이름, 화면 이름, AI에게 알려 줄 뜻, 그림]
const STICKERS=[['hi','안녕','waving hello','meatcon/hi'],['heart','하트','love, affection','meatcon/heart'],['happy','신남','excited, happy','mascot_happy'],['proud','뿌듯','proud, smug','meatcon/proud'],['tongue','메롱','teasing','meatcon/tongue'],['party','축하','celebrating','mascot_party'],['gasp','헉','shocked','meatcon/gasp'],['surprise','놀람','surprised','mascot_surprise'],['think','생각','thinking, hmm','mascot_think'],['focus','바빠','busy, focused','meatcon/focus'],['pray','부탁','please, begging','meatcon/pray'],['sad','슬픔','sad','meatcon/sad'],['sulk','삐짐','pouting, sulking','meatcon/sulk'],['blank','멍','speechless','meatcon/blank'],['roll','데굴','bored, rolling around','meatcon/roll'],['box','숨기','hiding, shy','meatcon/box'],['groom','단장','getting ready','meatcon/groom'],['blanket','이불','sleepy, cozy','meatcon/blanket'],['sleep','잘자','good night','mascot_sleep']];
// 무드렛 픽셀 표정 (상태창 표정과 같은 40개) : p-영어이름
const PIXEL_EN=['calm','happy','relaxed','lively','hopeful','proud','confident','relieved','flutter','love','playful','touched','shy','miss','jealous','lonely','focus','inspired','curious','surprised','confused','dazed','bored','eager','sad','angry','tense','anxious','scared','annoyed','flustered','hurt','tired','sleepy','hungry','sick','cold','hot','uneasy','full'];
const PIXELS=PIXEL_EN.map((e,i)=>['p-'+e,moodNames[i],e,null,i]);
const sticker11=k=>{const v=String(k||'').trim().toLowerCase();return STICKERS.find(x=>x[0]===v)||PIXELS.find(x=>x[0]===v)};
const stickerArt11=v=>v[3]?'<img alt="'+esc(v[1])+'" src="'+esc(fileURL(v[3]+'.webp'))+'" draggable="false">':'<span class=mx11pix role=img aria-label="'+esc(v[1])+'">'+face(v[4],2)+'</span>';
function kind11(text){
    const st=String(text||'').match(/^\[(?:sticker|이모티콘)\]\s*(\S+)/i);
    if(st&&sticker11(st[1]))return {k:['🌸','이모티콘'],sticker:sticker11(st[1]),body:''};
    const m=String(text||'').match(/^\[(photo|voice|location|gift|money|사진|음성|위치|선물|송금)\]\s*(.*)$/is);
    return m?{k:KIND11[m[1].toLowerCase()]||KIND11[m[1]],body:m[2]}:null;
}
const preview11=m=>{const x=kind11(m.text);return x?x.sticker?'(이모티콘) '+x.sticker[1]:x.k[0]+' '+(x.k[1]==='송금'?x.body:x.k[1]):m.text};
// 말풍선 : 누르면 아래에 고치기 · 지우기 · 다시 받기 · 복사 줄이 열린다. '여러 개 지우기'에서는 눌러서 고른다
function bubble11(m,i,log,fresh){
    const x=kind11(m.text),answered=m.me&&log.slice(i+1).some(v=>!v.me),last=i===log.length-1;
    const picking=Array.isArray(tray.pick11),picked=picking&&tray.pick11.includes(i);
    const act=tray.pending?'':picking?' data-act="pick11:'+i+'"':' data-act="sel11:'+i+'"';
    const cls='mx11msg '+(m.me?'out':'')+(x?.sticker?' mx11sticker':x?' rich':'')+(fresh?' new':'')+(picked?' picked':'')+(tray.sel11===i?' chosen':'');
    const stamp='<small>'+(m.me&&!answered&&!m.read?'<em>1</em> ':'')+esc(m.t!=null?fmt(m.t):String(m.at||'').slice(11))+(m.call?' · 통화':'')+(m.me&&m.read&&!answered?' · 읽음':'')+(m.story?' · 본편':'')+(m.edited?' · 고침':'')+'</small>';
    let html;
    if(tray.edit11===i)html='<div class="mx11msg mx11editing '+(m.me?'out':'')+'"><textarea data-edit11 rows=3 maxlength=900>'+esc(m.text)+'</textarea><div>'+b('save11:'+i,'저장')+b('cancel11','취소')+'</div></div>';
    else if(x?.sticker)html='<div class="'+cls+'"'+act+'>'+stickerArt11(x.sticker)+stamp+'</div>';
    else{
        const body=x?'<b class=mx11tag>'+x.k[0]+' '+esc(x.k[1])+'</b>'+(x.body?esc(x.k[1]==='송금'?Number(String(x.body).replace(/\D/g,'')).toLocaleString()+unit52():x.body):''):esc(m.text);
        html='<div class="'+cls+'"'+act+'>'+body+(m.react?'<i class=mx11react>'+esc(m.react)+'</i>':'')+stamp+'</div>';
    }
    const tools=tray.sel11===i&&tray.edit11!==i&&!picking?'<div class="mx11tools '+(m.me?'out':'')+'">'+(x?.sticker?'':b('edit11:'+i,'고치기'))+b('del11:'+i,'지우기')+(!m.me&&last?b('redo11','다시 받기'):'')+(x?.sticker?'':b('copy11:'+i,'복사'))+b('pickstart11:'+i,'여러 개')+'</div>':'';
    return html+tools+(m.plan?'<div class=mx11invite>'+esc(m.plan.join(' · '))+b('accept11:'+i,m.accepted?'달력 보기':'약속 수락')+'</div>':'');
}
function listView11(){
    const rows=s.names.map((n,i)=>{
        const t=thread11(n),m=t.log.at(-1);
        return '<button class=mx11row data-act="who11:'+i+'"><i>'+esc([...shown11(n)].find(ch=>/[\p{L}\p{N}]/u.test(ch))||'♡')+'</i><span><b>'+esc(shown11(n))+'</b><small>'+esc(m?cut(preview11(m),40):'대화를 시작해 보세요')+'</small></span>'+(t.unread?'<em>'+t.unread+'</em>':m?'<small>'+esc(m.t!=null?fmt(m.t):'')+'</small>':'')+'</button>';
    }).join('');
    return '<header><b>연락</b>'+b('exit11','×',false,'닫기')+'</header><div class=mx11list>'+rows+'</div><small>본편에서 온 문자도 여기에 쌓여요.</small>';
}
function chatView11(){
    const n=s.names[tray.who]||s.names[0],t=thread11(n),last=t.log.at(-1);
    if(t.unread){t.unread=0;ctx().saveMetadataDebounced();toolrow()}
    let day0='';
    // 새로 온 말만 톡 튀어나오게 : 이 방에서 지난번까지 그린 개수를 기억한다
    const seen=(tray.seen11??={})[n];
    const history=t.log.map((m,i)=>{
        const d=m.t!=null?dateOf(m.t):String(m.at||'').slice(0,10),sep=d!==day0?'<p class=mx11day>'+esc(d===dateOf(s.now)?'오늘':d.slice(5).replace('-','월 ')+'일')+'</p>':'';
        day0=d;
        return sep+bubble11(m,i,t.log,seen!=null&&i>=seen);
    }).join('');
    tray.seen11[n]=t.log.length;
    const waiting=last?.me&&!last.read;
    const plus=tray.plus11==='sticker'?'<div class=mx11stktabs>'+b('stktab11:0','미트볼콘',!tray.stkTab11)+b('stktab11:1','무드렛',!!tray.stkTab11)+'</div><div class="mx11stickers'+(tray.stkTab11?' pix':'')+'">'+(tray.stkTab11?PIXELS:STICKERS).map(v=>'<button type=button data-act="stk11:'+v[0]+'" title="'+esc(v[1])+'">'+stickerArt11(v)+'</button>').join('')+'</div>':tray.plus11?'<div class=mx11plus>'+b('att11:sticker','🌸 이모티콘')+b('att11:photo','📷 사진')+b('att11:location','📍 위치')+(c.money?b('att11:money','💸 송금'):'')+'</div>':'';
    return '<header>'+(s.names.length>1?b('list11','‹',false,'목록'):'')+'<b data-act="nick11" title="눌러서 이름 바꾸기">'+esc(shown11(n))+'</b>'+b('style11','말투',!!tray.style11||!!t.style,'문자 말투 메모')+b('call11',tray.call?'통화 끝':'📞',tray.call,'통화')+b('exit11','×',false,'닫기')+'</header>'+(tray.style11?'<textarea class=mx11style data-style11 maxlength=600 rows=3 placeholder="이 인물이 문자할 때 말투 (비우면 캐릭터 카드를 따라요)&#10;예) 반말, 짧게 끊어 말함, 걱정되면 오히려 퉁명스러움">'+esc(t.style||'')+'</textarea><textarea class=mx11style data-sum11 maxlength=400 rows=2 placeholder="이 인물이 꼭 기억할 것 (오래된 문자 대신)&#10;예) 지난주에 크게 싸우고 아직 화해 안 함">'+esc(t.sum||'')+'</textarea>':'')+(Array.isArray(tray.pick11)?'<div class=mx11pickbar><span>'+(tray.pick11.length<2?'첫 말과 끝 말을 고르면 사이도 골라져요':tray.pick11.length+'개 골랐어요')+'</span>'+(tray.pick11.length>=2&&Math.max(...tray.pick11)-Math.min(...tray.pick11)+1>tray.pick11.length?b('pickrange11','사이 모두'):'')+b('pickdel11','지우기')+b('pickx11','취소')+'</div>':'')+'<div class=mx11log>'+(history||'<small>아직 주고받은 연락이 없어요.</small>')+(tray.pending?'<p class=mx11typing>'+esc(shown11(n))+' 입력 중…</p>':'')+'</div>'+(tray.err11?'<small class=mx11err>'+esc(tray.err11)+'</small>':'')+plus+'<div class=mx11write>'+(tray.call?'':b('plus11','＋',tray.plus11,'사진 · 위치 · 송금'))+'<textarea maxlength=1200 rows=2 placeholder="'+(tray.call?'할 말':'메시지')+'"></textarea>'+b('send11',tray.pending?'…':'보내기')+'</div><footer>'+b(waiting?'reply11':'first11',waiting?'답장 받기':'먼저 연락 받기')+'<small>보낼 때마다 AI 1회</small></footer>';
}
function showPhone(screen){
    if(!active()||!s.names.length)return tell('장면에서 인물을 먼저 추가해 주세요.');
    if(screen)tray.screen=screen;
    phoneBox.innerHTML=tray.screen==='list'?listView11():chatView11();
    const area=phoneBox.querySelector('.mx11write textarea');
    if(area)area.value=thread11(s.names[tray.who]||s.names[0]).draft;
    if(!phoneBox.open)phoneBox.show();
    const log=phoneBox.querySelector('.mx11log');
    if(log)log.scrollTop=log.scrollHeight;
}
function openPhone(){
    tray.who=Math.max(0,person);
    const t=thread11(s.names[tray.who]||s.names[0]);
    if(phoneBox.open)return phoneBox.close();
    showPhone(s.names.length>1&&(unread11()>t.unread||!t.log.length&&unread11())?'list':s.names.length>1&&!t.log.length?'list':'chat');
}
phoneBox.addEventListener('input',e=>{
    if(active()&&e.target.matches('[data-sum11]')){
        thread11(s.names[tray.who]||s.names[0]).sum=e.target.value.slice(0,400);
        ctx().saveMetadataDebounced();
        return;
    }
    if(active()&&e.target.matches('[data-edit11]'))return;
    if(active()&&e.target.matches('[data-style11]')){
        thread11(s.names[tray.who]||s.names[0]).style=e.target.value.slice(0,600);
        ctx().saveMetadataDebounced();
        return;
    }
    if(active()&&e.target.matches('textarea')){
        thread11(s.names[tray.who]||s.names[0]).draft=e.target.value;
        ctx().saveMetadataDebounced();
    }
});
phoneBox.addEventListener('keydown',e=>{
    if(e.target.matches('.mx11write textarea')&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();askPanel('send11')}
});
function push11(t,m){t.log.push({at:dateOf(s.now)+' '+fmt(s.now),t:s.now,turn:s.turns||0,...m});ctx().saveMetadataDebounced()}
phoneBox.addEventListener('click',e=>{
    const [a,k]=e.target.closest('[data-act]')?.dataset.act.split(':')||[];
    if(!a)return;
    if(!active()||a==='exit11')return phoneBox.close();
    const n=s.names[tray.who]||s.names[0],t=thread11(n);
    if(a==='list11'){tray.call=false;tray.plus11=false;showPhone('list')}
    if(a==='who11'){tray.who=Number(k);tray.call=false;tray.plus11=false;tray.err11='';tray.sel11=tray.edit11=tray.pick11=null;showPhone('chat')}
    if(a==='call11'){tray.call=!tray.call;showPhone()}
    if(a==='plus11'){tray.plus11=!tray.plus11;showPhone()}
    if(a==='style11'){tray.style11=!tray.style11;showPhone();if(tray.style11)phoneBox.querySelector('[data-style11]')?.focus()}
    if(a==='nick11'){
        const v=prompt('연락처에 보일 이름 (비우면 원래 이름)',t.nick||'');
        if(v!=null){t.nick=cut(v,30);ctx().saveMetadataDebounced();showPhone()}
    }
    if(a==='att11'&&k==='sticker'){tray.plus11='sticker';return showPhone()}
    if(a==='stktab11'){tray.stkTab11=Number(k);return showPhone()}
    if(a==='stk11'&&!tray.pending&&sticker11(k)){push11(t,{me:true,text:'[sticker] '+k});tray.plus11=false;return showPhone()}
    if(a==='att11'&&!tray.pending){
        const ask={photo:'보낼 사진 설명',location:'보낼 장소',money:'보낼 금액'}[k];
        const v=prompt(ask,k==='location'?s.place||'':'');
        if(!v||!cut(v))return;
        if(k==='money'){
            const amount=Math.round(Number(String(v).replace(/[^\d]/g,'')));
            if(!(amount>0))return tell('금액을 숫자로 적어 주세요.');
            if(amount>s.cash&&!confirm('잔액보다 많아요. 그래도 보낼까요?'))return;
            remember('송금');
            logCash(s,-amount,'💸 '+n+'에게 송금');
            commit();
            push11(t,{me:true,text:'[money] '+amount});
        }else push11(t,{me:true,text:'['+k+'] '+cut(v,300)});
        tray.plus11=false;showPhone();
    }
    if(['first11','send11','reply11'].includes(a))askPanel(a);
    if(a==='sel11'){tray.sel11=tray.sel11===Number(k)?null:Number(k);tray.edit11=null;return showPhone()}
    if(a==='redo11'&&!tray.pending){tray.sel11=null;askPanel('redo11')}
    if(a==='del11'&&!tray.pending&&t.log[Number(k)]){t.log.splice(Number(k),1);tray.sel11=null;tray.seen11[n]=t.log.length;ctx().saveMetadataDebounced();showPhone()}
    if(a==='edit11'){tray.edit11=Number(k);tray.sel11=null;showPhone();const ta=phoneBox.querySelector('[data-edit11]');ta?.focus();ta?.setSelectionRange(ta.value.length,ta.value.length)}
    if(a==='save11'){
        const m=t.log[Number(k)],v=cut(phoneBox.querySelector('[data-edit11]')?.value||'',900);
        if(m&&v&&v!==m.text){m.text=v;m.edited=true;ctx().saveMetadataDebounced()}
        tray.edit11=null;showPhone();
    }
    if(a==='cancel11'){tray.edit11=null;showPhone()}
    if(a==='copy11'){const m=t.log[Number(k)];if(m)navigator.clipboard?.writeText(m.text).then(()=>tell('복사했어요'),()=>{});tray.sel11=null;showPhone()}
    if(a==='pickstart11'){tray.pick11=[Number(k)];tray.sel11=null;showPhone()}
    if(a==='pick11'){const j=Number(k),p=tray.pick11||[];tray.pick11=p.includes(j)?p.filter(v=>v!==j):[...p,j];showPhone()}
    if(a==='pickx11'){tray.pick11=null;showPhone()}
    if(a==='pickrange11'&&tray.pick11?.length>=2){const lo=Math.min(...tray.pick11),hi=Math.max(...tray.pick11);tray.pick11=Array.from({length:hi-lo+1},(_,j)=>lo+j);showPhone()}
    if(a==='pickdel11'&&!tray.pending&&tray.pick11?.length){
        const gone=new Set(tray.pick11);
        t.log=t.log.filter((_,j)=>!gone.has(j));
        tray.pick11=null;tray.seen11[n]=t.log.length;ctx().saveMetadataDebounced();showPhone();
    }
    if(a==='accept11'){
        const m=t.log[Number(k)];
        if(!m?.plan)return;
        const [date,time,title]=m.plan;
        if(!m.accepted){
            if(!s.events.some(v=>v.date===date&&v.title===time+' '+title))s.events.push({date,title:time+' '+title,part:Number(time.slice(0,2))<12?'오전':'오후'});
            m.accepted=true;
            persist();
        }
        phoneBox.close();month=date.slice(0,7);day=date;go('달력');
    }
});
// 본편 답에 실려 온 문자(sms)를 연락창에 넣는다. 같은 답을 다시 뽑으면 그 답에서 온 문자를 바꿔 넣는다.
function deliverSms(list,id){
    const rows=(Array.isArray(list)&&Array.isArray(list[0])?list:Array.isArray(list)&&typeof list[0]==='string'?[list]:[]).slice(0,4);
    for(const t of ctx().chatMetadata?.mx11Threads||[]){
        const before=t.log.length;
        t.log=t.log.filter(m=>m.story!==id);
        if(t.log.length<before)t.unread=Math.max(0,(t.unread||0)-(before-t.log.length));
    }
    const got=[];
    for(const [raw,text] of rows){
        const n=sameName(s,raw);
        if(!s.names.includes(n)||!cut(text))continue;
        const t=thread11(n);
        push11(t,{text:cut(String(text),900),story:id});
        if(!(phoneBox.open&&tray.screen!=='list'&&s.names[tray.who]===n))t.unread=(t.unread||0)+1;
        got.push(n);
    }
    ctx().saveMetadataDebounced();
    if(got.length){
        tell('✉ '+[...new Set(got)].map(shown11).join(', ')+'에게서 문자가 왔어요');
        if(phoneBox.open)showPhone();
    }
    toolrow();
}
// 독립 연락창에서 이번 턴에 주고받은 연락 : 본편이 알고 이어 가도록 다음 답에 한 번 보낸다 (스와이프해도 다시 보낸다)
function phoneNotes(){
    if(!active())return [];
    const now=s.turns||0;
    return (ctx().chatMetadata?.mx11Threads||[]).map(t=>{
        const recent=t.log.filter(m=>m.turn===now&&m.text&&m.story==null);
        return recent.length?'Since the last scene, the user and '+t.name+' '+(recent.some(m=>m.call)?'talked on the phone':'texted')+' off the page; both remember it and may bring it up: '+recent.slice(-8).map(m=>(m.me?'User':t.name)+': '+cut(m.text,200)).join(' / '):'';
    }).filter(Boolean);
}
// 대화방 기억 : 최근 것부터 약 6000자까지
function memory11(t,who,user){
    const line=m=>(m.t!=null?dateOf(m.t)+' '+fmt(m.t):m.at)+' '+(m.me?user:who)+(m.call?' (call)':'')+': '+m.text+(m.react?' ('+who+' reacted '+m.react+')':'')+(m.me&&m.read?' (read, no answer)':'');
    const out=[];let used=0;
    for(let i=t.log.length-1;i>=0;i--){const l=line(t.log[i]);if(out.length>=14&&used+l.length>6000)break;out.unshift(l);used+=l.length+1}
    return (out.length<t.log.length?'(earlier texts omitted)\n':'')+out.join('\n');
}
// 이 인물의 캐릭터 카드 : 이름이 같거나 비슷하면 그 카드, 아니면 첫 번째 인물(보통 카드 주인공)일 때 지금 대화의 카드
function cardOf11(who){
    const x=ctx(),low=v=>String(v||'').normalize('NFKC').trim().toLowerCase(),close=(a,b)=>!!a&&!!b&&(a===b||a.split(/\s+/).includes(b)||b.split(/\s+/).includes(a));
    const cards=x.characters||[],now=x.groupId?null:cards[x.characterId];
    return cards.find(v=>v?.name===who)||cards.find(v=>close(low(v?.name),low(who)))||(now&&s.names.indexOf(who)===0?now:null);
}
// 호감 · 신뢰 시작값 : 관계 이름이 없거나 낯설면 카드와 로어북에서 나와의 관계를 찾는다 (AI 호출 없음)
let loreSeed = '';
// 나를 가리키는 말이 든 문장만 (who를 주면 그 인물 이름도 함께 든 문장만)
function relText(text, who = '') {
    const me = cut(persona(), 40).toLowerCase(), first = String(who).split(/\s+/)[0].toLowerCase();
    const mine = x => /\{\{user\}\}|<user>|당신|유저|\byou\b|\buser\b/i.test(x) || (me && x.toLowerCase().includes(me));
    return String(text || '').split(/[.!?。\n]+/).filter(x => mine(x) && (!first || x.toLowerCase().includes(first) || /\{\{char\}\}|<char>/i.test(x))).join('. ');
}
function seedAll(load = false) {
    if (!c.relations || !s.persons?.length) return false;
    let hit = false;
    s.persons.forEach((p, i) => {
        if (p.seeded) return;
        const who = s.names[i], card = cardOf11(who) || {};
        const own = [card.description, card.personality, card.scenario, card.data?.description, card.data?.scenario].filter(Boolean).join('\n');
        const text = [relText(own), relText(ctx().powerUserSettings?.persona_description, who), relText(loreSeed, who)].join('. ');
        if (seedPerson(p, text)) hit = true;
    });
    if (load && !loreSeed && s.persons.some(p => !p.seeded)) {
        lore11(ctx().chat.slice(-8).map(m => m?.mes || '')).then(t => {
            loreSeed = t || ' ';
            if (active() && seedAll()) { persist(); render(); }
        });
    }
    return hit;
}
// 연락용 로어북 : 실리태번이 이 대화방과 최근 본편으로 켜는 항목 (AI를 부르지 않는다)
async function lore11(lines){
    try{
        const f=ctx().getWorldInfoPrompt;
        if(typeof f!=='function')return '';
        const r=await Promise.race([f(lines.slice().reverse(),8000,true),new Promise(ok=>setTimeout(()=>ok(null),4000))]);
        return cut(String(r?.worldInfoString||[r?.worldInfoBefore,r?.worldInfoAfter].filter(Boolean).join('\n')||''),5000);
    }catch{return ''}
}
// 연락창 프롬프트 : 인물 카드 전체(설명 · 성격 · 상황 · 예시 대화) · 로어북 · 페르소나 · 관계 · 최근 본편 · 이 대화방
async function phonePrompt11(who,t,mode,call){
    const p=s.persons[s.names.indexOf(who)],x=ctx(),card=cardOf11(who),user=persona();
    const fill=v=>{const t=String(v||'');try{return x.substituteParamsExtended?x.substituteParamsExtended(t,{char:card?.name||who}):x.substituteParams?x.substituteParams(t,user,card?.name||who):t}catch{return t}};
    const d=card?.data||{};
    const cardText=card?[
        fill(card.description||d.description)&&'Description:\n'+cut(fill(card.description||d.description),6000),
        fill(card.personality||d.personality)&&'Personality: '+cut(fill(card.personality||d.personality),1500),
        fill(card.scenario||d.scenario)&&'Scenario: '+cut(fill(card.scenario||d.scenario),1500),
        fill(card.mes_example||d.mes_example)&&'Example dialogue (how you talk):\n'+cut(fill(card.mes_example||d.mes_example),2500)
    ].filter(Boolean).join('\n'):'';
    const me=cut(fill(x.powerUserSettings?.persona_description),1200);
    const lang=langEn[c.smsLang]||langEn[c.lang]||'Korean';
    const recent=(x.chat||[]).filter(m=>!m.is_system).slice(-4);
    const story=recent.map(m=>(m.is_user?user:m.name)+': '+cut(parse(m.mes).body,1500)).join('\n');
    const lore=await lore11([...recent.map(m=>parse(m.mes).body),...t.log.slice(-8).map(m=>m.text)]);
    const style=cut(t.style||'',600);
    const sheet=[
        cardText?'Your character card ('+(card.name||who)+'):\n'+cardText:'',
        lore&&'Setting notes that apply:\n'+lore,
        style&&'How you text (the player\'s note; follow it closely): '+style,
        cut(t.sum||'',400)&&'You remember from earlier: '+cut(t.sum,400),
        me&&'About '+user+' (to play against; you know only what '+user+' has shown or told you): '+me,
        p&&'How you two stand: '+(p.stage||'not defined yet')+(c.relations?'; your affection '+p.like+' and trust '+p.trust+' toward '+user+' (-100 to 100)':'')+(p.thought?'; on your mind lately: '+p.thought:'')+'. Let it show in how you write.',
        lovers(s).includes(who)&&'You are '+user+'\'s lover.',
        'Now: '+dateOf(s.now)+' '+fmt(s.now)+(s.place?'; the last scene was at '+s.place:'')+'.'
    ].filter(Boolean).join('\n\n');
    const systemPrompt='You are '+who+', '+(call?'on a voice call with '+user:'texting '+user)+'. This is you, not an assistant or a narrator: sound exactly like the character. Keep their speech habits, vocabulary, sentence length, bluntness, sarcasm, insults or teasing, nicknames and punctuation as the card and the example dialogue show them. Never turn generically polite, gentle or helpful unless that is who you are; if you would snap, ignore, mock or flirt, do that. React to what was actually said, with your own mood and agenda, and never parrot their words back. Say less than you mean when that is who you are.\n\n'+sheet+'\n\n'+
        (call?'Write only what you say out loud next: one to three short spoken lines.':'Write only the texts you send next: one to three short texts, typed the way you type. A text may instead be "[photo] what it shows", "[voice] what you say in a voice message", "[location] a place", "[gift] a gift or coupon" or "[money] an amount", each only when it truly fits; a photo now and then, more often when asked for one. A text may also be "[sticker] name", one of these cute stickers: '+STICKERS.map(x=>x[0]+' ('+x[2]+')').join(', ')+', or a pixel mood face: '+PIXELS.map(x=>x[0]).join(', ')+'. Send stickers only if it suits how you text: a warm, playful or clingy texter may use them often, a reserved one rarely, and a blunt, curt or cold one never. To react to their last text with one emoji, add "react":"emoji".')+
        '\nIn the thread, '+user+'\'s lines may also be [photo], [location], [sticker] or [money] (money already sent to you).'+
        '\nYou have your own life and are not waiting on '+user+': you may answer short, tease, change the subject or refuse. Remember the whole thread, and from the story only what you saw or were told.'+
        (c.phoneScene!==false&&!s.quiet&&!s.talkLock?'\nRarely, and only when it truly fits who you are and how things stand right now (you decide to come over, call, meet up or turn up where '+user+' is), also add "scene":"one short English line saying what you do next". Most replies have none.':'')+
        (mode==='first'?'\nNobody asked you to write: you are reaching out to '+user+' first, right now, about something from your own day or something left hanging between you two.':'')+
        (call?'':'\nIf you would not answer right now (asleep, busy, sulking), return an empty list.')+
        '\nWrite the texts in '+lang+', in the way this character would really type in that language. No narration, no quotation marks, no name prefix.\nReturn JSON only: {"texts":["..."]}. Only if you propose a specific meeting, add "plan":["YYYY-MM-DD","HH:MM","short Korean title"].';
    const prompt=(story?'Recent story (for context; scenes you were not in happened out of your sight):\n"""'+story+'"""\n':'')+'The thread:\n'+(memory11(t,who,user)||'(nothing yet)');
    return {systemPrompt,prompt};
}
async function askPanel(action){
    if(tray.pending||!active())return;
    if(action==='music')return askMusic();
    const epoch=tray.epoch,who=s.names[tray.who]||s.names[0],t=thread11(who),call=tray.call;
    const draft=action==='send11'?t.draft.trim():'';
    if(action==='send11'&&!draft)return;
    if(action==='redo11'){
        while(t.log.length&&!t.log.at(-1).me)t.log.pop();
        const back=t.log.at(-1);
        if(back?.me){delete back.read;delete back.react}
    }
    tray.err11='';
    // 보낸 말은 바로 대화방에 올린다 : 답을 못 받아도 남고, '답장 받기'로 다시 받을 수 있다
    if(draft){push11(t,{me:true,text:draft,call});t.draft=''}
    const mode=action==='first11'&&!t.log.at(-1)?.me?'first':'reply';
    tray.pending=true;
    showPhone('chat');
    try{
        const {systemPrompt,prompt}=await phonePrompt11(who,t,mode,call);
        const result=String(await sideAsk(systemPrompt,prompt)||'').replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi,'').trim();
        if(!active()||epoch!==tray.epoch)return;
        if(!result)throw Error();
        let obj;
        try{obj=JSON.parse((result.match(/\{[\s\S]*\}/)||[result])[0])}catch{obj={texts:result.replace(/^```\w*|```$/g,'').split('\n')}}
        const texts=(Array.isArray(obj?.texts)?obj.texts:[obj?.text]).map(v=>cut(String(v??'').replace(new RegExp('^\\s*'+who.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*[:：]\\s*'),''),900)).filter(Boolean).slice(0,4);
        const plan=obj?.plan;
        let proposal;
        if(Array.isArray(plan)&&/^\d{4}-\d\d-\d\d$/.test(plan[0])&&dateOf(toMin(plan[0]))===plan[0]&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(plan[1])&&cut(plan[2]))proposal=[plan[0],String(plan[1]),cut(plan[2],50)];
        const mineLast=t.log.at(-1)?.me?t.log.at(-1):null;
        if(mineLast&&typeof obj?.react==='string'&&cut(obj.react,4))mineLast.react=cut(obj.react,4);
        if(!texts.length){
            if(mineLast)mineLast.read=true;
            else tray.err11=josa(shown11(who),'은','는')+' 지금 연락할 생각이 없나 봐요.';
        }
        let paid=0;
        texts.forEach((text,i)=>{
            const k=kind11(text);
            if(k?.k[1]==='송금'){
                const v=Math.round(Number(String(k.body).replace(/[^\d]/g,'')));
                if(v>0&&!paid){paid=v;text='[money] '+v}
                else return;
            }
            push11(t,{text,call,plan:i===texts.length-1?proposal:undefined});
        });
        if(paid){remember('받은 송금');logCash(s,paid,'💸 '+who+'에게 받음');commit()}
        // 연락하다 인물이 직접 움직이면(찾아옴 · 전화 · 만나자) 본편 답을 한 번 이어서 쓴다
        const scene=cut(typeof obj?.scene==='string'?obj.scene:'',200);
        if(scene&&c.phoneScene!==false&&!s.quiet&&!s.talkLock&&s.start){
            s.phoneEvent={who,what:scene,turn:s.turns||0};
            persist();
            tell('💬 '+shown11(who)+' · 본편으로 이어져요');
            setTimeout(()=>{if(active()&&s.phoneEvent&&!document.body.classList.contains('mx-gen'))ctx().executeSlashCommandsWithOptions?.('/trigger')},900);
        }
    }catch{
        if(epoch===tray.epoch)tray.err11='답을 받지 못했어요. 보조 AI 연결을 확인하고 ‘답장 받기’를 눌러 주세요.';
    }finally{
        if(epoch===tray.epoch){tray.pending=false;if(phoneBox.open)showPhone()}
    }
}
async function askMusic(){
    const epoch=tray.epoch;
    tray.pending=true;
    try{
        const result=String(await sideAsk('Recommend a fitting real song. Return only artist and title, one line.',JSON.stringify({place:s.place,weather:s.weather,time:dateOf(s.now)+' '+fmt(s.now),mood:current().feel,previous:s.song}))||'').trim();
        if(!active()||epoch!==tray.epoch)return;
        if(!result)throw Error();
        s.song=cut(result.split('\n')[0],120);commit();
    }catch{if(epoch===tray.epoch)tell('추천을 받지 못했어요. 보조 AI 연결을 확인해 주세요.')}
    finally{if(epoch===tray.epoch)tray.pending=false}
}

// 기분 아이콘 : 이름으로 갈래를 정해 작은 네모 얼굴을 그린다 (AI를 더 부르지 않는다)

let serial = 0;
const sprites = new Map();

function asset() {
    const img = $('sp-art'), v = ++serial;
    if (!img)
        return;
    const group = [
        person,
        ...c.multi && person >= 0 ? s.names.map((_, i) => i).filter(i => i !== person && (s.mode === 0 || s.picks[s.mode].includes(i) === (s.mode === 1))).slice(0, 2) : []
    ];
    group.forEach((id, i) => {
        const el = i ? img.cloneNode(false) : img;
        if (i) {
            el.removeAttribute('id');
            el.removeAttribute('src');
            el.hidden = true;
            el.dataset.act = 'person:' + id;
            img.after(el);
        }
        el.style.width = 100 / group.length + '%';
        el.style.left = i * 100 / group.length + '%';
        el.style.right = 'auto';
        el.title = id < 0 ? '나' : s.names[id];
        showArt(el, v, id);
    });
}

async function showArt(img, v, person) {
    const p = person < 0 ? s.me : s.persons[person], who = person < 0 ? persona() : s.names[person];
    // 상태창 이름과 카드 이름이 조금 달라도(성 · 이름만, 대소문자) 같은 카드로 본다
    const low = x => String(x || '').normalize('NFKC').trim().toLowerCase(), close = (a, b) => !!a && !!b && (a === b || a.split(/\s+/).includes(b) || b.split(/\s+/).includes(a));
    const cards = ctx().characters || [], ch = cards.find(x => x?.name === who) || cards.find(x => close(low(x?.name), low(who)));
    const now = ctx().characters?.[ctx().characterId], nowAv = ctx().groupId ? '' : now?.avatar?.replace(/\.[^.]+$/, '');
    // 지금 대화의 카드 폴더 : 이름이 같거나, 첫 번째 인물(보통 카드 주인공)이면 그 인물의 폴더로 쓴다
    const cardOwn = person >= 0 && !ch && (person === 0 || close(low(ctx().name2), low(who)));
    if (!c.art || !who)
        return;
    try {
        const norm = x => String(x || '').normalize('NFKC').trim().toLowerCase();
        const alias = {
            happy: 'smile',
            joy: 'smile',
            happiness: 'smile',
            sad: 'cry',
            sadness: 'cry',
            anger: 'angry',
            fear: 'scared',
            surprise: 'surprised',
            embarrassment: 'embarrassed',
            amusement: 'laugh',
            평온: 'neutral',
            기쁨: 'smile',
            분노: 'angry',
            슬픔: 'cry',
            설렘: 'embarrassed',
            놀람: 'surprised'
        };
        const word = x => alias[norm(x)] || norm(x), id = word(p.prefix || who);
        const av = ch?.avatar?.replace(/\.[^.]+$/, '');
        const override = ctx().extensionSettings.expressionOverrides?.find(x => x.name === av)?.path;
        const nowOverride = nowAv && ctx().extensionSettings.expressionOverrides?.find(x => x.name === nowAv)?.path;
        const mine = [p.folder, override, who, av, ...cardOwn ? [nowOverride, nowAv, ctx().name2] : []].filter(Boolean);
        const folders = [
            ...mine,
            s.names[0],
            ctx().name2
        ].filter(Boolean);
        for (const folder of new Set(folders)) {
            if (!sprites.has(folder))
                sprites.set(folder, fetch('/api/sprites/get?name=' + encodeURIComponent(folder), { headers: ctx().getRequestHeaders?.() || {} }).then(r => r.ok ? r.json() : []).catch(() => []));
            const list = await sprites.get(folder);
            if (serial !== v || !img.isConnected)
                return;
            if (!Array.isArray(list) || !list.length) {
                sprites.delete(folder);
                continue;
            }
            const own = mine.includes(folder);
            const pool = list.map(x => {
                let t = norm(x.label).replace(/[ _-]*\d+$/, '');
                const named = t.startsWith(id + '_') || t.startsWith(id + ' ');
                return {
                    x,
                    named,
                    tag: named ? t.slice(id.length + 1) : t
                };
            }).filter(a => a.named || own && !a.tag.includes('_'));
            const match = word(p.feel).replace(id + '_', '').replace(/\d+$/, '');
            // 표정 이름은 양쪽 다 같은 말로 바꿔 비교한다 (joy와 smile, 기쁨 등). 맞는 게 없으면 기본 표정, 그것도 없으면 아무 그림이라도
            const found = pool.find(a => a.named && word(a.tag) === match) || pool.find(a => word(a.tag) === match) || pool.find(a => a.tag === 'neutral' || a.tag === 'default') || pool.find(a => a.named) || (own ? pool[0] : null);
            if (!found)
                continue;
            const hit = found.x;
            if (hit?.path && new URL(hit.path, location.href).origin === location.origin) {
                img.classList.add('sprite');
                img.onerror = () => {
                    img.onerror = null;
                    img.classList.remove('sprite');
                    img.hidden = true;
                };
                img.src = hit.path;
                img.hidden = false;
                img.title = who + ' · ' + hit.label;
                return;
            }
        }
    } catch {
    }
}

function info(text) {
    const e = $('sp-info');
    if (e) {
        e.textContent = e.textContent === text ? '' : text;
        e.hidden = !e.textContent;
    } else
        tell(text);
}

function status61(who,other){
    const own=who<0,p=own?s.me:other;
    const title=own?ctx().name1||'나':s.names[who];
    const stats=[c.stats&&[c.labels[0],p.hp,c.colors[0]],c.moods&&[c.labels[1],moodOf(p,s.now),c.colors[1]]].filter(Boolean);
    const meters=stats.map(([label,v,color])=>'<span>'+esc(label)+' <strong>'+v+'</strong><i style="--v:'+clamp(v,0,100)+'%;--t:'+esc(color)+'"></i></span>').join('');
    const rel=c.relations&&other?[0,1].map(j=>{
        const k=fields[(own?2:0)+j];
        return ib('rel:'+j,j?'trust':'heart',(j?'신뢰 ':'호감 ')+other[k],other[k]).replace('</button>',formatChange(other,k)+'</button>');
    }).join(''):'';
    return '<div class="pair61" data-who="'+who+'"><div class="line61">'+b(own?'self57':'edit',title)+rel+'</div>'+
        (meters?'<button class="meters61" data-act="health">'+meters+'</button>':'')+bubble57(p,who)+'</div>';
}

function home() {
    const p = current(), other = s.persons[person < 0 ? Math.max(0, s.last || 0) : person] || s.persons[0], offset = person < 0 ? 2 : 0;
    const stage = other?.stage || '관계 미정', emoji = /연인|부부|사랑/.test(stage) ? '💞' : /친구|친한/.test(stage) ? '🤝' : /라이벌|적대/.test(stage) ? '⚡' : '🌱';
    const ann = other?.since ? Math.floor((s.now - toMin(other.since)) / 1440) + 1 : 0;
    const lt = c.relations && other ? '<div class=sp-rel>' + ib('stage', emoji === '🌱' ? 'leaf' : emoji === '💞' ? 'heart' : 'star', stage, ann > 0 ? ann + '일' : '') + [
        0,
        1
    ].map(j => {
        const k = fields[offset + j];
        return ib('rel:' + j, j ? 'trust' : 'heart', (j ? '신뢰' : '호감') + ' ' + other[k], other[k]).replace('</button>',formatChange(other,k)+'</button>');
    }).join('') + '</div>' : '';
    const gauges = [
        ...c.stats ? [[
                c.labels[0],
                p.hp,
                c.colors[0]
            ]] : [],
        ...c.moods ? [[
                c.labels[1],
                moodOf(p, s.now),
                c.colors[1]
            ]] : [],
        ...c.stats ? c.extra.map(x => [
            x.n,
            p.ex?.[x.n] ?? 50,
            x.color
        ]) : []
    ];
    const rt = gauges.length ? '<div class=sp-gauges>' + gauges.map(([label, v, color]) => '<button data-act="health" title="' + esc(label) + ' ' + v + '">' + esc(cut(label, 2)) + '<i><u style="height:' + clamp(v, 0, 100) + '%;background:' + esc(color) + '"></u></i><small>' + v + '</small></button>').join('') + '</div>' : '';
    const events = [...s.events].sort(bySchedule).filter(x => x.date >= dateOf(s.now)).slice(0, 3);
    let band = [
        ...c.plan ? routineOn(dateOf(s.now)).map(x => x.part + ' ' + x.title) : [],
        ...c.plan ? [
            ...events.map(x => '📅 ' + dday(x.date, s.now) + ' ' + eventTitle(x) + (x.approx ? ' (추정)' : '')),
            ...s.promises.slice(0, 3).map(x => '🤙 ' + promiseLabel(s,x))
        ] : [],
        c.music ? '♫ ' + (s.song || '추천곡 받기') : ''
    ].filter(Boolean).join('　 ·　 ');
    const schedule = band.split('　 ·　 ').filter(t=>t && !t.startsWith('♫ ')).join(' · ');
    const strip = (c.plan ? b('달력',schedule || '일정·약속 없음') : '') + (c.music ? b('music11','♫ '+(s.song||'추천곡 받기')) : '');
    const tape = strip ? '<div class="sp-tape mx-strip"><span>'+strip+'</span></div>' : '';
    let body = '<div class=sp-stage style="--light:0;--glow:transparent"><div class=sp-portraits><div class=sp-fallback>' + con('stage') + '</div>' + (c.art ? '<img id=sp-art hidden alt="" data-act="thought">' : '') + '</div>' + '<div class=sp-switch>' + b('left', '‹') + b('edit', name()) + b('right', '›') + '</div>' + stageMood(p) + lt + rt + '<button id=sp-info data-act="dismiss" hidden></button></div>';
    if(c.dock===3 && c.layout){
        const idx=s.persons.indexOf(other);
        body=status61(-1,other)+(other?status61(idx,other):'');
    }
    return tape + body + '<div class=sp-pockets>' + (c.money ? ib('wallet', 'wallet', '지갑' + (unit52() !== '원' && rate52() > 1 ? ' · 약 ' + Math.round(s.cash * rate52()).toLocaleString() + '원' : ''), s.cash.toLocaleString() + unit52()) + ib('bag', 'bag', '가방', '가방' + (s.bag.length ? ' ' + s.bag.length : '')) : '') + ib('wear', 'wear', '내 차림새', '차림새') + (c.assistant ? '<button type=button data-act=cat title="도우미">' + con('pocket', 'mx-cat') + '</button>' : '') + '</div>' + meRow76() + '<div id=sp-inline>' + inline() + '</div>';
}
// 오른쪽 판 지갑 줄 밑 : 내 상태 줄(내 표정 · 기분 이름 · 체력 · 기분 동그라미)과 내 상태 · 지시 빠른 줄
function meRow76() {
    if (c.dock === 3 && c.layout) return '';
    const me = s.me, v = s.pulse || {}, id = v.emotion ? moodNames.indexOf(v.emotion) : emotion(me), lv = v.emotion ? v.intensity || 1 : 1;
    const ring = (label, val, color) => '<button type=button class=mx-ring76 data-act=me76 title="' + esc(label + ' ' + val) + '" style="--v:' + clamp(val, 0, 100) + ';--t:' + esc(color) + '"><b>' + val + '</b><small>' + esc(cut(label, 3)) + '</small></button>';
    return '<div class=mx-me76><button type=button class=mx-me76face data-act=self57 title="속마음 · 기분 · 호감">' + face(Math.max(0, id), lv) + '</button><button type=button class=mx-me76name data-act=self57><b>' + esc(persona()) + '</b><small>' + esc(moodNames[Math.max(0, id)] || '') + ' ›</small></button><span class=mx-me76fill></span>' + (c.stats ? ring(c.labels[0], me.hp, c.colors[0]) : '') + (c.moods ? ring(c.labels[1], moodOf(me, s.now), c.colors[1]) : '') + '</div><div id=sp-quick76></div>';
}

function walletSettings() {
    if (note === 'wallet') {
        return box(input('잔액', 'cash', s.cash, 'number') + input('화폐 이름', 'c.unit', unit52()) + (unit52() === '원' ? '<small>코인, 골드처럼 바꾸면 원으로 대략 얼마인지 적을 수 있어요.</small>' : input('1' + unit52() + '은 대략 몇 원', 'c.rate', rate52(), 'number') + '<small>' + s.cash.toLocaleString() + unit52() + ' ≈ ' + Math.round(s.cash * rate52()).toLocaleString() + '원 · AI도 이 값으로 물건값을 맞춰요</small>'));
    }
    return '';
}
// ── 달력 ──
// 하루 일정은 실제 달력처럼 오전 → 시간 미정 → 오후 순서로
const partOrder = x => ({
    오전: 0,
    오후: 2
}[x.part] ?? 1);
const eventsOn = v => [
    ...s.events.filter(x => x.date === v),
    ...routineOn(v)
].sort((a, b) => partOrder(a) - partOrder(b) || (a.time || '99:99').localeCompare(b.time || '99:99'));

function monthGrid() {
    const m = toMin(month + '-01'), first = new Date(m * 60000), end = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    let out = '';
    for (let i = 0; i < end; i++) {
        const v = dateOf(m + DAY * i), e = eventsOn(v), cy = cycleDay(s, v), off = fixedHoliday(v);
        const cls = [
            v === day && 'active',
            v === dateOf(s.now) && 'today',
            cy && 'period',
            cy === 1 && 'begin',
            cy && cy === Number(s.days) && 'end',
            (off || (first.getUTCDay() + i) % 7 === 0) && 'red',
            !off && (first.getUTCDay() + i) % 7 === 6 && 'blue'
        ].filter(Boolean).join(' ');
        out += '<button type=button data-act="date:' + v + '" class="' + cls + '" title="' + esc([
            off,
            ...e.map(x => x.part + ' ' + eventTitle(x))
        ].filter(Boolean).join(' · ')) + '">' + (i + 1) + (e.some(x => /생일|기념/.test(x.title)) ? '♥' : '') + '<i class="' + (e.some(x => x.part !== '오후') ? 'am' : '') + '"></i><i class="' + (e.some(x => x.part !== '오전') ? 'pm' : '') + '"></i></button>';
    }
    return '<div class=sp-cal>' + [...'일월화수목금토'].map((n, i) => '<small' + (i === 0 ? ' class=red' : i === 6 ? ' class=blue' : '') + '>' + n + '</small>').join('') + '<span></span>'.repeat(first.getUTCDay()) + out + '</div><small class=mx-key><i class=am></i>오전<i class=pm></i>오후<b>♥</b>기념일</small>';
}
const eventTitle = x => x.time && !x.title.includes(x.time) ? x.time+' '+x.title : x.title;
const eventRow = (x, when) => '<div class=mx-ev><em>' + esc(when) + '</em><span>' + esc(eventTitle(x)) + (x.approx ? '<small>날짜 추정</small>' : '') + '</span>' + (x.at != null ? ib('jump:' + x.at, 'chat', '대화에서 보기') : '') + (x.repeat ? ib('delRoutine:' + s.routines.indexOf(x), 'close', '반복 지우기') : ib('remove:' + s.events.indexOf(x), 'close', '지우기')) + '</div>';

function dayPanel() {
    const now = dateOf(s.now), off = fixedHoliday(day), cy = cycleDay(s, day), list = eventsOn(day);
    return '<div class=mx-day><header><b>' + longDate(day) + '</b><span>' + [
        daysAway(day, s.now),
        off,
        cy && '주기 ' + cy + '일째'
    ].filter(Boolean).map(esc).join(' · ') + '</span>' + (day === now ? '' : b('today', '오늘로')) + '</header>' + '<p>' + (day === now ? '오늘 안에서 시간 옮기기' : '이 날로 이야기 넘기기') + '</p>' + row(b('move:8', '아침'), b('move:13', '낮'), b('move:18', '저녁'), b('move:22', '밤')) + (list.length ? list.map(x => eventRow(x, x.repeat || x.part)).join('') : '<small class=mx-none>일정 없음</small>') + '<div class=mx-add><input id=sp-task maxlength=60 aria-label="일정 이름" placeholder="이 날 일정이나 약속">' + b('event', '추가') + '<select id=sp-part aria-label="시간대"><option>미정</option><option>오전</option><option>오후</option><option>날짜 없음</option></select><select id=mx-repeat aria-label="반복">' + REPEATS.map(x => '<option>' + x + '</option>').join('') + '</select></div></div>';
}

// 올해가 아니면 연도를 붙여서 같은 날짜가 헷갈리지 않게 한다
function stamp(t) {
    const d = dateOf(t), y = d.slice(0, 4);
    return (y === dateOf(s.now).slice(0, 4) ? '' : Number(y) + '년 ') + longDate(d) + ' ' + fmt(t);
}

const yearRow = () => '<div class=mx-year><span>연도</span>' + b('year:-1', '‹', false, '한 해 전') + '<b>' + Number(dateOf(s.now).slice(0, 4)) + '년</b>' + b('year:1', '›', false, '한 해 뒤') + '</div>';

function calendar() {
    const now = dateOf(s.now), next = [...s.events].filter(x => x.date >= now).sort(bySchedule).slice(0, 8), shown = Number(month.slice(0, 4)) === Number(now.slice(0, 4)) ? '' : Number(month.slice(0, 4)) + '년 ';
    return box(row(b('prev', '‹', false, '지난달'), shown + Number(month.slice(-2)) + '월', b('next', '›', false, '다음 달')) + monthGrid() + dayPanel()) + (next.length || s.promises.length ? box('<h3>다가오는 일</h3>' + next.map(x => eventRow(x, dday(x.date, s.now))).join('') + s.promises.map((x, i) => '<div class=mx-ev><em>약속</em><span>' + esc(promiseLabel(s,x)) + '</span>' + b('done:' + i, '끝났어요', false, '지켰거나 없던 일이 됐으면 눌러요') + '</div>').join('')) : '') + box('<h3>시간 맞추기</h3>' + row(b('advance:30', '+30분'), b('advance:180', '+3시간'), b('morning', '다음 날 아침'), b('advance:10080', '+1주')) + yearRow() + input('직접 이동', 'now', now + 'T' + fmt(s.now), 'datetime-local') + select('턴당 시간', 'step', c.step ? c.step + '분' : '자유', [
        '자유',
        '10분',
        '30분',
        '60분'
    ]) + (s.times.length ? '<div class=mx-times><b>시간선</b><small>지금 · ' + esc(stamp(s.now)) + '</small>' + s.times.map((x, i) => '<div class="mx-ev mx-tl"><label class=mx-tpick><input type=checkbox class=mx-tsel data-t="' + i + '" aria-label="고르기"><em>' + (x.to > x.from ? '⏩ ' : '⏪ ') + esc(gapKo(Math.abs(x.to - x.from))) + '</em></label><span>' + stamp(x.from) + ' → ' + stamp(x.to) + '<small>' + (x.at == null ? '직접 옮김' : '답 #' + x.at) + (x.place ? ' · ' + esc(x.place) : '') + '</small></span>' + (x.at != null ? b('jump:' + x.at, '보기') : '') + b('undoTime:' + i, '되돌리기') + '</div>').reverse().join('') + row(b('timesAll', '모두 선택'), b('timesDel', '선택 지우기', false, '기록만 지우고 시간은 그대로 둬요')) + '<small>되돌리면 그 뒤에 ‘사흘 뒤’처럼 적힌 일정도 같이 옮겨요.</small></div>' : '') + '<small>글 맨 앞에 (다음 날 아침), (2시간 뒤)처럼 적거나 입력칸 ＋의 ⏩ 시간 넘기기로 고르면 다음 답이 그때부터 시작해요.</small>') + box('<h3>표시와 주기</h3>' + toggle('명절 · 공휴일', 'holidays', c.holidays) + toggle('일정 알림', 'remind', c.remind) + input('생리 시작한 날 (며칠)', 'cycleDay', s.cycle ? Number(s.cycle.slice(8)) : '', 'number') + input('간격 (일)', 'interval', s.interval, 'number') + input('기간 (일)', 'days', s.days, 'number'));
}
const stops = () => (s.route || '').split(/→|->|,/).map(x => x.trim()).filter(Boolean);

const routeBox = () => {
    const list = stops();
    return box('<h3>노선도</h3>' + (list.length ? '<ol class=mx-route>' + list.map((x, i) => '<li class="' + (s.place && (x === s.place || s.place.includes(x)) ? 'here' : '') + '">' + b('stop:' + i, x) + '</li>').join('') + '</ol>' : '') + input('장소 잇기', 'route', s.route || '') + '<small>집 → 역 → 학교처럼 적으면 노선이 되고, 누르면 그곳으로 옮겨요. AI도 이 길을 알고 써요.</small>');
};
// ── 하위 화면 ──
const sizes = [
    '작게',
    '보통',
    '크게',
    '아주 크게'
];
const styleOpts = {
    imp: [
        '사칭',
        '없음',
        '살짝',
        '전부',
        '대화'
    ],
    cast: [
        '범위',
        '한 명',
        '세계'
    ],
    style: [
        '문체',
        '담백',
        '속마음'
    ],
    pace: [
        '속도',
        '느긋',
        '보통',
        '빠름'
    ],
    length: [
        '분량',
        '맞춤',
        '짧게',
        '보통',
        '길게'
    ],
    genre: [
        '장르',
        '로맨스',
        '일상',
        '코미디',
        '판타지',
        '미스터리',
        '호러'
    ],
    voice: [
        '묘사',
        '풍부',
        '담백'
    ],
    amount: [
        '대사',
        '적게',
        '많이'
    ],
    lang: [
        '언어',
        '한국어',
        'English',
        '日本語'
    ]
};

function pageTop() {
    const title = {
        edit: name(),
        '세부': '연락 · 세부',
        '번역': '번역 설정',
        '에셋': '에셋 관리',
        '전달': 'AI 전달 내용',
        '시작': '시작 설정',
        '보기': '글자 · 크기'
    }[tab] || tab;
    return '<header class=mx-top>' + ib(['전개','비밀'].includes(tab)?'장면':'인물', 'back', ['전개','비밀'].includes(tab)?'장면으로':'상태창으로') + '<h2>' + esc(title) + '</h2>' + (tab === 'edit' ? '' : '<small>' + esc(name()) + '</small>') + '</header>';
}
// ── 비밀 ──
const kindIcon = {
    비밀: 'lock',
    둘만: 'heart',
    위시: 'star',
    목표: 'flag'
};
const pick = (id, title, list, on) => '<fieldset class="mx-pick ' + id + '"><legend>' + title + '</legend><div>' + list.map(([v, ic]) => '<label><input type=radio name=' + id + ' value="' + esc(v) + '" ' + (v === on ? 'checked' : '') + '><span>' + (ic ? icon(ic) : '') + esc(v) + '</span></label>').join('') + '</div></fieldset>';

function secretCard(x) {
    const k = kindIcon[x.kind] ? x.kind : '비밀', when = x.when && x.when !== '직접 공개' ? x.when : '내가 직접 밝힐 때까지', leak = x.open ? null : x.leaks.at(-1);
    const line = (ic, t) => '<li>' + icon(ic) + '<span>' + esc(t) + '</span></li>';
    return '<article class="mx-sec ' + kindIcon[k] + (x.open ? ' open' : '') + '"><header><i>' + icon(x.open ? 'unlock' : kindIcon[k]) + '</i><b>' + esc(k === '둘만' ? '나 · ' + x.owner : x.owner) + '</b><em>' + esc(x.open ? '밝혀짐' : k) + (x.auto ? ' · 이야기에서 찾음' : '') + '</em>' + ib('editSecret:' + x.id, 'pen', '고치기') + ib('delSecret:' + x.id, 'close', '지우기') + '</header>' + (!x.open ? pet('blanket') + '<button type=button class=mx-sec-v data-act="peek" aria-pressed=false title="눌러서 보기 · 가리기"><span>' + esc(x.text) + '</span><u>✦　봉투 열기</u></button>' : '<p>' + esc(x.text) + '</p>') + (leak ? '<div class=mx-leak role=status><p><b>' + (leak.told ? '이야기에서 밝혀진 것 같아요' : '비밀이 샌 것 같아요') + '</b>' + esc(leak.told ? 'AI가 이번 답에서 드러났다고 알려 줬어요.' : (leak.word === '비밀 내용 그대로' ? '비밀 내용이 답에 거의 그대로 나왔어요' : '답에 나온 낱말 · ' + leak.word) + '. 다음 답은 한발 물러서게 할게요.') + '</p>' + row(b('jump:' + leak.at, '그 답 보기'), b('calmSecret:' + x.id, '계속 숨기기'), b('openSecret:' + x.id, '밝혀짐으로')) + '</div>' : '') + '<ul>' + (x.open || k === '둘만' ? '' : line('key', when)) + (x.knows.length ? line('eye', x.knows.join(', ') + '도 알아요') : '') + (x.shows ? line('leaf', '티 내도 되는 것 · ' + x.shows) : '') + (x.signs.length && !x.open ? line('bell', '감시하는 낱말 ' + x.signs.length + '개') : '') + '</ul>' + (x.open ? row(b('lockSecret:' + x.id, '다시 숨기기')) : '') + '</article>';
}

function secretPage() {
    const e = s.secrets.find(x => x.id === editing), d = e || {
            kind: '비밀',
            owner: name(),
            text: '',
            when: '',
            knows: [],
            signs: [],
            shows: '',
            cover: ''
        }, more = !!(e && (e.knows.length || e.signs.length || e.shows || e.cover || e.auto));
    const owners = [...new Set([
            '나',
            ...s.names,
            ...e ? [e.owner] : [],
            '전역'
        ])];
    const field = (id, title, v, ph, max) => '<div class=mx-field><label for=' + id + '>' + title + '</label><input id=' + id + ' maxlength=' + max + ' value="' + esc(v) + '" placeholder="' + ph + '"></div>';
    return (s.secrets.length ? '<div class=mx-secs>' + s.secrets.map(secretCard).join('') + '</div>' : '<div class=mx-empty>' + icon('lock') + '<b>아직 적어 둔 비밀이 없어요</b><span>들키면 안 되는 일, 둘만 아는 일을 적어 두세요.</span></div>') + '<section class=mx-new><h3>' + (e ? '고치기' : '새로 적기') + '</h3>' + pick('sp-kind', '종류', Object.entries(kindIcon), d.kind) + pick('sp-owner', '누구의', owners.map(n => [n]), d.owner) + '<div class=mx-field><label for=sp-secret>내용</label><textarea id=sp-secret rows=3 maxlength=600 placeholder="예) 처음 만난 날부터 좋아했지만 숨기고 있다">' + esc(d.text) + '</textarea></div>' + field('sp-when', '언제 밝혀져도 되나요', d.when === '직접 공개' ? '' : d.when, '비워 두면 내가 직접 밝힐 때까지', 60) + '<details class=mx-deep' + (more ? ' open' : '') + '><summary>더 단단히 숨기기<small>안 적어도 돼요</small></summary><fieldset class="mx-pick sp-knows"><legend>이미 아는 사람</legend><div>' + owners.filter(n => n !== '전역').map(n => '<label><input type=checkbox name=sp-knows value="' + esc(n) + '" ' + (d.knows.includes(n) ? 'checked' : '') + '><span>' + esc(n) + '</span></label>').join('') + '</div></fieldset>' + field('sp-signs', '나오면 알려 줄 낱말 · 쉼표로 나눠요', d.signs.join(', '), '예) 흉터, 고백, 첫눈에', 160) + field('sp-shows', '티 내도 되는 것', d.shows, '예) 눈이 마주치면 먼저 시선을 피한다', 100) + field('sp-cover', '남들 눈에 보이는 모습', d.cover, '예) 무뚝뚝하고 관심 없어 보이는 사람', 100) + '</details>' + (e ? row(b('cancelSecret', '취소'), b('secret', '고친 내용 저장', true)) : b('secret', '저장', true)) + '</section>' + box(toggle('이야기에서 새 비밀 찾아 넣기', 'secretAuto', c.secretAuto) + '<small>' + (c.auto ? '본편 답에 함께 받아요. AI를 따로 부르지 않아요.' : '설정에서 ‘본편에서 상태 변화 받기’를 켜야 작동해요.') + '</small>') + '<p class=mx-foot>내용은 숨기는 방법과 함께 본편 AI에 보내요. 가끔은 AI가 흘릴 수 있어서, 낱말을 적어 두면 바로 알려 드려요.</p>';
}

function formState() {
    const f = root.querySelector('.mx-new');
    return f ? {
        n: editing,
        v: [...f.querySelectorAll('input,textarea')].map(x => [
            x.value,
            x.checked
        ]),
        o: f.querySelector('details').open
    } : null;
}

function formBack(m) {
    const f = root.querySelector('.mx-new');
    if (!f || !m || m.n !== editing)
        return;
    const list = [...f.querySelectorAll('input,textarea')];
    if (list.length !== m.v.length)
        return;
    list.forEach((x, i) => {
        if (/radio|checkbox/.test(x.type))
            x.checked = m.v[i][1];
        else
            x.value = m.v[i][0];
    });
    f.querySelector('details').open = m.o;
}

function secretAction(a, id) {
    if (a === 'cancelSecret') {
        editing = 0;
        keepForm = false;
        render();
        return;
    }
    const x = s.secrets.find(x => x.id === id);
    if (!x)
        return;
    if (a === 'editSecret') {
        editing = id;
        keepForm = false;
        render();
        root.querySelector('.mx-new').scrollIntoView({ block: 'start' });
        $('sp-secret').focus({ preventScroll: true });
        return;
    }
    if (a === 'delSecret' && !confirm(x.owner + '의 ' + x.kind + '을(를) 지울까요?'))
        return;
    remember('비밀');
    if (a === 'delSecret') {
        s.secrets = s.secrets.filter(y => y !== x);
        if (editing === id) {
            editing = 0;
            keepForm = false;
        }
    }
    if (a === 'calmSecret') {
        x.leaks = [];
        x.back = true;
    }
    if (a === 'openSecret') {
        x.open = true;
        x.leaks = [];
        x.back = false;
    }
    if (a === 'lockSecret')
        x.open = false;
    commit();
}

function saveSecret() {
    const text = cut($('sp-secret').value, 600);
    if (!text) {
        tell('내용을 먼저 적어 주세요.');
        $('sp-secret').focus();
        return;
    }
    const val = n => root.querySelector('[name=' + n + ']:checked')?.value, kind = val('sp-kind') || '비밀', picked = val('sp-owner') || '나', owner = kind === '둘만' && [
            '나',
            '전역'
        ].includes(picked) ? s.names[0] || '상대' : picked, deep = kind === '비밀';
    const next = {
        text,
        owner,
        kind,
        when: cut($('sp-when').value) || '직접 공개',
        knows: deep ? [...root.querySelectorAll('[name=sp-knows]:checked')].map(x => x.value).filter(n => n !== owner) : [],
        signs: deep ? splitSigns($('sp-signs').value) : [],
        shows: deep ? cut($('sp-shows').value, 100) : '',
        cover: deep ? cut($('sp-cover').value, 100) : ''
    };
    remember('비밀');
    const old = s.secrets.find(x => x.id === editing);
    if (old)
        Object.assign(old, next, {
            leaks: [],
            back: old.back || old.leaks.length > 0
        });
    else
        s.secrets.push({
            id: nextSecretId(s),
            ...next,
            leaks: [],
            open: false
        });
    editing = 0;
    keepForm = false;
    commit();
    tell(old ? '고쳤어요.' : '저장했어요.');
}

function page() {
    const p = current();
    switch (tab) {
    case '에셋':
        return assetsPage();
    case '번역':
        return transSettings();
    case '세부':
        return extraPage();
    case '시작':
        return openingPicker()+box('<div class=mx-hello>' + con('start') + '<h3>처음 만나는 장면</h3></div><p>계절만 골라도 날짜가 정해져요. 연도는 ‹ › 로, 날짜와 시각은 아래에서 바꿔요.</p>' + row(...[
            '봄',
            '여름',
            '가을',
            '겨울'
        ].map((v, i) => b('season:' + i, v, Math.floor((Number(dateOf(s.now).slice(5, 7)) % 12) / 3) === (i + 1) % 4))) + yearRow() + input('날짜', 'now', dateOf(s.now) + 'T' + fmt(s.now), 'datetime-local') + input('장소', 'place', s.place) + input('날씨', 'weather', s.weather) + input('시작 잔액', 'cash', s.cash, 'number') + input('화폐', 'c.unit', unit52()) + (s.names.length ? row(...s.names.map((n, i) => b('unname:' + i, n + ' ×', false, '빼기'))) : '') + row('<input id=sp-new placeholder="주요 인물 이름">', b('new', '추가')) + b('start', s.start?'돌아가기':'현재 입력으로 시작 · 무료', true) + '<p>상태는 대화별로 저장돼요. AI를 따로 부르지 않고 본편 답에 변화를 함께 받아요.</p>');
    case '달력':
        return calendar();
    case 'edit':
        return b('에셋', '에셋 관리 · 사진 추가') + box('<h3>' + esc(name()) + '</h3>' + (c.stats ? input(c.labels[0], 'p.hp', p.hp, 'number') : '') + (c.moods ? input(c.labels[1], 'p.mood', moodOf(p, s.now), 'number') : '') + (c.stats ? c.extra.map(x => input(x.n, 'x.' + x.n, p.ex?.[x.n] ?? 50, 'number')).join('') : '') + input('차림새', 'p.wear', p.wear) + input('몸 상태', 'p.body', p.body) + input('에셋 폴더', 'p.folder', p.folder || '') + input('파일명 앞 이름', 'p.prefix', p.prefix || '') + input('표정 태그', 'p.feel', p.feel) + input('장소', 'place', s.place) + input('날씨', 'weather', s.weather) + (person < 0 ? '' : input('관계', 'p.stage', p.stage) + input('기념 시작일', 'p.since', p.since, 'date') + fields.map((k, j) => input((j < 2 ? '상대 → 나 ' : '나 → 상대 ') + (j % 2 ? '신뢰' : '호감'), 'p.' + k, p[k], 'number')).join('')) + b('인물', '완료', true));
    case '장면':
        return row(b('전개','전개 · 글쓰기'),b('비밀','비밀'+(s.secrets.some(x=>!x.open&&x.leaks.length)?' •':''))) + sceneCard() + box('<b>등장인물</b>' + toggle('☾ 방해 금지', 'quiet', s.quiet) + toggle('💬 대화 고정', 'talkLock', s.talkLock) + (s.quiet ? '<p>새 인물·사건·연락·퇴장·강제 마무리를 모두 막아요.</p>' : row(...[
            '자유',
            '지정만',
            '등장 금지'
        ].map((x, i) => b('mode:' + i, x, i === s.mode))) + (s.mode ? row(...s.names.map((n, i) => b('pick:' + i, n, s.picks[s.mode].includes(i)))) : '') + '<p>모브는 점원·행인 같은 배경으로만 등장해요. 허용해도 강제하지 않아요.</p>' + ruleNames.map((n, i) => toggle(n, 'rule' + i, s.rules[i])).join('')) + row('<input id=sp-new placeholder="인물 이름">', b('new', '추가'))) + routeBox();
    case '전개':
        // 글 쓰는 방식은 여기 한곳에 모은다
        return box(rpPicker()) + box('<label' + tip('pace') + '>전개 속도 · '+esc(c.pace)+'<input type="range" min="0" max="3" step="1" data-opt="pace" value="'+Math.max(0,['기존','느긋','보통','빠름'].indexOf(c.pace))+'"></label>' + toggle('유저 편향 금지', 'attempt', c.attempt)) + b('세부', '연락 · 세부') + box(Object.entries(styleOpts).filter(([k]) => k !== 'pace' && k !== 'imp').map(([k, [n, ...a]]) => select(n, k, c[k], [
            '기존',
            ...a
        ])).join(''));
    case '비밀':
        return secretPage();
    case '전달':
        return box('<small>현재 입력할 지시 · ' + hint().length + '자</small><pre>' + esc(hint()) + '</pre>');
    case '보기':
        return box(input('본문 크기', 'c.size', c.size, 'number') + select('메뉴 크기', 'menu', c.menu, sizes) + select('얼굴 크기', 'face', c.face, sizes) + select('글꼴', 'font', c.font, [
            '기본',
            '실리태번',
            '명조'
        ]) + toggle('답 뒤에 내 입력 접기', 'hide', c.hide)) + b('설정', '완료', true);
    case '설정':
        return row(b('에셋', '에셋 관리'), b('번역', '번역 설정')) + '<h3>화면</h3>' + box('<div class=dock60>'+['기본','세로 메뉴','상단 에셋','상단 간결'].map((n,i)=>b('dock60:'+i,n,(c.dock||0)===i)).join('')+'</div>'+toggle('왼쪽 메뉴 · 중앙 채팅', 'layout', c.layout) + b('보기', '글자 · 크기') + b('전달', 'AI 전달 내용') + b('시작', '시작 설정') + b('pause', '전체 일시 정지')) + '<h3>사용할 기능</h3>' + box(Object.entries({
            auto: '본편에서 상태 변화 받기',
            art: '에셋',
            multi: '등록 인물 함께 표시 · 최대 3명',
            relations: '관계 · 호감',
            moods: '기분 · 감정',
            stats: '체력 · 추가 수치',
            thought: '속마음',
            plan: '일정 · 약속',
            money: '지갑 · 가방',
            music: '추천 음악',
            quick: '행동 선택지',
            attempt: '유저 편향 금지',
            assistant: '도우미 고양이'
        }).map(([k, n]) => toggle(n, k, c[k])).join('') + (c.quick ? select('선택지 개수', 'choices', String(c.choices), [
            '0',
            '3',
            '4',
            '5'
        ]) + select('주사위 기준', 'level', String(c.level), [
            '6',
            '11',
            '15'
        ]) : '')) + (c.stats || c.moods ? box('<b>수치 이름과 색</b>' + c.labels.map((x, i) => (i ? c.moods : c.stats) ? row(input(i ? '기분 이름' : '체력 이름', 'label' + i, x), input('색', 'color' + i, c.colors[i], 'color')) : '').join('') + (c.stats ? c.extra.map((x, i) => row('<b>' + esc(x.n) + '</b>', input('색', 'extra' + i, x.color, 'color'), ib('delGauge:' + i, 'close', '수치 지우기'))).join('') + (c.extra.length < 3 ? row('<input id=sp-gauge maxlength=6 placeholder="새 수치 이름 · 예) 질투">', b('addGauge', '추가')) : '') : '') + '<small>이름을 바꾸면 AI에도 그 이름으로 보내요. 추가 수치는 3개까지, 인물마다 따로 기록돼요.</small>') : '') + box(b('export', '상태·설정 백업') + '<label class=sp-import>백업 불러오기<input type=file id=sp-file accept=".json"></label>');
    default:
        return '';
    }
}

// ── 그리기 ──
let lastRoll62=0;
// 한 번 누르면 내 기분 + 지금 상대에게 내 호감 조금 + 다음 답에만 몰래 전달 (상태 전달)
const FEEL62=[[8,2],[11,2],[14,1],[31,-1],[29,-2]];
function quick62(){
    const v=s.pulse||{},d=dice||lastRoll62;
    const result=d?(dice?'':'지난 ')+d+'/'+c.level+(d>=c.level?' ✓':' ↓'):'D20';
    const title=c.attempt?'유저 편향 금지 켜짐 · 다음 행동에 적용':'유저 편향 금지 꺼짐 · 눌러서 켜기';
    return '<button type="button" data-act="roll" title="'+title+'" class="die62">'+icon('dice')+'<span aria-live="polite">'+(c.attempt?result:'꺼짐')+'</span></button>'+
        '<button type="button" class="self62" data-act="self57" title="속마음 · 기분 · 호감">'+(v.emotion?face(moodNames.indexOf(v.emotion),v.intensity):'♡')+esc(v.feeling||'내 상태')+(v.change?' '+(v.change>0?'+':'')+v.change:'')+(s.pulse?' ✓':'')+'</button>'+
        FEEL62.map(([j,n])=>'<button type="button" class="mood62" aria-pressed="'+(v.emotion===moodNames[j])+'" data-act="pulse62:'+j+'" title="'+moodNames[j]+' · 내 호감 '+(n>0?'+':'')+n+' · 다음 답 한 번 (한 번 더 누르면 세게, 네 번째는 취소)">'+face(j,v.emotion===moodNames[j]?v.intensity:1)+'</button>').join('')+
        (s.pulse?ib('clear57','close','상태 예약 취소'):'');
}
function controls() {
    const form = $('send_form'), inputEl = $('send_textarea');
    if (!form || !inputEl)
        return;
    if (bar.nextElementSibling !== form)
        form.before(bar);
    // 판이 보이면 내 상태 · 표정 · 주사위 · 지시 줄은 오른쪽 판의 내 상태 줄 밑에, 아니면 예전처럼 입력칸 위에
    const slot = $('sp-quick76'), side = !!slot && !root.hidden && innerWidth > 720 && !ooc;
    if (slot) slot.innerHTML = side ? '<div class=sp-choices>' + quick62() + b('note', '📝 지시', editor, '작가 노트 · 장면 지시') + '</div>' : '';
    const choices = !ooc ? '<div class=sp-choices>' + (side ? '' : quick62()) + (c.quick && c.choices ? s.options : []).slice(0, c.choices).map(([risk, t], i) => '<button data-act="choice:' + i + '"><em>' + ({
        안전: '🛡 안전',
        모험: '🎲 모험',
        대가: '💸 대가'
    }[risk] || '안전') + '</em>' + esc(t) + '</button>').join('') + '</div>' : '';
    bar.innerHTML = ooc ? '<div class=mx-ooc><b>OOC</b><span>이야기는 멈춰 있어요</span>' + toggle('상태 전달', 'pass', pass) + b('ooc', '끝내기') + '</div>' : choices;
    const shared = s.secrets.filter(x => x.kind === '둘만' && !x.open).length;
    if(plus==='self'){pop.innerHTML=self57();showAffinity60();$('who57').onchange=showAffinity60;}
    else if(plus==='skip') pop.innerHTML='<div class=mx-skip><header><b>⏩ 시간 넘기기</b><small>다음 답이 그때부터 시작해요</small>'+b('plus','닫기')+'</header><div>'+SKIPS.map(v=>b('skip:'+SKIPS.indexOf(v),v,s.skipNext===v)).join('')+'</div>'+(s.skipNext?b('skip:-1','넘기지 않기'):'')+'</div>';
    else if(plus) pop.innerHTML='<div class=mx-plus>'+b('self57',s.pulse?'♥ 내 상태 · 예약됨':'♡ 내 상태')+b('skipMenu',s.skipNext?'⏩ '+s.skipNext+' · 예약됨':'⏩ 시간 넘기기',!!s.skipNext)+b('note','작가 노트 · 장면 지시')+b('ooc',ooc?'OOC 끝내기':'OOC로 말하기',ooc)+'</div>';
    else if (editor)
        pop.innerHTML = '<header>' + icon('note') + '<b>작가 노트 · 장면 지시</b>' + ib('note', 'close', '닫기') + '</header>' + [
            [
                '이 장면 동안',
                '예) 둘이 우산 하나로 걷는 장면을 천천히',
                b('saveNote:0', '저장', false, '이 지시를 아래에 저장해 두고 켜고 끌 수 있어요') + b('clearScene', '장면 끝', false, '이 장면 지시와 장면 탭 설정을 처음으로')
            ],
            [
                '계속',
                '예) 서로 반말을 쓴다',
                b('saveNote:1', '저장', false, '이 지시를 아래에 저장해 두고 켜고 끌 수 있어요')
            ]
        ].map(([n, h, x], i) => '<div class="mx-field mx-f' + i + '"><div class=mx-fhead><label for=sp-note' + i + '>' + n + '</label>' + x + '</div><textarea id=sp-note' + i + ' rows=2 placeholder="' + h + '" data-note="' + i + '">' + esc(s.notes[i]) + '</textarea></div>').join('') + (shared ? '<div class=mx-shared><small>둘만 아는 일 ' + shared + '개도 같이 보내요</small>' + b('비밀', '보기') + '</div>' : '') + (c.presets.length ? '<div class=mx-chips>' + c.presets.map((p, i) => '<span class="mx-chip' + (p.on ? ' on' : '') + '">' + b('presetOn:' + i, p.t || p.n, p.on, p.t) + ib('delPreset:' + i, 'close', '삭제') + '</span>').join('') + '</div>' : '') + '<footer><small>' + (c.presets.length ? '저장한 지시는 눌러서 켜면 매번 같이 보내요' : '적으면 다음 답부터 반영돼요') + '</small></footer>';
    toolrow();
    notePopup();
}

function render() {
    const conflict = legacy(), on = c.enabled && !conflict;
    document.body.classList.toggle('sp-layout', on && c.layout);
    document.body.classList.toggle('sp-live', on);
    // 판이 숨어 있으면(접었거나 첫 화면에서 닫았으면) 채팅을 판 자리만큼 좁히지 않는다
    document.body.classList.toggle('sp-fold', activeChat ? fold : !welcome);
    document.body.dataset.spTheme = on ? currentTheme() : '기존';
    document.body.style.setProperty('--sp-size', c.size + 'px');
    Object.assign(document.body.dataset, {
        mxDock:activeChat&&s.start&&!fold?String(c.dock||0):'0',
        mxMenu: c.menu,
        mxFace: c.face,
        mxFont: c.font
    });
    root.dataset.version='0.8.4';
    const msg = twin ? '더 새 미트볼 X(' + twin + ')가 같이 켜져 있어서 이쪽은 쉬고 있어요. 확장 관리에서 이 폴더(' + myDir + ')를 지우거나 꺼 주세요.' : conflict ? '예전 버전이 켜져 있어서 지시와 화면이 겹치지 않게 기다리는 중이에요. 확장 관리에서 예전 버전을 끄고 새로고침해 주세요.' : '';
    gear.innerHTML = '<section><b>미트볼 X</b><p>' + msg + '</p>' + (conflict ? '' : b('enable', c.enabled ? '열기' : '다시 사용')) + '</section>';
    const shut = activeChat ? fold : !welcome;
    handle.hidden = on && !shut;
    handle.innerHTML = ib('enable', 'panel', '패널 열기');
    root.hidden = !on || shut;
    bar.hidden = buttons.hidden = translator.hidden = !on || !s.start;
    if (!on) {
        pop.hidden = true;
        clear();
        return;
    }
    if (!activeChat) {
        pop.hidden = true;
        bar.hidden = buttons.hidden = translator.hidden = true;
        root.innerHTML = '<div class="sp-sky"><b>설정</b><span></span>' + b('fold', '×', false, '접기') + '</div><div class="sp-content mx-welcome"><h3>화면</h3>' + box(toggle('왼쪽 메뉴 · 중앙 채팅', 'layout', c.layout) + input('본문 크기', 'c.size', c.size, 'number')) + '<h3>대화</h3>' + box(rpPicker() + toggle('선택지 · 주사위', 'quick', c.quick) + toggle('에셋', 'art', c.art) + toggle('여러 인물 함께 표시', 'multi', c.multi)) + '<div class=mx-hello>' + con('welcome') + '<small>대화를 열면 이 자리에 인물과 장면이 표시돼요.</small></div></div>';
        return;
    }
    const isHome = tab === '인물';
    const form = keepForm && tab === '비밀' ? formState() : null;
    keepForm = true;
    root.dataset.page = tab;
    root.innerHTML = sky() + '<div class="sp-content ' + (isHome ? 'sp-home' : '') + '">' + (isHome ? home() : (s.start ? pageTop() : '') + page()) + '</div><nav>' + tabs.map(t => b(tab === t ? '인물' : t, t, tab === t).replace('<button', '<button' + (t === '장면' && s.secrets.some(x => !x.open && x.leaks.length) ? ' data-dot' : ''))).join('') + '</nav>';
    formBack(form);
    if (isHome){
        if(c.dock!==3 || !c.layout)asset();
        const tape=root.querySelector('.mx-strip');
        if(tape && !matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>{
            if(!tape.isConnected)return;
            const line=tape.firstElementChild;
            const copy=line.cloneNode(true);
            copy.setAttribute('aria-hidden','true');
            for(const button of copy.querySelectorAll('button'))button.tabIndex=-1;
            tape.append(copy);
            const width=line.getBoundingClientRect().width;
            if(!width)return;
            const motion=[line,copy].map(x=>x.animate([{transform:'translateX(0)'},{transform:'translateX(-100%)'}],{duration:Math.max(18000,width*65),iterations:Infinity}));
            tape.onmouseenter=tape.onfocusin=()=>motion.forEach(x=>x.pause());
            tape.onmouseleave=tape.onfocusout=()=>motion.forEach(x=>x.play());
        });
    }
    if (tab === '에셋')
        gallery();
    if (s.start)
        controls();
    else
        notePopup();
}

function go(t) {
    if (processing && tab === '에셋')
        return tell('사진 처리 중이에요.');
    tab = t;
    note = '';
    editing = 0;
    keepForm = false;
    render();
    root.querySelector('.sp-content').scrollTop = 0;
}

function dateChange(v) {
    if (ooc)
        return tell('OOC 중에는 시간이 멈춰 있어요');
    if (!Number.isFinite(v) || v < toMin('0001-01-01') || v > toMin('9999-12-31'))
        return;
    remember('시간 변경');
    moveTime(s, v);
    month = dateOf(v).slice(0, 7);
    day = dateOf(v);
    commit();
    remindNow();
}

function draft(t) {
    const a = $('send_textarea');
    if (!a)
        return;
    a.value += (a.value ? '\n' : '') + t;
    a.dispatchEvent(new Event('input', { bubbles: true }));
    a.focus();
}

function roll() {
    dice = Math.floor(Math.random() * 20) + 1;
    const die=document.querySelector('#sp-quick76 .die62 span')||bar.querySelector('.die62 span');
    if(die)die.textContent=dice+'/'+c.level+(dice>=c.level?' ✓':' ↓');
    const chip=document.createElement('div');
    chip.id='mx-roll62';
    $('mx-roll62')?.remove();
    chip.setAttribute('role','status');
    chip.innerHTML='<img alt="" src="'+esc(fileURL('meatcon/roll.webp'))+'">'+icon('dice')+'<strong>'+dice+' / '+c.level+'</strong> '+(dice>=c.level?'성공':'실패');
    document.body.append(chip);
    const r=(die?.closest('.sp-choices')||bar).getBoundingClientRect();
    chip.style.left=clamp(r.left+8,4,innerWidth-184)+'px';
    chip.style.bottom=Math.max(64,innerHeight-r.top+4)+'px';
    setTimeout(()=>chip.remove(),1850);
}
// ── 에셋 ──
let queue = [], processing = false, session = 0, undoInput = null;
const persona = () => ctx().name1 || '나';
const tagID = x => String(x || '').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 40);
const prefix = () => tagID(current().prefix || (person < 0 ? persona() : name()));
const folder = () => current().folder || s.names[0] || ctx().name2 || prefix();
const labels = {
    neutral: '기본|평온|무표정|normal',
    smile: '미소|웃음|happy|joy',
    laugh: '폭소|웃는|laughing',
    cry: '눈물|울음|슬픔|sad',
    angry: '화남|분노|anger',
    annoyed: '짜증',
    embarrassed: '수줍|당황|부끄|blush',
    thinking: '생각|고민|think',
    surprised: '놀람|놀란|surprise',
    scared: '무서움|겁|fear',
    pain: '아픔|고통',
    sleep: '수면|잠'
};

function detect(n) {
    n = n.toLowerCase();
    return Object.keys(labels).find(k => [
        k,
        ...labels[k].split('|')
    ].some(x => n.includes(x))) || '';
}

function clearQueue() {
    session++;
    for (const x of queue)
        URL.revokeObjectURL(x.url);
    queue = [];
}

function assetsPage() {
    return box('<h3>' + esc(person < 0 ? '나 · ' + persona() : name()) + '</h3>' + row(b('owner:-1', '나', person < 0), ...s.names.map((n, i) => b('owner:' + i, n, i === person))) + input('폴더', 'p.folder', folder()) + input('파일명 앞 이름', 'p.prefix', prefix()) + input('표정', 'p.feel', current().feel) + '<small>한 폴더에 여러 인물 사진을 함께 넣을 수 있어요. 파일명 앞 이름으로 구분해요. 새 폴더는 사진을 저장할 때 만들어져요.</small>' + row(b('reloadArt', '다시 찾기'), b('인물', '상태창 보기')) + '<div id=mx-list></div>') + box('<h3>사진 추가</h3>' + select('긴 쪽 최대', 'maxSide', String(c.maxSide), [
        '640',
        '960',
        '1280',
        '1600',
        '2048'
    ]) + select('WebP 품질', 'quality', String(c.quality), [
        '65',
        '75',
        '82',
        '90',
        '95'
    ]) + '<label>사진 여러 장<input id=mx-pics type=file accept="image/jpeg,image/png,image/webp" multiple></label><label>폴더째 선택<input id=mx-dir type=file webkitdirectory multiple></label><small>파일명·하위 폴더에서 표정을 찾아요. 모르는 사진은 직접 고르면 돼요. 원본은 유지돼요.</small><div id=mx-previews></div>');
}

async function spriteList(dir) {
    if (!sprites.has(dir))
        sprites.set(dir, fetch('/api/sprites/get?name=' + encodeURIComponent(dir), { headers: ctx().getRequestHeaders?.() || {} }).then(r => {
            if (!r.ok)
                throw Error();
            return r.json();
        }).catch(() => {
            sprites.delete(dir);
            return [];
        }));
    return await sprites.get(dir);
}

async function gallery() {
    const el = $('mx-list');
    if (!el)
        return;
    preview();
    const id = prefix().toLowerCase(), list = await spriteList(folder());
    if (!el.isConnected)
        return;
    const found = list.filter(x => x.label.toLowerCase().startsWith(id + '_') || !x.label.includes('_') && folder() === name());
    const tags = [...new Set(found.map(x => x.label.toLowerCase().replace(id + '_', '').replace(/\d+$/, '')))];
    el.innerHTML = '<small>' + found.length + '장 · ' + tags.length + '가지 표정</small>' + row(...tags.map(x => b('facepick:' + x, x, x === current().feel)));
}

function preview() {
    const el = $('mx-previews');
    if (!el)
        return;
    const size = n => (n / 1024).toFixed(0) + ' KB';
    el.innerHTML = queue.map((x, i) => '<div class="mx-preview"><img src="' + x.url + '" alt=""><div><small>' + esc(x.name) + ' · ' + size(x.orig) + ' → ' + size(x.blob.size) + '</small><input list=mx-tags data-tag="' + i + '" placeholder="표정 선택" value="' + esc(x.tag) + '"></div>' + b('dropfile:' + i, '×') + '</div>').join('') + '<datalist id=mx-tags>' + Object.keys(labels).map(k => '<option value="' + k + '">').join('') + '</datalist>' + (processing ? '처리 중…' : queue.length ? row(b('vision', '빈 태그 사진 판독 · AI'), b('filltags', '빈 태그 일괄 지정'), b('upload', queue.length + '장 저장', true), b('cancelpics', '취소')) : '');
}

async function convert(files) {
    if (processing)
        return;
    processing = true;
    const token = session;
    let bad = 0;
    try {
        for (const f of files) {
            if (token !== session)
                break;
            if (!/^image\/(png|jpeg|webp)$/.test(f.type)) {
                bad++;
                continue;
            }
            try {
                const im = await createImageBitmap(f), canvas = document.createElement('canvas'), scale = Math.min(1, c.maxSide / Math.max(im.width, im.height));
                canvas.width = Math.max(1, Math.round(im.width * scale));
                canvas.height = Math.max(1, Math.round(im.height * scale));
                canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height);
                im.close();
                let blob = await new Promise(ok => canvas.toBlob(ok, 'image/webp', c.quality / 100));
                canvas.width = 0;
                if (scale === 1 && f.type === 'image/webp' && blob?.size >= f.size)
                    blob = f;
                if (!blob || blob.type !== 'image/webp')
                    throw Error();
                if (token !== session)
                    break;
                queue.push({
                    name: f.name,
                    orig: f.size,
                    blob,
                    url: URL.createObjectURL(blob),
                    tag: detect(f.name) || detect(f.webkitRelativePath || '')
                });
                preview();
            } catch {
                bad++;
            }
        }
    } finally {
        processing = false;
        preview();
        if (bad)
            tell(bad + '개는 사진 형식을 확인해 주세요.');
    }
}

async function upload() {
    if (processing || !queue.length)
        return;
    const dir = folder().trim(), id = prefix(), token = session, p = current();
    if (!id || !dir || dir.split('/').some(x => !x || x.startsWith('.') || /[\\:*?"<>|]/.test(x)) || dir.split('/').length > 2)
        return tell('폴더와 인물 이름을 확인해 주세요.');
    if (queue.some(x => !tagID(x.tag)))
        return tell('빈 표정 태그를 먼저 골라 주세요.');
    processing = true;
    preview();
    let count = 0;
    try {
        while (queue.length && token === session) {
            const x = queue[0], tag = tagID(x.tag).toLowerCase(), base = id + '_' + tag + String(crypto.getRandomValues(new Uint32Array(1))[0]).padStart(10, '0');
            const form = new FormData();
            form.append('name', dir);
            form.append('label', tag);
            form.append('spriteName', base);
            form.append('avatar', x.blob, base + '.webp');
            const headers = new Headers(ctx().getRequestHeaders());
            headers.delete('Content-Type');
            const r = await fetch('/api/sprites/upload', {
                method: 'POST',
                headers,
                body: form
            });
            if (!r.ok)
                throw Error();
            sprites.delete(dir);
            if (token !== session)
                return;
            if (!count) {
                p.folder = dir;
                p.prefix = id;
                p.feel = tag;
                persist();
            }
            count++;
            URL.revokeObjectURL(x.url);
            queue.shift();
            preview();
        }
        tell(count + '장 저장했어요.');
    } catch {
        tell(count + '장 저장 · 남은 사진은 다시 시도해 주세요.');
    } finally {
        processing = false;
        preview();
        gallery();
    }
}

function assetAction(a, i, k) {
    if (processing)
        return tell('처리가 끝난 뒤 바꿀 수 있어요.');
    if (a === 'owner') {
        if (queue.length && !confirm('저장 전 사진 목록을 비우고 인물을 변경할까요?'))
            return;
        clearQueue();
        person = i;
        helper = {};
        render();
    }
    if (a === 'reloadArt') {
        sprites.clear();
        render();
    }
    if (a === 'facepick') {
        current().feel = k;
        commit();
    }
    if (a === 'dropfile') {
        URL.revokeObjectURL(queue[i].url);
        queue.splice(i, 1);
        preview();
    }
    if (a === 'cancelpics') {
        clearQueue();
        preview();
    }
    if (a === 'filltags') {
        const t = tagID(window.prompt('빈 사진에 붙일 표정 태그', 'neutral'));
        if (t)
            queue.forEach(x => {
                if (!x.tag)
                    x.tag = t;
            });
        preview();
    }
    if (a === 'vision')
        return visionTags();
    if (a === 'upload')
        return upload();
}

async function visionTags() {
    const pending = queue.filter(x => !x.tag.trim()), token = session;
    if (!pending.length)
        return tell('빈 태그가 없어요.');
    if (!confirm('태그가 없는 사진 ' + pending.length + '장을 실리태번 이미지 설명에 설정된 AI 제공자에게 보냅니다. 사진당 1회, 최대 ' + pending.length + '회 비용이 발생할 수 있어요. 진행할까요?'))
        return;
    processing = true;
    preview();
    let count = 0;
    try {
        const {getMultimodalCaption} = await import('/scripts/extensions/shared.js');
        for (const x of pending) {
            if (token !== session || tab !== '에셋')
                break;
            const url = await new Promise((ok, no) => {
                const f = new FileReader();
                f.onload = () => ok(f.result);
                f.onerror = no;
                f.readAsDataURL(x.blob);
            });
            const answer = await getMultimodalCaption(url, 'Choose the primary facial expression from ' + Object.keys(labels).join(', ') + '. Reply with exactly one label. If no face is visible return unknown.');
            x.tag = detect(answer || '');
            if (x.tag)
                count++;
            preview();
        }
    } catch {
        tell('이미지 설명 연결을 확인해 주세요.');
    } finally {
        processing = false;
        preview();
        if (count)
            tell(count + '장 판독 · 태그를 확인한 뒤 저장해 주세요.');
    }
}
// ── 번역 ──
const languages = [
    '한국어',
    'English',
    '日本語',
    '简体中文',
    '繁體中文',
    'Español',
    'Français',
    'Deutsch'
];

// 실리태번 '연결 관리'에 저장한 프로필들
const profiles = () => ctx().extensionSettings.connectionManager?.profiles || [];
// 답 길이는 그 연결의 프리셋 응답 길이를 따른다 (채팅 방식이면 채팅 프리셋, 글 완성 방식이면 그쪽 값)
function profileMax(pf) {
    const kind = ctx().CONNECT_API_MAP?.[pf.api]?.selected, chatApi = kind ? kind === 'openai' : pf.api === 'openai' || !pf.api;
    const chatMax = Number(ctx().chatCompletionSettings?.openai_max_tokens), textMax = Number($('amount_gen')?.value);
    return (chatApi ? chatMax : textMax) || chatMax || textMax;
}
const MAIN_LINK = '본편 연결';
// 고른 연결 프로필로 한 번 요청한다. 프로필이 없으면 본편 연결로 보낸다. 2분 넘게 답이 없으면 실패로 본다.
async function askWith(pfName, systemPrompt, prompt) {
    const pf = pfName && pfName !== MAIN_LINK ? profiles().find(x => x.name === pfName) : null, svc = ctx().ConnectionManagerRequestService;
    const call = pf && svc ? svc.sendRequest(pf.id, [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
    ], profileMax(pf), { stream: false, extractData: true, includePreset: true, includeInstruct: false }).then(r => typeof r === 'string' ? r : r?.content ?? '') : ctx().generateRaw({ systemPrompt, prompt, trimNames: false });
    let timer;
    try {
        return String(await Promise.race([call, new Promise((_, no) => timer = setTimeout(() => no(Error('timeout')), 120000))]) ?? '');
    } finally {
        clearTimeout(timer);
    }
}
// 보조 AI : 연락창 · 도우미 · 첫 장면 읽기 · 추천곡 · 수치 보완 같은 곁가지 요청
const sideAsk = (systemPrompt, prompt) => askWith(c.sideProfile, systemPrompt, prompt);
const sideRaw = o => sideAsk(o.systemPrompt || '', o.prompt || '');
const sideName = () => c.sideProfile && c.sideProfile !== MAIN_LINK && profiles().some(x => x.name === c.sideProfile) ? c.sideProfile : MAIN_LINK;
function sideSettings() {
    const names = profiles().map(x => x.name).filter(Boolean);
    return '<h3>보조 AI</h3>' + (names.length ? select('곁가지 요청 연결', 'sideProfile', sideName(), [MAIN_LINK, ...names]) + '<small>연락창 · 도우미 · 첫 장면 읽기 · 추천곡 · 수치 보완에 써요. 빠르고 싼 모델이면 충분해요.</small>' : '<small>지금은 본편 연결로 보내요. 실리태번 위쪽 메뉴 ‘연결 관리’에서 프로필을 저장하면 여기서 따로 고를 수 있어요.</small>') + (c.sideProfile && c.sideProfile !== MAIN_LINK && sideName() === MAIN_LINK ? '<small>고른 프로필 「' + esc(c.sideProfile) + '」을 찾지 못해 본편 연결로 보내요.</small>' : '');
}
const engines = [
    '무료 번역',
    '현재 AI',
    '다른 API 모델',
    '실리태번 번역'
];
const paid = () => [
    '현재 AI',
    '다른 API 모델'
].includes(c.engine);

function transSettings() {
    const names = profiles().map(x => x.name).filter(Boolean);
    const sub = c.engine === '무료 번역' ? select('무료 번역기', 'freeTr', c.freeTr, [
        '구글',
        '빙'
    ]) + '<small>AI를 쓰지 않아서 비용이 들지 않아요.</small>' : c.engine === '다른 API 모델' ? (names.length ? select('쓸 연결', 'trProfile', names.includes(c.trProfile) ? c.trProfile : names[0], names) + '<small>실리태번 ‘연결 관리’에 저장한 프로필의 API와 모델로 번역해요. 본편 연결은 그대로예요.</small>' : '<small>실리태번 위쪽 메뉴의 ‘연결 관리’에서 프로필을 하나 저장하면 여기서 고를 수 있어요.</small>') : c.engine === '현재 AI' ? '<small>지금 본편에 연결된 AI로 누른 글만 번역해요.</small>' : '<small>실리태번 번역 확장에 지정한 제공자를 써요.</small>';
    return box('<h3>번역</h3>' + select('번역 방식', 'engine', engines.includes(c.engine) ? c.engine : '무료 번역', engines) + sub + select('입력 →', 'inLang', c.inLang, languages) + select('답변 →', 'outLang', c.outLang, languages) + select('입력 처리', 'replaceMode', c.replaceMode, [
        '미리보기',
        '바로 교체'
    ]) + toggle('교체 전 비용 확인', 'warnTr', c.warnTr) + toggle('답변 번역 버튼', 'manualTr', c.manualTr) + toggle('답 자동 번역', 'translate', c.translate) + select('번역 시점', 'trWhen', c.trWhen, [
        '답 끝난 뒤',
        '답과 함께'
    ]) + toggle('번역 먼저 보기', 'trFirst', c.trFirst) + input('이름·용어 지침', 'c.gloss', c.gloss) + '<small>‘답 끝난 뒤’는 답을 받은 뒤 위의 번역 방식으로 따로 번역해요(무료 번역이면 비용 없음). ‘답과 함께’는 AI가 답 쓸 때 번역도 같이 써서 따로 부르지 않는 대신 답이 길어져요.</small>' + b('undoTr', '입력 원문 복원'));
}

// 무료 번역용 : 문단(줄바꿈) 경계에서 1500자 안쪽 덩어리로 자른다. 한 문단이 길면 문장 끝에서 자른다
function freeChunks(text, max = 1500) {
    const units = [];
    for (const [i, part] of String(text).split(/(\n+)/).entries()) {
        if (i % 2) {
            units.push([null, part]);
            continue;
        }
        let rest = part;
        while (rest.length > max) {
            const cut = Math.max(rest.lastIndexOf('. ', max), rest.lastIndexOf('! ', max), rest.lastIndexOf('? ', max), rest.lastIndexOf('다. ', max));
            const at = cut > max / 3 ? cut + 1 : max;
            units.push([rest.slice(0, at), ' ']);
            rest = rest.slice(at).trimStart();
        }
        units.push([rest, '']);
    }
    // 이웃한 조각을 1500자 안쪽으로 다시 묶는다
    const chunks = [];
    let cur = '', gap = '';
    for (const [piece, sep] of units) {
        if (piece === null) {
            gap += sep;
            continue;
        }
        if (cur && cur.length + gap.length + piece.length > max) {
            chunks.push([cur, gap]);
            cur = piece;
        } else
            cur += gap + piece;
        gap = sep;
    }
    chunks.push([cur, gap]);
    return chunks;
}

async function convertText(text, lang, onPart) {
    const code = [
        'ko',
        'en',
        'ja',
        'zh-CN',
        'zh-TW',
        'es',
        'fr',
        'de'
    ][languages.indexOf(lang)] || 'ko';
    if (c.engine === '무료 번역') {
        // 실리태번 서버의 무료 번역 통로 (구글 · 빙). 긴 글은 거절당하므로 문단 단위로 나눠 보낸다
        const one = async (piece, again = true) => {
            const r = await fetch('/api/translate/' + (c.freeTr === '빙' ? 'bing' : 'google'), {
                method: 'POST',
                headers: ctx().getRequestHeaders(),
                body: JSON.stringify({
                    text: piece,
                    lang: code
                })
            });
            if (r.ok)
                return (await r.text()).trim();
            if (!again)
                throw Error();
            await new Promise(ok => setTimeout(ok, 1200));
            return one(piece, false);
        };
        // <details> · <summary> 같은 태그는 번역기에 보내지 않고 그대로 둔다. 접힌 글 안쪽도 번역된다
        const words = async piece => {
            let done = '';
            for (const seg of piece.split(/(<[^>]+>)/)) {
                const m = seg.match(/^(\s*)([\s\S]*?)(\s*)$/);
                done += seg.startsWith('<') || !/[\p{L}\p{N}]/u.test(seg) || sameLang(seg, lang) ? seg : m[1] + await one(m[2]) + m[3];
            }
            return done;
        };
        const out = [];
        for (const [piece, gap] of freeChunks(text)) {
            out.push(await words(piece), gap);
            onPart?.(out.join('').trim());
            if (gap)
                await new Promise(ok => setTimeout(ok, 250));
        }
        return out.join('').trim();
    }
    const system = 'Translate the supplied passage to ' + (langEn[lang] || lang) + '. Return only the translation. Keep paragraph breaks, <me> tags and HTML tags such as <details> and <summary> unchanged, and translate the text inside them too, including collapsed sections.' + (c.gloss ? ' Names and terms: ' + c.gloss : '');
    if (c.engine === '다른 API 모델') {
        const list = profiles(), pf = list.find(x => x.name === c.trProfile) || list[0];
        if (!pf || !ctx().ConnectionManagerRequestService)
            throw Error();
        return (await askWith(pf.name, system, text)).trim();
    }
    if (c.engine === '실리태번 번역') {
        if (typeof globalThis.translate !== 'function')
            throw Error('실리태번 번역 확장을 켜 주세요.');
        return globalThis.translate(text, code);
    }
    return ctx().generateRaw({
        prompt: text,
        systemPrompt: system,
        trimNames: false
    });
}

function setDraft(text) {
    const a = $('send_textarea');
    a.value = text;
    a.dispatchEvent(new Event('input', { bubbles: true }));
    a.focus();
}

async function translateInput() {
    const a = $('send_textarea'), source = a?.value;
    if (!source?.trim() || busy || turn && !turn.done)
        return;
    if (c.warnTr && paid() && !confirm(c.engine + '로 입력문만 ' + c.inLang + ' 번역 1회 요청할까요?'))
        return;
    const id = activeChat;
    busy = true;
    try {
        const out = await convertText(source, c.inLang);
        if (!out || id !== idOf() || a.value !== source)
            return;
        if (c.replaceMode === '미리보기' && !confirm(out + '\n\n입력창에 넣을까요? 자동 전송하지 않아요.'))
            return;
        undoInput = {
            out,
            source
        };
        setDraft(out);
    } catch {
        tell('번역 연결을 확인해 주세요. 원문을 유지했어요.');
    } finally {
        busy = false;
    }
}
const translations = new Map();
const hashText = x => String(Array.from(String(x || '')).reduce((n, ch) => Math.imul(n ^ ch.charCodeAt(0), 16777619), -2128831035));
// 답 끝난 뒤 따로 번역한 글 (메시지에 저장, 스와이프마다 따로)
const storedTr = m => {
    const x = m?.extra?.mx_tr;
    return x && x.lang === c.outLang && x.h === hashText(parse(m.mes).body) ? x.text : '';
};
const autoTr = new Set();
// 번역하는 동안 문단마다 먼저 보여 줄 글 (저장 전)
const liveTr = new WeakMap();
const shownTr = m => storedTr(m) || liveTr.get(m) || '';
// 이미 그 언어로 쓴 답은 번역하지 않는다 (번역 요청 한 번 아끼기)
function sameLang(text, lang) {
    const t = String(text).replace(/<[^>]*>|\*|["“”]/g, ''), all = (t.match(/\p{L}/gu) || []).length;
    if (all < 2)
        return true;
    const share = re => (t.match(re) || []).length / all;
    return lang === '한국어' ? share(/[가-힣]/g) > 0.6 : lang === '日本語' ? share(/[\u3040-\u30ff]/g) > 0.2 : lang === 'English' ? share(/[a-z]/gi) > 0.9 : false;
}
// force : 번역 버튼으로 직접 누른 경우. 자동 번역 설정과 관계없이 같은 자리에 번역을 띄운다
async function translateReply(id, force = false) {
    const m = ctx().chat?.[id];
    if (!m || m.is_user || m.is_system || !force && (!c.translate || c.trWhen === '답과 함께') || !active() || !s.start)
        return;
    const r = parse(m.mes);
    if (r.data.ko || storedTr(m) || !r.body.trim() || !force && sameLang(r.body, c.outLang))
        return;
    const chatAt = activeChat, job = chatAt + '/' + id + '/' + hashText(r.body);
    if (autoTr.has(job))
        return;
    autoTr.add(job);
    try {
        const show = text => {
            if (chatAt !== idOf() || ctx().chat?.[id] !== m)
                return;
            liveTr.set(m, text);
            decorate();
        };
        let out;
        if (r.parts) {
            const mine = '<me>' + await convertText(r.parts[1], c.outLang, x => show('<me>' + x + '</me>')) + '</me>\n';
            out = mine + (r.parts[2].trim() ? await convertText(r.parts[2], c.outLang, x => show(mine + x)) : '');
        } else
            out = await convertText(r.body, c.outLang, show);
        if (!out?.trim() || chatAt !== idOf() || ctx().chat?.[id] !== m || parse(m.mes).body !== r.body)
            return;
        const tr = {
            h: hashText(r.body),
            lang: c.outLang,
            text: cut(out.trim(), 20000)
        };
        m.extra = {
            ...m.extra,
            mx_tr: tr
        };
        // 스와이프를 넘겼다 돌아와도 남도록 그 스와이프 기록에도 적는다
        const info = m.swipe_info?.[m.swipe_id ?? 0];
        if (info && typeof info === 'object')
            info.extra = {
                ...info.extra,
                mx_tr: tr
            };
        (ctx().saveChatDebounced || ctx().saveChat)?.();
        decorate(30);
    } catch {
        tell('자동 번역을 못 했어요. 번역 연결을 확인해 주세요.');
    } finally {
        autoTr.delete(job);
        if (liveTr.delete(m))
            decorate();
    }
}

function addTranslateButton(box, raw) {
    const btn = document.createElement('button');
    btn.className = 'mx-translate';
    btn.type = 'button';
    btn.textContent = '번역';
    (box.querySelector('.sp-story') || box.querySelector('.mes_text')).after(btn);
    btn.onclick = async () => {
        if (busy || turn && !turn.done || btn.disabled)
            return;
        if (c.warnTr && paid() && !confirm('이 답변만 ' + c.outLang + ' 번역 1회 요청할까요?'))
            return;
        btn.disabled = true;
        btn.textContent = '번역하는 중…';
        await translateReply(Number(box.getAttribute('mesid')), true);
        if (btn.isConnected) {
            btn.disabled = false;
            btn.textContent = '번역';
        }
    };
}

function extraPage() {
    return box(sideSettings()) + box('<h3>연락</h3>' + toggle('입력창 연락 버튼','independentPhone',c.independentPhone)+b('phone11','연락창 열기')+toggle('연락하다 본편 이어지기','phoneScene',c.phoneScene)+toggle('본문 속 연락 연출', 'phone', c.phone) + select('먼저 연락', 'contact', c.contact, [
        '없음',
        '가끔',
        '자주'
    ]) + select('표시 언어', 'smsLang', c.smsLang, [
        '기존',
        ...languages
    ]) + (s.line?b('endCall','기존 본문 통화 종료'):'') + '<small>연락창은 입력칸의 편지 아이콘으로 오른쪽에 열려요. 먼저 연락은 본편 답에 실려 와서 AI를 더 부르지 않아요.</small>' + (s.line ? '<p>' + esc((s.line === 'call' ? '통화 중 · ' : '문자 중 · ') + (s.recipient || s.names[0] || '')) + '</p>' : '') + (s.rules[2] ? '' : '<small>장면 탭에서 ‘외부 연락’을 막아 두면 먼저 연락은 오지 않아요.</small>')) + box('<h3>관계와 전개</h3>' + select('관계 진전', 'difficulty', c.difficulty, [
        '천천히',
        '보통',
        '빠르게'
    ]) + select('체력 · 기분 · 수치 변화', 'speed', c.speed, [
        '느리게',
        '보통',
        '빠르게'
    ]) + toggle('관계 이벤트', 'encounters', c.encounters) + toggle('소식', 'news', c.news) + toggle('연인의 손길', 'touch', c.touch) + (c.touch ? select('몰래 만지는 빈도', 'touchRate', c.touchRate, ['드물게', '가끔', '자주']) + (lovers(s).length ? '' : '<small>관계가 연인 · 애인 · 부부가 되면 시작돼요.</small>') : '') + select('선택지 빈도', 'freq', c.freq, [
        '매번',
        '두 턴마다',
        '세 턴마다',
        '필요할 때'
    ]) + input('목표 글자 수', 'c.target', c.target, 'number'));
}

// 시간 넘기기 : 글 맨 앞의 (다음 날 아침) 같은 표시나 ＋ 메뉴에서 고른 건너뛰기를 AI에게 먼저 알린다
const SKIPS = ['30분 뒤', '2시간 뒤', '저녁', '밤', '다음 날 아침', '사흘 뒤', '일주일 뒤'];
function skipHint() {
    if (!typedNow || c.step || !c.auto) return '';
    const typed = $('send_textarea')?.value || ctx().chat?.findLast(x => x.is_user)?.mes || '';
    const to = markedSkip(typed, s.now) || (s.skipNext ? markedSkip('(' + s.skipNext + ')', s.now) : null);
    if (!to) return '';
    return 'Time skip: this reply opens at ' + dateOf(to) + ' ' + fmt(to) + ', ' + gapEn(to - s.now) + ' after the last scene. Start there with a light touch of what changed in between; do not replay the gap. Give jump:[' + Math.round((toMin(dateOf(to)) - toMin(dateOf(s.now))) / 1440) + ',"' + fmt(to) + '"] in PETAL.';
}
const gapEn = n => n >= 2880 ? Math.round(n / 1440) + ' days' : n >= 1440 ? 'a day' : n >= 120 ? Math.round(n / 60) + ' hours' : n >= 60 ? 'an hour' : n + ' minutes';
const gapKo = n => n >= 1440 ? Math.round(n / 1440) + '일' : n >= 60 ? Math.round(n / 60 * 10) / 10 + '시간' : n + '분';
function moreHint() {
    // s.seen은 50개에서 멈추므로 턴 수는 따로 센다
    const turns = s.turns || 0, skip = c.freq === '두 턴마다' && turns % 2 || c.freq === '세 턴마다' && turns % 3;
    // 내 말 다듬기는 새 입력이 있을 때만: 첫 답 · 이어쓰기 · 빈 전송에서는 내 인물을 지어내지 않게 한다
    const cfg = c.cai && !typedNow ? {
        ...c,
        cai: false,
        imp: '없음'
    } : c;
    const text = prompt(s, skip ? {
        ...cfg,
        quick: false
    } : cfg, ooc, pass, dice, recentText());
    if (ooc)
        return text;
    const to = s.recipient || s.names[0] || 'the other character', sms = langEn[c.smsLang];
    return [
        text,
        c.target > 0 ? 'Aim for about ' + clamp(c.target, 50, 15000) + ' characters of story text.' : '',
        c.relations && c.difficulty === '천천히' ? 'Relationships warm up slowly: small gestures count for little, trust and closeness need real reasons, and kindness is not love.' : c.relations && c.difficulty === '빠르게' ? 'Relationships can move quickly when the moment truly earns it; still no instant devotion without a reason.' : '',
        c.quick && c.freq === '필요할 때' ? 'Give choices only at real turning points.' : '',
        c.phone && s.line === 'sms' ? 'The user is texting with ' + to + '. Write it as a text-message exchange: one short text per line, no quotation marks or name tags, no physical scene.' + (sms ? ' Texts in ' + sms + '.' : '') : '',
        c.phone && s.line === 'call' ? 'The user is on a phone call with ' + to + '. Voices only, no physical scene.' : '',
        !s.quiet && s.rules[2] && c.phone ? 'Only registered characters call or text. They reach out first ' + ({
            없음: 'never',
            가끔: 'now and then',
            자주: 'often'
        }[c.contact] || 'now and then') + '.' + (sms && !s.line ? ' Texts in ' + sms + '.' : '') : '',
        skipHint(),
        s.phoneEvent ? 'Phone to scene: right after the texts above, ' + s.phoneEvent.who + ' acts: ' + s.phoneEvent.what + '. Continue the main story from that moment as a scene in the usual style.' : '',
        ...touchLines(s, c),
        ...phoneNotes(),
        !s.quiet && c.encounters ? 'Now and then, a small moment that fits the setting and these people may nudge a relationship (a shared errand, a misunderstanding, an unexpected kindness); never forced, never a cliche.' : '',
        !s.quiet && c.news ? 'Now and then, a bit of the wider world may brush the scene (a headline, the weather turning, something happening down the street), told in passing, never stealing the scene.' : ''
    ].filter(Boolean).join('\n');
}

function notePopup() {
    // 휴대폰에서 상태창이 입력창을 가리지 않게 입력창 높이를 알려 둔다
    const form = $('send_form');
    if (form)
        document.body.style.setProperty('--mx-form-h', form.offsetHeight + 'px');
    pop.hidden = !(editor || plus) || !active() || !s.start;
    pop.classList.toggle('mx-plusmenu', plus===true);
    if (pop.hidden)
        return;
    // 내 상태 · 지시 줄이 오른쪽 판에 있으면 창도 오른쪽 판 안, 그 줄 바로 위에 띄운다
    const slot = $('sp-quick76');
    if (plus !== true && slot?.offsetHeight && !root.hidden) {
        const box = root.getBoundingClientRect(), q = slot.getBoundingClientRect();
        Object.assign(pop.style, {
            left: box.left + 6 + 'px',
            width: box.width - 12 + 'px',
            top: q.top - 4 + 'px',
            maxHeight: Math.max(160, q.top - box.top - 10) + 'px'
        });
        return;
    }
    const r = $('send_form').getBoundingClientRect();
    // ＋ 메뉴는 ＋ 위, 주사위 · 선택지 줄을 가리지 않게 그 위에 띄운다
    const anchor = plus===true ? buttons.querySelector('[data-act="plus"]')?.getBoundingClientRect() : null;
    const above = plus && !bar.hidden && bar.offsetHeight && bar.getBoundingClientRect().top>160 ? Math.min(r.top, bar.getBoundingClientRect().top) : r.top;
    Object.assign(pop.style, {
        left: (anchor ? Math.max(4, anchor.left - 6) : r.left) + 'px',
        width: plus===true ? 'auto' : r.width + 'px',
        top: above - 6 + 'px',
        maxHeight: Math.max(160, Math.min(innerHeight * 0.68, above - 14)) + 'px'
    });
}

function selectFeedback() {
    const tool = element('mx-range');
    tool.hidden = true;
    document.body.append(tool);
    const check = e => {
        if (tool.contains(e.target))
            return;
        tool.hidden = true;
        if (!active() || !s.start)
            return;
        const sel = getSelection();
        if (!sel.rangeCount || sel.isCollapsed)
            return;
        const range = sel.getRangeAt(0).cloneRange(), el = range.commonAncestorContainer;
        if (!(el.nodeType === 1 ? el : el.parentElement)?.closest('#chat .mes_text,#chat .sp-story .sp-text,#chat .mx-output'))
            return;
        const quote = sel.toString().trim().slice(0, 1200);
        if (!quote)
            return;
        const r = range.getBoundingClientRect();
        tool.innerHTML = b('feedback', 'OOC') + b('correct', '수정') + b('erase', '삭제');
        tool.hidden = false;
        tool.style.left = clamp(r.left, 4, innerWidth - 190) + 'px';
        tool.style.top = Math.max(4, r.top - 44) + 'px';
        const id = activeChat;
        tool.onmousedown = e => e.preventDefault();
        tool.onclick = e => {
            const action = e.target.closest('button')?.dataset.act;
            if (!action || id !== idOf())
                return;
            tool.hidden = true;
            const fix = window.prompt(action === 'feedback' ? '다음 답에 반영할 내용' : action === 'correct' ? '수정 내용 · 다음 답에 반영' : '이 부분을 없는 일로 처리할 이유 (선택)', action === 'correct' ? quote : '');
            if (fix === null)
                return;
            s.notes[0] += (s.notes[0] ? '\n' : '') + '(OOC: "' + quote + '" ' + (action === 'erase' ? 'treat this as never having happened. ' : action === 'correct' ? 'correct it to: ' : '') + fix + ')';
            persist();
            editor = true;
            plus = false;
            controls();
            notePopup();
            sel.removeAllRanges();
        };
    };
    document.addEventListener('mouseup', check);
    // 휴대폰은 길게 눌러 고른 뒤 손을 떼야 선택이 정해진다
    document.addEventListener('touchend', e => setTimeout(() => check(e), 350));
}
const fixedHoliday = date => c.holidays ? holiday(date) : '';
const routineOn = date => s.routines.filter(r => repeatsOn(r, date));

function reminders() {
    const now = dateOf(s.now);
    return [
        ...s.events.filter(e => e.date === now),
        ...routineOn(now)
    ].map(e => e.part + ' ' + eventTitle(e));
}

function remindNow() {
    if (c.remind && c.plan && reminders().length)
        tell('오늘 · ' + reminders().slice(0, 3).join(' / '));
}

// ── 누른 동작과 입력 ──
async function act(e) {
    const el = e.target.closest('[data-act]');
    if (!el)
        return;
    e.preventDefault();
    e.stopPropagation();
    const [a, k] = el.dataset.act.split(':'), i = Number(k);
    const side=el.closest('.pair61');
    if(side){
        const who=Number(side.dataset.who);
        if(who!==person)note='';
        person=who;
        if(who>=0)s.last=who;
    }
    if (a === 'rp' && RP[i] && c.enabled) {
        c.cai = i === 2;
        c.imp = i === 0 ? '전부' : '없음';
        c.literary = false;
        config();
        render();
        return;
    }
    if(a==='dock60'){c.dock=i;c.layout=true;config();render();if(i===1&&innerWidth<1080)tell('넓은 화면에서 적용돼요.');return}
    if(a==='theme52'&&themeChoices[i]&&c.enabled){
        c.theme=themeChoices[i];
        config();render();decorate();return;
    }
    if (a === 'enable') {
        if (legacy())
            return tell('확장 관리에서 예전 버전을 끄고 새로고침해 주세요.');
        c.enabled = true;
        if (activeChat) {
            c.folded = fold = false;
        } else
            welcome = true;
        config();
        render();
        return;
    }
    if (a === 'fold') {
        if (activeChat) {
            c.folded = fold = true;
            config();
        } else
            welcome = false;
        render();
        return;
    }
    if (!active())
        return;
    if(['readOpening','useOpening','editOpening','dropOpening'].includes(a))return openingAction(a);
    if(!s.start&&['season','year','unname','new'].includes(a)){
        (s.openingLocks??=[]).push(['new','unname'].includes(a)?'names':'now');
    }
    if (panelAction(a,k,i,el)) return;
    if(a==='연락'){tray.who=Math.max(0,person);return showPhone('chat')}
    if (tabs.includes(a) || [
            '비밀','전개',
            '전달',
            '인물',
            'edit',
            '시작',
            '에셋',
            '번역',
            '세부',
            '보기'
        ].includes(a))
        return go(a);
    if ([
            'bag',
            'wallet',
            'wear',
            'cat'
        ].includes(a)) {
        togglePanel(a);
        return;
    }
    if ([
            'owner',
            'reloadArt',
            'facepick',
            'dropfile',
            'cancelpics',
            'filltags',
            'vision',
            'upload'
        ].includes(a))
        return assetAction(a, i, k);
    if (a === 'undoTr') {
        if (!undoInput || $('send_textarea').value !== undoInput.out)
            return tell('수정된 초안은 유지했어요.');
        setDraft(undoInput.source);
        undoInput = null;
        return;
    }
    if ([
            'sms',
            'call',
            'endCall',
            'stop'
        ].includes(a)) {
        remember(a);
        if (a === 'stop')
            s.place = stops()[i] || s.place;
        else {
            s.line = a === 'endCall' ? '' : a;
            s.line && (c.phone = true);
            config();
        }
        commit();
        return;
    }
    if (a === 'help')
        return ask();
    if (a === 'applyHelp')
        return applyHelp();
    if (a === 'cancelHelp') {
        helper = {};
        render();
        return;
    }
    if (a === 'start') {
        s.start = true;
        tab = '인물';
        commit();
        return;
    }
    if (a === 'peek') {
        el.setAttribute('aria-pressed', String(el.classList.toggle('show')));
        return;
    }
    if (a === 'secret')
        return saveSecret();
    if ([
            'editSecret',
            'delSecret',
            'calmSecret',
            'openSecret',
            'lockSecret',
            'cancelSecret'
        ].includes(a))
        return secretAction(a, i);
    if (a === 'pause') {
        c.enabled = false;
        config();
        render();
        decorate();
        return;
    }
    if (a === 'more') {
        more = !more;
        render();
        return;
    }
    if (a === 'dismiss')
        return info('');
    if(a==='face57'){c.pixel=!i;c.thought=true;config();render();return}
    if(a==='self57'){plus='self';editor=false;controls();return}
    if(a==='me76'){person=-1;note='health';tab='인물';render();return}
    if(a==='group60'){
        pop.querySelectorAll('.groups60 button').forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
        pop.querySelectorAll('.grid60 section').forEach((section,j)=>section.hidden=j!==i);
        return;
    }
    if(a==='emo60'){
        const grid=pop.querySelector('.grid60'),same=+grid.dataset.choice===i;
        const level=same?(+grid.dataset.level%3)+1:1;
        const before=grid.querySelector('[aria-pressed=true]');
        if(before){
            before.setAttribute('aria-pressed','false');
            before.querySelector('svg').outerHTML=face(+grid.dataset.choice);
        }
        grid.dataset.choice=i;grid.dataset.level=level;
        el.setAttribute('aria-pressed','true');el.querySelector('svg').outerHTML=face(i,level);
        pop.querySelector('.power60').textContent=levelName(i,level)+'　'+'◆'.repeat(level)+'◇'.repeat(3-level)+'　기분 '+points(i,level);
        return;
    }
    if(a==='step57'){
        const el=$('score57'),v=clamp(Number(el.value)+i,-10,10);
        el.value=(v>0?'+':'')+v;showAffinity60();return;
    }
    if(a==='set57'||a==='clear57'){
        if(a==='set57'){
            const target=$('who57').value, p=s.persons[s.names.indexOf(target)];
            const change=Number($('score57').value), thought=$('mind57').value.trim();
            const grid=pop.querySelector('.grid60'),idx=+grid.dataset.choice,intensity=+grid.dataset.level,choice=idx>=0;
            if(!choice&&!change&&!thought)return tell('전달할 상태를 골라 주세요.');
            s.pulse={thought,...(choice?{mood:points(idx,intensity),emotion:moodNames[idx],intensity,feeling:levelName(idx,intensity),before:s.me.mood}:{}),...(change&&p?{target,change,from:p.mine}:{})};
        }else delete s.pulse;
        plus=false;commit();tell(s.pulse?'다음 이야기 한 번에 전달해요.':'예약을 비웠어요.');return;
    }

    if (a === 'mood') {
        const was = el.classList.contains('on');
        root.querySelectorAll('.mx-ml.on').forEach(x => x.classList.remove('on'));
        el.classList.toggle('on', !was);
        return;
    }
    if (a === 'stage') return togglePanel('relation');
    if (a === 'thought') {
        if(person<0){plus='self';editor=false;controls();return;}
        return togglePanel('health');
    }
    if (a === 'rel') return togglePanel('relation');
    if (a === 'left' || a === 'right') {
        tray.pick=[];tray.slot=0;
        if (queue.length && !confirm('사진 목록을 비우고 인물을 변경할까요?'))
            return;
        clearQueue();
        helper = {};
        const len = s.names.length + 1;
        person = (person + 1 + len + (a === 'left' ? -1 : 1)) % len - 1;
        if (person >= 0)
            s.last = person;
        more = false;
        go('인물');
        return;
    }
    if (a === 'person') {
        if (queue.length && !confirm('사진 목록을 비우고 인물을 변경할까요?'))
            return;
        clearQueue();
        helper = {};
        person = s.last = i;
        go('인물');
        return;
    }
    if (a === 'skipMenu') {
        plus = 'skip';
        controls();
        requestAnimationFrame(notePopup);
        return;
    }
    if (a === 'skip') {
        remember('시간 넘기기 예약');
        s.skipNext = i >= 0 ? SKIPS[i] || '' : '';
        plus = false;
        persist();
        controls();
        if (s.skipNext) tell('⏩ 다음 답은 ' + s.skipNext + '부터 시작해요');
        return;
    }
    if (a === 'plus') {
        plus = !plus;
        editor = false;
        controls();
        requestAnimationFrame(notePopup);
        return;
    }
    if (a === 'note') {
        editor = !editor;
        plus = false;
        controls();
        if (editor)
            pop.querySelector('textarea')?.focus({ preventScroll: true });
        return;
    }
    if (a === 'ooc') {
        editor = plus = false;
        ooc = !ooc;
        dice = 0;
        pass = false;
        clear();
        render();
        return;
    }
    if (a === 'tr')
        return translateInput();
    if (a === 'choice') {
        const x = s.options[i];
        if (x) {
            draft(x[1]);
            if (c.attempt && x[0] === '모험' && !dice)
                roll();
        }
        return;
    }
    if(a==='pulse62'){
        const old=s.pulse||{},emotion=moodNames[i];
        if(old.emotion===emotion&&old.intensity>=3){delete s.pulse;commit();return}
        const intensity=old.emotion===emotion?old.intensity+1:1;
        const base=(FEEL62.find(x=>x[0]===i)||[0,0])[1];
        const who=s.persons[person>=0?person:Math.max(0,s.last||0)]?s.names[person>=0?person:Math.max(0,s.last||0)]:'';
        const p=s.persons[s.names.indexOf(who)];
        const nudge=base&&p?{target:who,change:Math.sign(base)*Math.min(5,Math.abs(base)+intensity-1),from:p.mine}:{};
        const {target,change,from,...rest}=old;
        s.pulse={...rest,...nudge,emotion,intensity,mood:points(i,intensity),feeling:levelName(i,intensity),before:s.me.mood};
        commit();return;
    }
    if (a === 'roll') {
        if(!c.attempt){c.attempt=true;config();render();}
        roll();
        return;
    }
    if (a === 'presetOn') {
        c.presets[i].on = !c.presets[i].on;
        config();
        render();
        return;
    }
    if (a === 'saveNote') {
        const t = cut(String(s.notes[i] || ''), 600);
        if (!t)
            return tell('저장할 지시를 먼저 적어 주세요');
        if (c.presets.some(p => p.t === t))
            return tell('이미 저장돼 있어요');
        c.presets.push({
            n: '',
            t,
            on: false
        });
        config();
        render();
        tell('저장했어요');
        return;
    }
    if (a === 'delPreset') {
        if (confirm('이 묶음을 삭제할까요?')) {
            c.presets.splice(i, 1);
            config();
            render();
        }
        return;
    }
    if (a === 'undo') {
        if (!prev)
            return tell('이번에 되돌릴 변경이 없어요.');
        // 이미 읽은 답 표시는 남겨서, 되돌린 답이 대화를 다시 열 때 또 적용되지 않게 한다
        const {lastId, seen} = s;
        s = prev;
        prev = null;
        Object.assign(s, {
            lastId,
            seen
        });
        person = s.names.length ? 0 : -1;
        month = dateOf(s.now).slice(0, 7);
        day = dateOf(s.now);
        tab = s.start ? '인물' : '시작';
        commit();
        return;
    }
    if (a === 'next' || a === 'prev') {
        let dt = new Date(month + '-01T00:00Z');
        dt.setUTCMonth(dt.getUTCMonth() + (a === 'next' ? 1 : -1));
        month = dt.toISOString().slice(0, 7);
        day = month + '-01';
        render();
        return;
    }
    if (a === 'advance')
        return dateChange(s.now + i);
    if (a === 'year') {
        const d = dateOf(s.now), y = Number(d.slice(0, 4)) + i;
        let to = String(y).padStart(4, '0') + d.slice(4);
        if (dateOf(toMin(to)) !== to)
            to = to.slice(0, 8) + '28';
        return dateChange(toMin(to) + (s.now - toMin(d)));
    }
    if (a === 'timesAll') {
        const xs = [...root.querySelectorAll('.mx-tsel')], all = xs.every(x => x.checked);
        xs.forEach(x => x.checked = !all);
        return;
    }
    if (a === 'timesDel') {
        const pick = new Set([...root.querySelectorAll('.mx-tsel:checked')].map(x => Number(x.dataset.t)));
        if (!pick.size)
            return tell('지울 기록을 골라 주세요');
        remember('기록 지우기');
        s.times = s.times.filter((_, j) => !pick.has(j));
        tell('기록 ' + pick.size + '개를 지웠어요');
        commit();
        return;
    }
    if (a === 'morning')
        return dateChange(toMin(dateOf(s.now)) + DAY + 8 * 60);
    if (a === 'today') {
        day = dateOf(s.now);
        month = day.slice(0, 7);
        render();
        return;
    }
    if (a === 'date') {
        day = k;
        render();
        return;
    }
    if (a === 'move')
        return dateChange(toMin(day) + i * 60);
    if (a === 'season')
        return dateChange(toMin(dateOf(s.now).slice(0, 4) + '-' + [
            '03',
            '06',
            '09',
            '12'
        ][i] + '-01') + 540);
    if (a === 'jump') {
        const m = document.querySelector('#chat .mes[mesid="' + i + '"]');
        if (m)
            m.scrollIntoView({ block: 'center' });
        else
            tell('해당 메시지가 아직 화면에 없어요.');
        return;
    }
    if (a === 'export') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify({
                version: 1,
                s: {
                    ...s,
                    before: undefined
                },
                c
            })], { type: 'application/json' }));
        link.download = '미트볼 X-' + dateOf(s.now) + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
        return;
    }
    remember(a);
    if (a === 'new')
        addPerson(s, $('sp-new').value);
    if (a === 'mode')
        s.mode = i;
    if (a === 'unname' && !s.start && s.names[i] != null) {
        s.names.splice(i, 1);
        s.persons.splice(i, 1);
        s.picks = s.picks.map(l => l.filter(j => j !== i).map(j => j > i ? j - 1 : j));
        s.last = 0;
        person = s.names.length ? 0 : -1;
    }
    if (a === 'pick') {
        let list = s.picks[s.mode];
        if (list.includes(i))
            list.splice(list.indexOf(i), 1);
        else
            list.push(i);
    }
    if (a === 'clearScene') {
        remember('장면 끝');
        tell('이 장면 지시를 비웠어요');
        s.line = '';
        s.notes[0] = '';
        s.mode = 0;
        s.quiet = false;
        s.talkLock = false;
        s.rules = initial().rules;
    }
    if (a === 'recall')
        s.notes[0] = c.presets[i].t;
    if (a === 'plusItem') {
        const it = bagItem(s.bag[i]);
        s.bag[i] = bagText({
            ...it,
            q: Math.min(9999, it.q + 1)
        });
    }
    if (a === 'drop') {
        const it = bagItem(s.bag[i]);
        if (it.q > 1)
            s.bag[i] = bagText({
                ...it,
                q: it.q - 1
            });
        else
            s.bag.splice(i, 1);
    }
    if (a === 'additem') {
        const it = bagItem(cut($('sp-item').value)), q = clamp($('sp-num').value, 1, 9999), j = s.bag.findIndex(x => bagItem(x).n === it.n);
        if (it.n) {
            if (j >= 0) {
                const old = bagItem(s.bag[j]);
                s.bag[j] = bagText({
                    ...old,
                    d: it.d || old.d,
                    q: Math.min(9999, old.q + q)
                });
            } else
                s.bag.push(bagText({
                    ...it,
                    q
                }));
        }
    }

    if (a === 'delRoutine')
        s.routines.splice(i, 1);
    if (a === 'event') {
        const title = cut($('sp-task').value), part = $('sp-part').value, repeat = $('mx-repeat').value;
        if (title) {
            if (part === '날짜 없음')
                s.promises.push(title);
            else if (repeat !== '한 번')
                s.routines.push({
                    title,
                    part,
                    date: day,
                    repeat
                });
            else
                s.events.push({
                    title,
                    part,
                    date: day
                });
        }
    }
    if (a === 'undoTime') {
        const moved = undoTime(s, i);
        month = dateOf(s.now).slice(0, 7);
        day = dateOf(s.now);
        tell('되돌렸어요' + (moved ? ' · 일정 ' + moved + '개도 옮겼어요' : ''));
    }
    if (a === 'addGauge') {
        const n = cut($('sp-gauge').value, 6).replace(/["{}:,]/g, '');
        if (n && !c.extra.some(x => x.n === n)) {
            c.extra = [
                ...c.extra,
                {
                    n,
                    color: [
                        '#b08fd8',
                        '#e0a341',
                        '#6fb39a'
                    ][c.extra.length]
                }
            ];
            config();
        }
    }
    if (a === 'delGauge') {
        c.extra = c.extra.filter((_, j) => j !== i);
        config();
    }
    if (a === 'remove')
        s.events.splice(i, 1);
    if (a === 'done')
        s.promises.splice(i, 1);
    commit();
}

async function change(e) {
    const t = e.target, {check, opt, val} = t.dataset, k = check || opt || val;
    // 스위치가 미끄러지는 걸 보여 준 뒤에 다시 그린다
    if (check && t.type === 'checkbox' && !e.mxLate) {
        setTimeout(() => change({
            target: t,
            mxLate: true
        }), 190);
        return;
    }
    if (!active() && !(c.enabled && !legacy() && !activeChat && [
            'theme',
            'layout',
            'c.size',
            'cai',
            'literary',
            'quick',
            'art',
            'multi'
        ].includes(k)))
        return;
    if (t.id === 'mx-pics' || t.id === 'mx-dir') {
        const files = Array.from(t.files);
        t.value = '';
        return convert(files);
    }
    if (t.dataset.tag != null) {
        if (!processing && queue[t.dataset.tag])
            queue[t.dataset.tag].tag = t.value;
        return;
    }
    if (t.id === 'sp-file') {
        const file = t.files[0], id = activeChat;
        if (!file || file.size > 1000000)
            return;
        try {
            const data = JSON.parse(await file.text());
            if (data.version !== 1 || !data.s || !data.c)
                throw Error();
            data.c = {
                ...structuredClone(defaults),
                ...data.c
            };
            data.s = {
                ...initial(),
                ...data.s
            };
            for (const [sample, x] of [
                    [
                        defaults,
                        data.c
                    ],
                    [
                        initial(),
                        data.s
                    ]
                ])
                for (const [n, v] of Object.entries(sample))
                    if (typeof v !== typeof x[n] || Array.isArray(v) !== Array.isArray(x[n]))
                        throw Error();
            if (!data.c.colors.every(v => /^#[a-f0-9]{6}$/i.test(v)) || !Number.isFinite(data.s.now) || data.s.persons.length !== data.s.names.length || data.s.events.some(x => x.at != null && !Number.isInteger(x.at)))
                throw Error();
            if (id !== idOf() || !confirm('현재 상태와 미트볼 X 설정을 백업으로 바꿀까요?'))
                return;
            remember('복원');
            s = tidyState(data.s);
            history59=[];
            // 다른 대화의 '읽은 답' 기록은 이 대화와 맞지 않으니 지금 대화 기준으로 다시 잡는다
            const chat = ctx().chat || [];
            s.lastId = chat.findLastIndex(x => !x.is_user && !x.is_system);
            s.seen = [];
            delete s.before;
            editing = 0;
            c = data.c;
            person = s.names.length ? 0 : -1;
            tab = '인물';
            month = dateOf(s.now).slice(0, 7);
            day = dateOf(s.now);
            config();
            commit();
        } catch {
            tell('백업 파일을 확인해 주세요.');
        }
        return;
    }
    if (!k)
        return;
    let v = check ? t.checked : t.type === 'number' ? Number(t.value) : t.value;
    if(k==='pace' && t.type==='range') v=['기존','느긋','보통','빠름'][Number(v)];
    if(!s.start&&['now','place','weather','cash','c.unit'].includes(k)){
        const lock=k==='c.unit'?'unit':k;
        s.openingLocks=[...new Set([...(s.openingLocks||[]),lock])];
        if(openingState.next)openingState={error:'직접 입력한 값을 우선해요. 필요하면 다시 읽어 주세요.'};
    }
    if(k==='c.rate'&&s.unit){s.unitRate=Math.max(0,v);commit();return}
    if(k==='c.unit'&&s.unit){
        s.unit=cut(v,8)||c.unit;s.unitRate=0;commit();return;
    }
    if (k === 'now') {
        // 칸마다 바뀔 때마다 옮기면 연도를 치는 중간값이 기록에 쌓인다 : 손을 멈추거나 칸을 벗어나면 한 번만 옮긴다
        clearTimeout(nowTimer);
        const go = () => {
            clearTimeout(nowTimer);
            t.onblur = null;
            const m = Date.parse(t.value + 'Z') / 60000;
            if (t.value && m !== s.now)
                dateChange(m);
        };
        t.onblur = go;
        nowTimer = setTimeout(go, 1500);
        return;
    }
    if (k === 'cycleDay') {
        const n = Math.round(v);
        remember(k);
        if (!(n >= 1 && n <= 31))
            s.cycle = '';
        else {
            // 이번 달 그날이 아직 안 왔으면 지난달 그날로 잡는다
            const d = dateOf(s.now);
            let ym = d.slice(0, 7), at = ym + '-' + String(n).padStart(2, '0');
            if (at > d) {
                const dt = new Date(ym + '-01T00:00Z');
                dt.setUTCMonth(dt.getUTCMonth() - 1);
                ym = dt.toISOString().slice(0, 7);
                at = ym + '-' + String(n).padStart(2, '0');
            }
            while (dateOf(toMin(at)) !== at)
                at = at.slice(0, 8) + String(Number(at.slice(8)) - 1).padStart(2, '0');
            s.cycle = at;
        }
        commit();
        return;
    }
    if (k === 'pass') {
        pass = v;
        return;
    }
    if (k === 'cash' && s.start && note === 'wallet') {
        remember(k);
        logCash(s, Math.round(Number(v) || 0) - s.cash, '직접 고침');
        commit();
        return;
    }
    if (k.startsWith('preset'))
        c.presets[Number(k.slice(6))].on = v;
    else if (k.startsWith('label'))
        c.labels[Number(k.slice(5))] = cut(v, 6) || ['체력', '기분'][Number(k.slice(5))];
    else if (k.startsWith('extra'))
        c.extra[Number(k.slice(5))].color = v;
    else if (k.startsWith('color'))
        c.colors[Number(k.slice(5))] = v;
    else if (k === 'c.rate')
        c.rate = Math.max(0, v);
    else if (k === 'c.unit')
        c.unit = cut(v, 8) || '원';
    else if (k.startsWith('c.'))
        c[k.slice(2)] = k === 'c.size' ? clamp(v, 12, 26) : v;
    else if (Object.hasOwn(defaults, k)) {
        if(k==='attempt'&&!v)dice=lastRoll62=0;
        c[k] = typeof defaults[k] === 'number' ? parseInt(v) || 0 : v;
    } else {
        remember(k);
        if (k.startsWith('rule'))
            s.rules[Number(k.slice(4))] = v;
        else if (k.startsWith('x.'))
            current().ex[k.slice(2)] = clamp(v, 0, 100);
        else if (k === 'me.wear')
            s.me.wear = cut(v, 300);
        else if (k.startsWith('p.')) {
            const n = k.slice(2);
            if (n === 'mood')
                v = clamp(v, 0, 100) - moodOf(current(), s.now) + current().mood;
            current()[n] = typeof v === 'number' ? clamp(v, fields.includes(n) ? -100 : n === 'mood' ? -100 : 0, n === 'mood' ? 200 : 100) : cut(v);
            if (fields.includes(n)) {
                current().delta[n] = 0;
                if(!(current().reported||[]).includes(n))(current().reported??=[]).push(n);
            }
            if (n === 'prefix' || n === 'folder')
                setTimeout(gallery, 50);
        } else if ([
                'recipient',
                'route'
            ].includes(k))
            s[k] = v;
        else if (Object.hasOwn(s, k))
            s[k] = [
                'interval',
                'days'
            ].includes(k) ? clamp(v, 1, 365) : k === 'cash' ? Math.round(Number(v) || 0) : v;
        // 시작 화면에서 정한 돈은 다음 대화의 기본값이 된다
        if (k === 'cash' && tab === '시작') {
            c.startCash = s.cash;
            config();
        }
        persist();
    }
    if (check || opt || t.type === 'color') {
        config();
        render();
        decorate();
    } else if (k.startsWith('c.') || k.startsWith('label')) {
        config();
        if (k === 'c.size')
            document.body.style.setProperty('--sp-size', c.size + 'px');
        if ([
                'c.unit',
                'c.rate'
            ].includes(k) || k.startsWith('label'))
            render();
    } else if (k === 'cash')
        render();
}
// ── 대화 꾸미기 : 바뀐 메시지만 다시 그린다 ──
const drawn = new WeakMap();

function undraw(box) {
    const d = drawn.get(box);
    if (!d)
        return;
    drawn.delete(box);
    d.standalone?.remove();
    d.rewrite?.remove();
    d.hidden?.classList.remove('sp-hidden');
    for (const x of box.querySelectorAll('.sp-story,.mx-translate,.mx-output,.sp-callbar'))
        x.remove();
    box.querySelector('.mes_text')?.classList.remove('sp-original');
}

// 문자로 주고받은 답 : 실제 메신저처럼 한 줄에 한 말풍선, 이어진 말풍선은 묶고 마지막에 시간 · 읽음
function smsLines(text, who) {
    const name = String(who || '').trim().toLowerCase();
    return String(text || '').split(/\n+/).map(x => {
        let v = x.trim().replace(/^[-*•]\s*/, '');
        const tag = v.match(/^([^:：]{1,24})\s*[:：]\s*(.+)$/);
        if (tag && (tag[1].trim().toLowerCase() === name || isUser(tag[1], [ctx().name1])))
            v = tag[2];
        return v.replace(/^["“”'‘’「『]+|["“”'‘’」』]+$/g, '').trim();
    }).filter(Boolean).slice(0, 40);
}

function drawSms(box, m, el, d, translated, useTr = !!translated && c.trFirst) {
    const id = Number(box.getAttribute('mesid')), prevBox = userRow60(box), prevMsg = ctx().chat?.[id - 1];
    const r = useTr ? parse(translated) : parse(m.mes), cai = r.parts;
    const userBox = prevMsg?.is_user && prevBox?.matches('.mes[is_user="true"]');
    const mine = cai ? r.parts[1] : userBox ? parse(prevMsg.mes).body : '';
    const panel = element('');
    panel.removeAttribute('id');
    panel.className = 'sp-story sp-sms sp-ui';
    const add = (tag, cls, text) => {
        const n = document.createElement(tag);
        n.className = cls;
        n.textContent = text;
        panel.append(n);
    };
    const group = (lines, me) => lines.forEach((x, i) => add('div', 'sp-bub' + (me ? ' me' : '') + (i ? ' joined' : '') + (i < lines.length - 1 ? ' more' : ''), x));
    const meLines = smsLines(mine, ctx().name1), them = smsLines(cai ? r.parts[2] : r.body, m.name);
    if (meLines.length) {
        group(meLines, true);
        add('small', 'sp-meta me', '읽음');
    }
    if (them.length) {
        add('small', 'sp-who', m.name || '');
        group(them, false);
        if (Number.isFinite(m.extra?.mx_at))
            add('small', 'sp-meta', fmt(m.extra.mx_at));
    }
    if (!panel.childElementCount)
        return false;
    if (translated) {
        const a = document.createElement('button');
        a.textContent = useTr ? '원문' : '번역';
        a.onclick = () => {
            panel.remove();
            drawSms(box, m, el, d, translated, !useTr);
        };
        panel.append(a);
    }
    if (meLines.length && userBox) {
        prevBox.classList.add('sp-hidden');
        d.hidden = prevBox;
    }
    el.classList.add('sp-original');
    el.after(panel);
    d.panel = panel;
    return true;
}

function drawMessage(box, m, seen) {
    const el = box.querySelector('.mes_text'), {data, parts, body} = parse(m.mes), translated = cut(data.ko || shownTr(m), 20000), split = parts, d = drawn.get(box);
    if (m.extra?.mx_line === 'sms' && drawSms(box, m, el, d, translated)) {
        if (c.manualTr && !translated)
            addTranslateButton(box, m);
        return;
    }
    // 통화 중에 받은 답은 위에 통화 표시를 단다
    if (m.extra?.mx_line === 'call') {
        const bar = document.createElement('small');
        bar.className = 'sp-callbar sp-ui';
        bar.textContent = '통화 · ' + (m.name || '') + (Number.isFinite(m.extra.mx_at) ? ' · ' + fmt(m.extra.mx_at) : '');
        el.before(bar);
    }
    if (split || translated || c.hide && seen) {
        // 입력 접기만 할 때는 원래 답(실리태번이 꾸민 글)을 그대로 두고 버튼만 붙인다
        const own = !!(split || translated);
        const panel = element('');
        panel.removeAttribute('id');
        panel.className = 'sp-story sp-ui';
        const prevBox = userRow60(box), hide = prevBox?.matches('.mes[is_user="true"]') && (c.hide || split);
        const original=hide && prevBox.querySelector('.mes_text');
        const draw = useTr => {
            d.standalone?.remove();
            d.rewrite?.remove();
            d.rewrite=null;
            if(hide)prevBox.classList.add('sp-hidden');
            panel.replaceChildren();
            const r = useTr ? parse(translated) : {
                parts,
                body
            };
            // Some translations omit the user's section. Keep its original wording visible.
            if(!r.parts && parts && useTr)r.parts=['',parts[1],r.body];
            const list = r.parts ? [
                [
                    ctx().name1,
                    r.parts[1]
                ],
                [
                    m.name,
                    r.parts[2]
                ]
            ] : [[
                    '',
                    r.body
                ]];
            list.forEach(([who, text], i) => {
                const part = document.createElement('div'), mine = !!who && i === 0;
                // 답 쪽 이름은 메시지 머리에 이미 있으니 내 몫에만 이름을 단다
                if (who) {
                    if (mine) {
                        const n = document.createElement('b');
                        n.textContent = who;
                        part.append(n);
                    }
                    part.className = mine ? 'sp-mine' : 'sp-theirs';
                }
                // 실리태번이 원래 글에 하는 꾸밈(*행동*, 따옴표 색 등)을 그대로 쓴다. 못 쓰면 글자 그대로
                const p = document.createElement('div');
                p.className = 'sp-text';
                try {
                    const html = ctx().messageFormatting?.(String(text ?? ''), who || m.name, false, mine, Number(box.getAttribute('mesid')));
                    if (typeof html !== 'string')
                        throw Error();
                    p.innerHTML = html;
                    p.classList.add('sp-fmt');
                } catch {
                    p.textContent = text;
                }
                // Keep the native message and its edit controls intact.
                if(mine && original && text?.trim()){
                    const rewrite=document.createElement('div');
                    rewrite.className='mx-rewrite';
                    rewrite.append(p);
                    if(translated)rewrite.ondblclick=()=>draw(!useTr);
                    original.after(rewrite);
                    d.rewrite=rewrite;
                    prevBox.classList.remove('sp-hidden','mx-pending');
                    return;
                }
                part.append(p);
                if(mine){
                    part.classList.add('standalone60');
                    (box.querySelector('.mes_block') || box).prepend(part);
                    d.standalone=part;
                }else panel.append(part);
            });
            if (translated) {
                panel.ondblclick = () => draw(!useTr);
                const a = document.createElement('button');
                a.textContent = useTr ? '원문' : '번역';
                a.onclick = () => draw(!useTr);
                panel.append(a);
                // 따로 번역해 저장한 글은 다시 번역할 수 있다 (예전 번역이 깨졌을 때)
                if (storedTr(m)) {
                    const again = document.createElement('button');
                    again.textContent = '다시 번역';
                    again.onclick = async () => {
                        if (busy || turn && !turn.done || again.disabled)
                            return;
                        if (c.warnTr && paid() && !confirm('이 답변만 ' + c.outLang + ' 번역 1회 다시 요청할까요?'))
                            return;
                        again.disabled = true;
                        again.textContent = '번역하는 중…';
                        const keep = m.extra.mx_tr;
                        delete m.extra.mx_tr;
                        await translateReply(Number(box.getAttribute('mesid')), true);
                        if (!m.extra?.mx_tr)
                            m.extra = {
                                ...m.extra,
                                mx_tr: keep
                            };
                        decorate();
                    };
                    panel.append(again);
                }
            }
            if (hide) {
                const a = document.createElement('button');
                a.textContent=d.rewrite?'내 원래 입력 보기':'내 입력 보기 · 접기';
                a.onclick=()=>{
                    if(!d.rewrite)return prevBox.classList.toggle('sp-hidden');
                    d.rewrite.hidden=!d.rewrite.hidden;
                    a.textContent=d.rewrite.hidden?'다듬은 내 대사 보기':'내 원래 입력 보기';
                };
                panel.append(a);
            }
        };
        if (hide) {
            prevBox.classList.add('sp-hidden');
            d.hidden = prevBox;
        }
        if (own) {
            draw(!!translated && c.trFirst);
            el.classList.add('sp-original');
        } else if (hide) {
            const a = document.createElement('button');
            a.textContent = '내 입력 보기 · 접기';
            a.onclick = () => prevBox.classList.toggle('sp-hidden');
            panel.append(a);
        }
        if (panel.childElementCount) {
            el.after(panel);
            d.panel = panel;
        }
    }
    if (c.manualTr && !translated)
        addTranslateButton(box, m);
}

function userRow60(box) {
    const id = Number(box.getAttribute('mesid')) - 1;
    if (!Number.isInteger(id) || id < 0 || !ctx().chat?.[id]?.is_user) return null;
    return box.closest('#chat')?.querySelector('.mes[mesid="'+id+'"][is_user="true"]') || null;
}
function decorateNow() {
    const on = active() && s.start, chat = ctx().chat, seen = new Set(on ? s.seen.map(x => x.split('/')[0]) : []), look = on ? [
            c.cai,
            c.hide,
            c.trFirst,
            c.manualTr,
            ctx().name1
        ].join('|') : '';
    for (const box of document.querySelectorAll('#chat .mes[mesid]')) {
        const id = box.getAttribute('mesid'), m = on && chat?.[Number(id)];
        if (!m || m.is_user || m.is_system || !box.querySelector('.mes_text')) {
            undraw(box);
            continue;
        }
        const d = drawn.get(box), key = id + "|" + look + '|' + (c.hide && seen.has(id)) + '|' + shownTr(m) + '|' + (m.extra?.mx_line || '');
        if (d && d.mes === m.mes && d.key === key && (!d.panel || d.panel.isConnected) && d.userRow === userRow60(box)
            && (!d.rewrite || d.rewrite.isConnected && d.rewrite.previousElementSibling === d.userRow?.querySelector('.mes_text'))
            && (!d.standalone || d.standalone.isConnected && !d.userRow?.querySelector('.mes_text'))
            && (!d.hidden || d.hidden === d.userRow))
            continue;
        undraw(box);
        drawn.set(box, { userRow: userRow60(box),
            mes: m.mes,
            key
        });
        drawMessage(box, m, seen.has(id));
    }
    for(const el of document.querySelectorAll('#chat .standalone60'))if(drawn.get(el.closest('.mes'))?.standalone!==el)el.remove();
    for(const node of document.querySelectorAll('#chat .mes.mx-pending')){
        if(!turn || turn.done || +node.getAttribute('mesid')!==chat?.length-1 || node.querySelector('.mx-rewrite'))node.classList.remove('mx-pending');
    }
    const rewrites=new Set([...document.querySelectorAll('#chat .mes[mesid]')].map(x=>drawn.get(x)?.rewrite).filter(Boolean));
    for(const node of document.querySelectorAll('#chat .mx-rewrite'))if(!rewrites.has(node))node.remove();
    // 답이 지워져 짝을 잃은 '접힌 입력'은 다시 보이게 한다
    const kept = new Set([...document.querySelectorAll('#chat .mes[mesid]')].map(x => drawn.get(x)?.hidden).filter(Boolean));
    for (const x of document.querySelectorAll('#chat .mes.sp-hidden'))
        if (!kept.has(x))
            x.classList.remove('sp-hidden');
}
let decorateTimer;

function decorate(wait = 0) {
    clearTimeout(decorateTimer);
    decorateTimer = setTimeout(decorateNow, wait);
}

// ── 시작 ──
// 함께 주는 '미트볼 X 세트' 프리셋을 실리태번에 저장된 것과 맞춘다. 판이 바뀌었을 때 한 번만, 그 프리셋만 덮어쓴다.
// 다른 프리셋은 건드리지 않고, 고른 프리셋도 바꾸지 않는다. 지금 그 프리셋을 쓰고 있으면 다시 불러와 바로 반영한다.
const PRESET_NAME = '미트볼 X 세트', PRESET_REV = '0.8.4';
async function syncPreset() {
    try {
        if (c.presetRev === PRESET_REV) return;
        const pm = ctx().getPresetManager?.('openai');
        if (!pm?.savePreset) return;
        const r = await fetch(fileURL('presets/' + PRESET_NAME + '.json'), { cache: 'no-store' });
        if (!r.ok) return;
        const data = await r.json();
        if (!Array.isArray(data?.prompts)) return;
        await pm.savePreset(PRESET_NAME, data);
        if (pm.getSelectedPresetName?.() === PRESET_NAME) {
            const value = pm.findPreset?.(PRESET_NAME);
            if (value != null) pm.selectPreset?.(value);
        }
        c.presetRev = PRESET_REV;
        config();
        tell('미트볼 X 세트 프리셋을 새 버전으로 맞춰 뒀어요');
    } catch {}
}
function setup() {
    if (started)
        return;
    started = true;
    document.body.append(root, handle, pop);
    setTimeout(checkTwins, 2500);
    setTimeout(syncPreset, 4000);
    ($('extensions_settings2') || $('extensions_settings'))?.append(gear);
    for (const node of [
            root,
            handle,
            buttons,
            bar,
            gear,
            translator,
            pop
        ]) {
        node.addEventListener('click', act);
        node.addEventListener('change', change);
    }
    pop.oninput = e => {
        if (e.target.dataset.note != null) {
            s.notes[Number(e.target.dataset.note)] = e.target.value;
            persist();
        }
    };
    const {
        eventSource: bus,
        eventTypes: E
    } = ctx();
    const on = (name, fn) => {
        if (E[name])
            bus.on(E[name], fn);
    };
    on('CHAT_CHANGED', load);
    on('GENERATION_AFTER_COMMANDS', (type, opts, dry) => {
        if (!active() || !s.start || dry || [
                'quiet',
                'impersonate'
            ].includes(type) || opts?.quiet_prompt) {
            clear();
            return;
        }
        turn = {
            id: activeChat,
            ooc,
            done: false
        };
        // 같은 자리의 답을 다시 뽑을 때(스와이프 · 재생성 · 지운 답 다시 쓰기)는 그 답 전 상태를 AI에 보낸다
        const chat = ctx().chat || [], last = chat.length - 1;
        const at = [
            'swipe',
            'regenerate'
        ].includes(type) && last >= 0 && !chat[last].is_user ? last : chat.length;
        const redo = type !== 'continue' && at === s.lastId && s.before && s.trail[0] === '답 ' + at;
        const lastMsg = chat.slice(0, at).reverse().find(m => !m.is_system);
        typedNow = type !== 'continue' && (!!lastMsg?.is_user || !['swipe', 'regenerate'].includes(type) && !!String(document.querySelector('#send_textarea')?.value || '').trim());
        if(!ooc && c.attempt && typedNow && !dice && !['swipe','regenerate','continue'].includes(type))roll();
        let text;
        if (redo) {
            const real = s;
            s = structuredClone(s.before);
            try {
                text = hint();
            } finally {
                s = real;
            }
        } else
            text = hint();
        ctx().setExtensionPrompt(key, text, 1, 1, false, 0);
        // 답을 만드는 동안 : 지난 답의 선택지는 숨기고, '내 말 다듬기'면 방금 보낸 내 입력도 바로 접어 둔다
        document.body.classList.add('mx-gen');
        if (c.cai && typedNow && !ooc && chat[last]?.is_user && !['swipe','regenerate'].includes(type))
            document.querySelector('#chat .mes[is_user="true"][mesid="'+last+'"]')?.classList.add('mx-pending');
    });
    on('USER_MESSAGE_RENDERED', id => {
        if (active() && s.start && c.cai && !ooc && turn && !turn.done && Number(id)===ctx().chat.length-1 && ctx().chat[Number(id)]?.is_user)
            document.querySelector('#chat .mes[mesid="' + Number(id) + '"]')?.classList.add('mx-pending');
    });
    // 답을 읽어 수치에 반영한다. 생성 흐름을 놓쳤어도(다른 확장의 조용한 생성 등) 답에 상태 블록이 있으면 읽는다.
    const take = (id, type) => {
        id = Number(id);
        if (!active() || !s.start || type === 'first_message' || !Number.isInteger(id))
            return;
        if (turn && turn.id !== idOf())
            return;
        const replay=type==='rollback';
        const ours = !replay && turn && !turn.done;
        if (ours && turn.ooc)
            return;
        const m = ctx().chat?.[id];
        if (!m || m.is_user || m.is_system)
            return;
        if (!replay && !ours && !parse(m.mes).found)
            return;
        if (ours)
            turn.done = true;
        if(dice)lastRoll62=dice;
        dice = 0;
        const token = tokenOf(id, m);
        // 'view' : 이미 받은 다른 스와이프로 넘겼을 때, 보이는 답에 맞춰 수치를 다시 맞춘다
        const view = type === 'view';
        if (!replay && s.seen.includes(token) && !view)
            return;
        // 같은 답을 다시 뽑으면(스와이프 · 재생성) 그 답 전 상태로 돌린 뒤 새 답을 적용한다.
        // 전 상태는 대화에 함께 저장해서 새로고침한 뒤에도 두 번 적용되지 않는다. 그 사이 직접 고친 게 있으면 건드리지 않는다.
        // 이어 쓰기는 앞부분이 이미 적용됐으니 새로 붙은 상태 블록만 더한다
        // 이어 쓰기는 직접 고친 게 있어도 앞부분을 다시 적용하지 않는다 (새로 붙은 블록만)
        const same = s.lastId === id && s.before && s.trail[0] === '답 ' + id, blocks = petalBlocks(m.mes), cont = s.lastId === id && type === 'continue';
        if (view && !same)
            return;
        if (cont && blocks.length < 2) {
            s.seen = [
                ...s.seen.slice(-49),
                token
            ];
            commit();
            return;
        }
        if (same && !cont)
            s = structuredClone(s.before);
        const oldRow=history59.at(-1);
        const base=oldRow?.id===id && (cont||same)?oldRow.base:checkpoint(s);
        record(history59,id,m,base,cont?oldRow?.input:s.pulse);
        remember(cont && !same ? '이어 쓰기 ' + id : '답 ' + id);
        if (!cont)
            s.before = structuredClone({
                ...s,
                before: undefined
            });
        const reply = parse(m.mes), changes = cont ? parse('<!--PETAL ' + blocks.at(-1)[1] + '-->').data : reply.data;
        // AI가 흐른 시간을 빠뜨리면 글 길이로 몇 분 흐른 걸로 본다 (시간이 멈춰 있지 않게)
        if (c.auto && !c.step && reply.found && !cont && (changes.minutes == null || changes.minutes === '') && !Array.isArray(changes.jump))
            changes.minutes = clamp(Math.round(reply.body.length / 150), 1, 20);
        if (reply.found)
            s.got = token;
        if(changes.people?.name) changes.people=[changes.people];
        if (Array.isArray(changes.people))
            for (const x of changes.people) {
                if (!x || typeof x !== 'object')
                    continue;
                if (isUser(x.name, [
                        persona(),
                        s.me.prefix
                    ]))
                    x.name = '나';
            }
        const last = ctx().chat.slice(0, Number(id)).findLast(x => x.is_user)?.mes || '';
        const leaks = findLeaks(s, reply.body + '\n' + cut(changes.ko, 20000), last);
        for (const x of s.secrets)
            x.back = false;
        for (const h of leaks) {
            const x = s.secrets.find(x => x.id === h.id);
            x.back = true;
            x.leaks = [
                ...x.leaks.slice(-2),
                {
                    word: h.word,
                    at: Number(id)
                }
            ];
        }
        for (const n of [changes.revealed].flat()) {
            const x = s.secrets.find(x => x.id === Number(n) && x.kind === '비밀' && !x.open);
            if (x) {
                x.back = false;
                x.leaks = [
                    ...x.leaks.filter(y => y.at !== Number(id)).slice(-2),
                    {
                        word: '',
                        told: true,
                        at: Number(id)
                    }
                ];
            }
        }
        // 사용자가 글 맨 앞에 '(다음 날 아침)'처럼 적었는데 AI가 시간을 안 넘겼으면 여기서 넘긴다
        const userAt = ctx().chat.slice(0, Number(id)).findLastIndex(x => x.is_user);
        const queued = !replay && !view && !cont && s.skipNext ? markedSkip('(' + s.skipNext + ')', s.now) : null;
        if (!replay && !view && !cont)
            s.skipNext = '';
        if (c.auto && !c.step && !Array.isArray(changes.jump) && userAt >= 0 && s.skipAt !== userAt) {
            const to = markedSkip(last, s.now) || queued;
            if (to) {
                moveTime(s, to, Number(id));
                s.skipAt = userAt;
                changes.minutes = Math.min(Number(changes.minutes) || 0, 180);
            }
        }
        tray.pick=[];
        if(replay && blocks.length>1){
            for(const block of blocks){
                const part=parse(block[0]).data;
                for(const x of [part.people||[]].flat()){
                    if(x && typeof x==='object' && isUser(x.name,[persona(),s.me.prefix]))x.name='나';
                }
                apply(s,c,part,id,last);
            }
        }else apply(s, c, changes, Number(id),last);
        seedAll();
        const touched = !replay && !view && !cont ? touchTurn(s, c) : null;
        if (!replay && !view && !cont)
            delete s.phoneEvent;
        if (!replay && !view && !cont && c.independentPhone !== false)
            deliverSms(changes.sms, Number(id));
        if (c.auto && reply.bad && !view)
            issue(s, '상태 정보가 깨져서 이번 답의 변화를 못 읽었어요', Number(id));
        else if (c.auto && !reply.found)
            issue(s, '답에 상태 정보가 없어서 시간과 수치를 그대로 뒀어요', Number(id));
        if (c.cai && !reply.parts && !view && ctx().chat[Number(id) - 1]?.is_user)
            issue(s, '사칭 살짝인데 답 앞에 내 몫 문장이 없어서 입력을 그대로 뒀어요', Number(id));
        let found = null;
        if (c.auto && c.secretAuto && Array.isArray(changes.secret)) {
            const v = [...changes.secret];
            if (isUser(v[0], [persona()]))
                v[0] = '나';
            found = addFoundSecret(s, v);
        }
        if (!replay && prev && dateOf(prev.now) !== dateOf(s.now))
            remindNow();
        if (view||replay)
            found = null;
        if (!replay && !view && leaks.length)
            tell('비밀이 샌 것 같아요. 비밀 탭에서 확인해 주세요.');
        else if (found)
            tell((found.kind === '둘만' ? '둘만 아는 일을 적어 뒀어요 · ' : '새 비밀을 찾아 넣었어요 · ') + found.owner);
        if (touched)
            tell('💌 ' + josa(touched.who, '이', '가') + ' 몰래 폰을 만졌어요 · ' + touchKinds[touched.k].icon + ' ' + touched.t);
        s.lastId = Number(id);
        s.turns = (s.turns || 0) + (cont ? 0 : 1);
        s.seen = [
            ...s.seen.slice(-49),
            token
        ];
        // 문자 · 전화 중에 받은 답은 표시해 둔다 (문자는 메신저처럼 그린다)
        if (!replay && !view && c.phone && s.line) {
            const mark = {
                mx_line: s.line,
                mx_at: s.now
            };
            m.extra = {
                ...m.extra,
                ...mark
            };
            const info = m.swipe_info?.[m.swipe_id ?? 0];
            if (info && typeof info === 'object')
                info.extra = {
                    ...info.extra,
                    ...mark
                };
        }
        day = dateOf(s.now);
        month = day.slice(0, 7);
        if(!replay)commit();
    };
    function reconcile59(){
        if(!active()||!s.start||!history59.length)return;
        const plan=deletionPlan(history59,ctx().chat);
        if(!plan)return;
        if(plan.start===0 && plan.base.lastId!=null && plan.base.lastId>=0){
            const prior=ctx().chat[plan.base.lastId];
            if(!prior || prior.is_user || prior.is_system || (plan.base.got && plan.base.got!==tokenOf(plan.base.lastId,prior))){
                history59=[];
                persist();
                tell('이전 버전의 복원 기록이 부족해요. 고양이 메뉴에서 남은 대화로 수치를 다시 계산하세요.');
                return;
            }
        }
        const old=s,rows=history59;
        try{
            history59=rows.slice(0,plan.start);
            s=tidyState(plan.base);
            if(history59.length)s.before=structuredClone(history59.at(-1).base);
            for(const {id,input} of plan.keep){
                if(input){
                    const p=s.persons[s.names.indexOf(input.target)];
                    s.pulse={...input,before:s.me.mood,from:p?.mine||0};
                }
                take(id,'rollback');
            }
            // Notes and user controls are not generated by replies.
            for(const k of ['notes','rules','quiet','talkLock','routines','line'])s[k]=old[k];
            if(old.pulse)s.pulse=old.pulse;
            prev=null;note='';resetPanels();
            person=Math.min(person,s.persons.length-1);
            day=dateOf(s.now);month=day.slice(0,7);
            commit();decorate();
        }catch(error){
            history59=rows;s=old;
            console.error('[MX] rollback',error);
            tell('삭제 전 상태를 유지했어요. 고양이 메뉴에서 수치를 다시 계산할 수 있어요.');
        }
    }
    on('MESSAGE_DELETED',reconcile59);
    // 놓친 마지막 답이 있으면(아직 안 읽은 새 답) 한 번 읽는다
    const catchUp = () => {
        if (!active() || !s.start)
            return;
        const chat = ctx().chat || [], id = chat.findLastIndex(x => !x.is_user && !x.is_system);
        if (turn || id < 0 || !parse(chat[id].mes).found)
            return;
        if (id > (s.lastId ?? -1))
            return take(id, 'normal');
        // 예전 판이 표식이 달라 못 읽은 마지막 답은 그 답 전 상태로 돌려서 한 번 다시 읽는다
        const token = tokenOf(id, chat[id]);
        if (id === s.lastId && s.got !== token && s.before && s.trail[0] === '답 ' + id) {
            s.seen = s.seen.filter(x => x !== token);
            take(id, 'normal');
        }
    };
    on('MESSAGE_RECEIVED', (id, type) => {
        take(id, type);
        if (type !== 'impersonate')
            translateReply(Number(id));
    });
    on('CHAT_CHANGED', () => setTimeout(()=>{
        if(!active()||!s.start||turn)return;
        if(history59.at(-1)?.id>=ctx().chat.length)reconcile59();
        catchUp();
    },300));
    for (const event of [
            'GENERATION_ENDED',
            'GENERATION_STOPPED'
        ])
        on(event, () => {
            // 스트리밍일 때 실리태번은 '생성 끝'을 '답 받음'보다 먼저 알린다. 그래서 바로 지우지 않고 잠깐 뒤에 정리한다.
            const t = turn;
            clear();
            decorate(60);
            setTimeout(() => {
                document.body.classList.remove('mx-gen');
                document.querySelectorAll('#chat .mx-pending').forEach(x => x.classList.remove('mx-pending'));
                if (turn !== t)
                    return;
                turn = null;
                if (!t?.ooc)
                    catchUp();
            }, 1500);
        });
    on('MESSAGE_SWIPED', id => setTimeout(() => {
        if (!turn && Number(id) === s.lastId)
            take(id, 'view');
    }, 200));
    for (const event of [
            'CHARACTER_MESSAGE_RENDERED',
            'MESSAGE_SWIPED',
            'MESSAGE_UPDATED',
            'MESSAGE_EDITED',
            'MESSAGE_DELETED',
            'MORE_MESSAGES_LOADED'
        ])
        on(event, () => decorate(60));
    // 지난 답에 붙은 상태 블록(번역 포함)을 AI에 보내기 직전에 빼서 토큰을 아낀다. 저장된 대화는 그대로다.
    const live = () => c?.enabled && !legacy();
    on('CHAT_COMPLETION_PROMPT_READY', data => {
        if (!live() || !Array.isArray(data?.chat))
            return;
        for (const x of data.chat) {
            if (typeof x?.content === 'string')
                x.content = stripPetal(x.content);
            else if (Array.isArray(x?.content))
                for (const part of x.content)
                    if (typeof part?.text === 'string')
                        part.text = stripPetal(part.text);
        }
    });
    on('GENERATE_AFTER_COMBINE_PROMPTS', data => {
        if (live() && typeof data?.prompt === 'string')
            data.prompt = stripPetal(data.prompt);
    });
    on('APP_READY', load);
    load();
    initPanels();
    selectFeedback();
    window.addEventListener('resize', notePopup);
    if ($('send_form'))
        new ResizeObserver(notePopup).observe($('send_form'));
    new ResizeObserver(notePopup).observe(bar);
    // 선택지 줄 : 스크롤바 없이, 마우스 휠을 굴리면 옆으로 넘어간다
    document.addEventListener('wheel', e => {
        const menu = document.body.classList.contains('sp-layout') && matchMedia('(min-width:1080px)').matches
            && !e.target.closest?.('.drawer-content') && e.target.closest?.('#top-settings-holder');
        const row = menu || e.target.closest?.('#sp-bar .sp-choices');
        if (!row || e.ctrlKey || row.scrollWidth <= row.clientWidth + 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY))
            return;
        e.preventDefault();
        row.scrollLeft += e.deltaY * (e.deltaMode===1?16:e.deltaMode===2?row.clientWidth:1);
    }, { passive: false });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && (editor || plus) && active()) {
            editor = plus = false;
            controls();
        }
    });
}
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', setup, { once: true });
else
    setup();

function mxStart() {
    const tidy = () => {
        for (const el of document.querySelectorAll('#chat>.welcomePanel .chatName:not([data-mx-name])')) {
            el.dataset.mxName = '1';
            const parts = el.querySelectorAll('span');
            if (/\d{4}-\d\d-\d\d@\d+h\d+m\d+s\d+ms$/.test(parts[1]?.textContent.trim() || ''))
                parts.forEach(n => n.classList.add('mx-stamp'));
        }
    };
    const chat = document.getElementById('chat');
    if (chat) {
        new MutationObserver(records => {
            if (records.some(r => [...r.addedNodes].some(n => n.matches?.('.welcomePanel'))))
                tidy();
            if (records.some(r => r.type === 'attributes' || [...r.addedNodes,...r.removedNodes].some(n =>
                n.matches?.('.mes,.mes_text') || (r.type==='childList' && [...r.removedNodes].includes(n) && n.matches?.('.mx-rewrite,.sp-story,.standalone60')) || n.querySelector?.('.mes,.mes_text')))) decorate(50);
        }).observe(chat, { childList: true, subtree:true, attributes:true, attributeFilter:['mesid','is_user'] });
        tidy();
    }
}
mxStart();
// 탭이 안 보일 때는 반복 애니메이션(흐르는 띠, 입력 중 점 등)을 멈춘다
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('mx-idle',document.hidden));
