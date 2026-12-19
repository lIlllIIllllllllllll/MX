import {
    DAY,
    dateOf,
    toMin,
    clockOf,
    parseWhen,
    partOf,
    parseClock,
    isSomeday,
    skipTo,
    holiday,
    repeatsOn
} from './time.js?v=0500';
export {
    dateOf,
    toMin
};
export const key = 'scene_petal_v1';
export const defaults = {
    rev: 0,
    startCash: 50000,
    extra: [],
    menu: '보통',
    face: '보통',
    font: '기본',
    secretAuto: true,
    holidays: true,
    remind: true,
    maxSide: 1280,
    quality: 82,
    engine: '무료 번역',
    freeTr: '구글',
    trWhen: '답 끝난 뒤',
    trProfile: '',
    inLang: 'English',
    outLang: '한국어',
    replaceMode: '미리보기',
    warnTr: true,
    manualTr: false,
    trFirst: true,
    gloss: '',
    independentPhone: true,
    phone: false,
    contact: '가끔',
    smsLang: '기존',
    difficulty: '보통',
    speed: '보통',
    encounters: false,
    news: false,
    touch: false,
    touchRate: '가끔',
    phoneScene: true,
    presetRev: '',
    sideProfile: '',
    freq: '매번',
    target: 0,
    literary: false,
    enabled: true,
    theme: '딸기우유',
    layout: true,
    cai: true,
    choices: 3,
    auto: true,
    art: true,
    multi: false,
    relations: true,
    moods: true,
    stats: true,
    money: true,
    plan: true,
    music: true,
    quick: true,
    thought: true,
    assistant: true,
    lang: '기존',
    style: '기존',
    pace: '기존',
    imp: '없음',
    genre: '기존',
    length: '기존',
    voice: '기존',
    amount: '기존',
    cast: '기존',
    size: 16,
    presets: [],
    step: 0,
    level: 11,
    attempt: true,
    hide: false,
    unit: '원',
    rate: 1,
    labels: [
        '체력',
        '기분'
    ],
    colors: [
        '#de7189',
        '#73a6d0'
    ],
    translate: false
};
export const stats = () => ({
    hp: 80,
    mood: 70,
    wear: '',
    body: '',
    ex: {},
    feel: 'neutral',
    thought: '',

    like: 0,
    trust: 0,
    mine: 0,
    faith: 0,
    why: {},
    delta: {},
    stage: '',
    since: ''
});
export const today = () => {
    const d = new Date();
    return Math.floor((+d - d.getTimezoneOffset() * 60000) / 60000);
};
export const initial = () => ({
    now: today(),
    place: '',
    weather: '',
    cash: 50000,
    ledger: [],
    bag: [],
    names: [],
    persons: [],
    me: stats(),
    events: [],
    promises: [],
    song: '',
    secrets: [],
    rules: [
        true,
        false,
        true,
        false,
        false,
        false,
        false,
        false
    ],
    quiet: false,
    talkLock: false,
    skipNext: '',
    mode: 0,
    picks: [
        [],
        [],
        []
    ],
    notes: [
        '',
        ''
    ],
    options: [],
    trail: [],
    times: [],
    issues: [],
    routines: [],
    cycle: '',
    interval: 28,
    days: 5,
    seen: [],
    start: false
});
export const ruleNames = [
    '모브 배경 등장',
    '돌발 사건',
    '외부 연락',
    '세계 자율 진행',
    'NPC 개입',
    '강제 종료',
    '인물 떠나기',
    '장면 마무리'
];
const ruleEn = [
    'background extras',
    'sudden incidents',
    'outside calls or messages',
    'the world moving on by itself',
    'NPCs stepping in',
    'forced endings',
    'characters walking away',
    'wrapping up the scene'
];
// 화면에 보이는 한국어 값 → AI에 보내는 영어
export const langEn = {
    한국어: 'Korean',
    English: 'English',
    日本語: 'Japanese',
    简体中文: 'Simplified Chinese',
    繁體中文: 'Traditional Chinese',
    Español: 'Spanish',
    Français: 'French',
    Deutsch: 'German'
};
const styleEn = {
    style: ['Prose', { 담백: 'plain, restrained and exact, with feeling left under the surface', 속마음: 'close to the viewpoint character\'s private thoughts, in their own idiom, in short bursts between beats' }],
    pace: ['Pace', { 느긋: 'slow and lingering', 보통: 'moderate', 빠름: 'brisk' }],
    genre: ['Genre', { 로맨스: 'romance', 일상: 'slice of life', 코미디: 'comedy', 판타지: 'fantasy', 미스터리: 'mystery', 호러: 'horror' }],
    length: ['Length', { 맞춤: 'whatever the moment needs', 짧게: 'short', 보통: 'medium', 길게: 'long' }],
    voice: ['Description', { 풍부: 'rich but precise, sensory detail that changes the moment', 담백: 'sparse, one telling detail at most' }],
    amount: ['Dialogue', { 적게: 'little; let action and silence carry it', 많이: 'plenty; let talk carry the scene' }],
    cast: ['Cast', { '한 명': 'play only the main character', 세계: 'play every character and the world' }]
};
const holidayEn = {
    새해: 'New Year\'s Day',
    삼일절: 'March 1st Movement Day',
    어린이날: 'Children\'s Day',
    현충일: 'Memorial Day',
    광복절: 'Liberation Day',
    개천절: 'National Foundation Day',
    한글날: 'Hangul Day',
    성탄절: 'Christmas',
    설날: 'Lunar New Year',
    '부처님 오신 날': 'Buddha\'s Birthday',
    추석: 'Chuseok'
};
const partEn = { 오전: 'AM', 오후: 'PM' };
const weekEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const kindEn = { 위시: 'wish', 목표: 'goal', 비밀: 'secret', 둘만: 'shared memory' };
// 답 JSON에서 사용자 캐릭터를 가리키는 이름들
export const isUser = (n, also = []) => /^(나|user|me|you|the user|\{\{user\}\})$/i.test(String(n ?? '').trim()) || also.filter(Boolean).some(x => String(x).toLowerCase() === String(n ?? '').trim().toLowerCase());
const gaugeEn = (label, base, en) => label === base ? en : label;
export const fields = [
    'like',
    'trust',
    'mine',
    'faith'
];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));
export const cut = (s, n = 60) => typeof s === 'string' ? s.trim().slice(0, n) : '';
// 처음 만난 인물의 호감 · 신뢰를 관계 이름으로 한 번만 정한다 (AI 호출 없음). 순서가 중요하다: 좁은 것부터.
const SEEDS = [
    [/^적$|원수|적대|앙숙|철천지|enem|hostile|nemesis/i, -40, -40],
    [/라이벌|경쟁자|rival/i, -5, 10],
    [/전\s?(남친|여친|남자\s?친구|여자\s?친구|애인|연인|남편|아내)|헤어진|이혼|\bex\b|former (lover|partner)/i, 10, -10],
    [/부부|배우자|남편|아내|결혼|약혼|married|spouse|husband|wife|fianc/i, 75, 70],
    [/연인|애인|사귀|커플|남친|여친|남자\s?친구|여자\s?친구|lover|dating|boyfriend|girlfriend/i, 65, 55],
    [/짝사랑|썸|crush|flirt/i, 35, 20],
    [/소꿉|절친|베프|단짝|오랜\s?친구|오랜\s?벗|best friend|childhood/i, 55, 55],
    [/가족|부모|어머니|아버지|엄마|아빠|누나|언니|오빠|여동생|남동생|남매|자매|형제|사촌|family|sibling|brother|sister|parent|mother|father/i, 50, 50],
    [/동맹|동지|선원|크루|한\s?배|일행|파트너|ally|allies|alliance|crew|comrade|nakama|partner|companion/i, 40, 45],
    [/친구|친한|동창|friend|buddy|pal\b/i, 35, 35],
    [/주인|고용주|집사|비서|호위|경호|하인|servant|employer|butler|bodyguard|master/i, 10, 25],
    [/동료|직장|선배|후배|상사|부하|팀원|이웃|지인|아는\s?사이|룸메|하숙|반\s?친구|colleague|coworker|neighbo|acquaint|classmate|roommate/i, 15, 15],
    [/처음|낯선|초면|모르는|타인|손님|stranger|first meet/i, 0, 0]
];
export const seedOf = stage => {
    const t = String(stage ?? '');
    const hit = t && SEEDS.find(([re]) => re.test(t));
    return hit ? {like: hit[1], trust: hit[2], mine: hit[1], faith: hit[2]} : null;
};
// 아직 한 번도 움직이지 않은(모두 0) 인물만 관계 이름에 맞춰 시작값을 넣는다. 한 번 정하면 다시 안 바꾼다.
// 관계 이름이 비었거나 낯선 말이면 카드 · 로어북에서 찾은 글(text)로 대신 본다.
// 이미 조금(±10 이내) 움직인 값은 시작값 위에 그대로 더한다. 크게 움직였으면 손대지 않는다.
export function seedPerson(p, text = '') {
    if (!p || p.seeded) return false;
    const keys = ['like','trust','mine','faith'];
    if (keys.some(k => Math.abs(Number(p[k]) || 0) > 10)) { p.seeded = true; return false; }
    const v = seedOf(p.stage) || seedOf(text);
    if (!v) return false;
    for (const k of keys) p[k] = clamp(v[k] + (Number(p[k]) || 0), -100, 100);
    p.base = {...v};
    p.seeded = true;
    return true;
}
// 기분 = 바탕 기분 + 지금 남아 있는 감정들의 점수 (감정이 끝나면 바탕으로 돌아온다)
export const moodOf = p => clamp(Math.round(Number(p.mood)||0),0,100);
// 가방 한 줄 : '이름 · 설명 × 수량'
export function bagItem(x) {
    const m = String(x ?? '').match(/^(.*?)(?:\s*×\s*(\d+))?$/), [n, ...d] = m[1].split(/\s*·\s*/);
    return {
        n: n.trim(),
        d: d.join(' · ').trim(),
        q: Number(m[2]) || 1
    };
}
export const bagText = ({n, d, q}) => n + (d ? ' · ' + d : '') + ' × ' + q;
const loose = x => String(x ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
// AI가 이름을 조금 다르게 적어도(대소문자, 성 붙이기/빼기) 이미 있는 인물로 본다. 둘 이상 겹치면 그대로 둔다.
export function sameName(s, name) {
    const n = cut(name), low = n.toLowerCase();
    if (!n || s.names.includes(n))
        return n;
    const words = x => x.toLowerCase().split(/\s+/).filter(Boolean);
    const hangul = x => /^[가-힣]+$/.test(x);
    const hits = s.names.filter(x => {
        const a = x.toLowerCase();
        if (a === low)
            return true;
        if (words(x).length > 1 || words(n).length > 1)
            return words(x).includes(low) || words(n).includes(a);
        const [short, long] = a.length < low.length ? [a, low] : [low, a];
        return hangul(short) && hangul(long) && short.length >= 2 && long.length - short.length === 1 && long.endsWith(short);
    });
    return hits.length === 1 ? hits[0] : n;
}
export function addPerson(s, name) {
    const n = cut(name);
    if (!n || s.names.includes(n) || s.names.length >= 24)
        return;
    s.names.push(n);
    s.persons.push(stats());
}
export function rules(s) {
    if (s.quiet)
        return 'Keep only the people already present. No intrusions, extras, events, calls, departures, forced endings or scene closure.';
    const ids = s.picks[s.mode].map(i => s.names[i]).filter(Boolean), off = ruleEn.filter((_, i) => !s.rules[i]);
    return [
        s.mode === 1 ? 'Only these named characters may appear: ' + (ids.join(', ') || 'none') + '.' : s.mode === 2 && ids.length ? 'Keep these characters out of the scene: ' + ids.join(', ') + '.' : '',
        s.rules[0] ? 'Extras may appear only as incidental background.' : '',
        off.length ? 'Not allowed: ' + off.join(', ') + '.' : '',
        'Allowing something never requires it.'
    ].filter(Boolean).join(' ');
}
// 지금 상태를 영어 한 덩어리로. 사람 쪽 값(이름, 장소, 일정 제목)은 적힌 그대로 보낸다.
function stateLines(s, c, recent) {
    const now = dateOf(s.now), cycle = cycleDay(s, now), hol = c.holidays && holiday(now);
    const routines = c.plan ? (s.routines || []).filter(r => repeatsOn(r, now)).map(r => [partEn[r.part], r.title].filter(Boolean).join(' ')) : [];
    const when = d => {
        const n = Math.round((toMin(d) - toMin(now)) / DAY);
        return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? 'in ' + n + ' days' : -n + ' days ago';
    };
    const unit=s.unit||c.unit, rate=s.unit?(s.unitRate||0):c.rate;
    const money = c.money ? 'User money: ' + s.cash + ' ' + (unit === '원' ? 'KRW' : unit) + (unit !== '원' && rate > 0 ? ' (1 ' + unit + ' ≈ ' + rate + ' KRW)' : '') : '';
    const bag = c.money && s.bag.length ? 'Bag: ' + s.bag.join(', ') : '';
    const plans = c.plan ? s.events.filter(e => Math.abs(toMin(e.date) - toMin(now)) <= 3 * DAY).sort(bySchedule).slice(0, 6).map(e => e.title + ' (' + [when(e.date), e.time || partEn[e.part]].filter(Boolean).join(', ') + ')') : [];
    const route = (s.route || '').split(/→|->|,/).map(x => x.trim()).filter(Boolean);
    const out = [
        'Now: ' + now + ' ' + weekEn[new Date(s.now * 60000).getUTCDay()] + ' ' + clockOf(s.now) + (hol ? ' (' + (holidayEn[hol] || hol) + ')' : ''),
        routines.length ? 'Today\'s routine: ' + routines.join(', ') : '',
        cycle ? 'User is on period day ' + cycle : '',
        s.place ? 'Place: ' + s.place : '',
        s.weather ? 'Weather: ' + s.weather : '',
        route.length > 1 ? 'Known route: ' + route.join(' → ') : '',
        money,
        bag,
        plans.length ? 'Plans: ' + plans.join('; ') : '',
        c.plan && s.promises.length ? 'Promises without a date: ' + s.promises.slice(0, 8).map(v=>promiseLabel(s,v)).join('; ') : ''
    ];
    const hp = gaugeEn(c.labels[0], '체력', 'HP'), md = gaugeEn(c.labels[1], '기분', 'mood');
    for (const [i, p] of [
            s.me,
            ...s.persons
        ].entries()) {
        if (i > 0 && s.mode === 2 && s.picks[2].includes(i - 1))
            continue;
        if (i > 0 && s.mode === 1 && !s.picks[1].includes(i - 1))
            continue;
        // 자유 모드에서는 주인공과 최근 대화에 나온 인물, 방금 변화가 있던 인물만 보낸다 (안 나온 인물까지 매번 보내면 토큰만 쓴다)
        if (i > 1 && s.mode === 0 && recent != null && !String(recent).includes(s.names[i - 1]) && !Object.keys(p.delta || {}).length)
            continue;

        const bits = [
            p.wear ? 'wearing ' + p.wear : '',
            p.body ? 'body: ' + p.body : '',
            c.stats ? [hp + ' ' + p.hp, ...c.extra.map(x => x.n + ' ' + (p.ex?.[x.n] ?? 50))].join(', ') : '',
            c.moods ? md + ' ' + moodOf(p) : '',
            i && c.relations ? [p.stage && 'relationship: ' + p.stage, 'likes/trusts user ' + p.like + '/' + p.trust, 'user likes/trusts them ' + p.mine + '/' + p.faith].filter(Boolean).join(', ') : ''
        ].filter(Boolean);
        if (bits.length)
            out.push((i ? s.names[i - 1] : 'User') + ': ' + bits.join('; '));
    }
    return out.filter(Boolean).join('\n');
}
// 장면 지시와 계속 지시, 둘만 아는 일은 한 덩어리 규칙으로 보낸다
function noteLines(s, c) {
    const keep = [
        s.notes[1],
        ...c.presets.filter(x => x.on).map(x => x.t)
    ].map(x => String(x || '').trim()).filter(Boolean);
    return [
        s.notes[0]?.trim() ? 'For this scene: ' + s.notes[0].trim() : '',
        keep.length ? 'Standing notes: ' + [...new Set(keep)].join(' / ') : ''
    ].filter(Boolean);
}
export function prompt(s, c, ooc, pass, dice, recent) {
    const base = stateLines(s, c, recent), notes = noteLines(s, c);
    if (ooc)
        return [
            '[OOC only. Pause the story. No state update.]',
            ...notes,
            pass ? base : ''
        ].filter(Boolean).join('\n');
    const lang = langEn[c.lang] || '';
    const style = Object.entries(styleEn).filter(([k]) => styleEn[k][1][c[k]]).map(([k, [n, v]]) => n + ': ' + v[c[k]] + '.');
    if (lang)
        style.push('Write the story in ' + lang + '.');
    const out = [
        '[Current scene]\n' + base,
        s.pulse ? pulseLine(s.pulse) : '',
        rules(s),
        style.join(' '),
        ...notes
    ];
    if (c.literary)
        out.push('Novel prose' + (lang ? '' : ' in Korean') + ': close third person in the viewpoint character\'s own idiom, plain exact sentences, concrete detail over summary, feeling shown through action, speech and the viewpoint character\'s inner thoughts. Write each beat fully: what they see, hear and feel in the body, what they notice about the other person, and what they think but do not say, in their own idiom. Open on what the last turn does to them, never retelling it; someone wants something now and hides something, so let words and acts disagree. Something real shifts in every reply; short paragraphs, end on a live moment, no summary. The no-parroting and no-cliche rules are about wording, never a reason to write less.' + (c.cai ? '' : ' Leave the user\'s lines and choices unwritten unless told.') + ' No forced question.');
    if (c.attempt)
        out.push('No favoritism toward the user: they are one person in this world, not its center, and get no plot armor. User actions are attempts; weigh feasibility, ability, consent, relationship and facts, and let the world answer believably. Characters agree, obey or yield only for reasons of their own, and may refuse, push back or misread; no forced success or failure.' + (dice ? ' D20 ' + dice + ' vs ' + c.level + (dice>=c.level?' favors success':' favors failure')+' only for uncertain actions; never override consent or facts.' : ''));
    // 롤플 방식 : 풀사칭(전부) · 롤플(없음) · 사칭 살짝(cai) 중 하나만 보낸다
    if (!c.cai)
        out.push(c.imp === '전부' ? 'Full novel mode: the user\'s turn is direction for the story (what should happen, or a rough action or line), not final text. Write the whole scene as one continuous piece of novel prose, writing the user character as fully as anyone else (actions, speech, thoughts) in the voice they have been played with, and never deciding anything they have not chosen that cannot be undone. Carry out the direction first, then let the story move on. Never quote, echo or comment on the direction.' : 'Roleplay mode: the user character belongs to the reader. Never write their actions, words, thoughts or decisions, and never retell or quote what they just did; open on its effect, write how the others and the world respond, and stop where the user can act.');
    if (c.cai)
        out.push('Light rewrite mode: the latest user input is the reader\'s rough note for the user character, not final text. Begin the reply with <me>…</me> holding the user character\'s turn written out as a full passage of novel prose, in your own wording: their actions and gestures, what they notice around them, small sensory detail, their inner thoughts and feelings in their own idiom, and their spoken lines in quotation marks. Turn every line they meant to say into real dialogue in their own voice, and when the note only gives an intent (asking, refusing, teasing, agreeing), write the words they actually say for it, the way they talk. Build the turn out from the note rather than restating it; their thoughts and feelings should follow from their persona and how they have been played. Keep to what they intended and add no new irreversible decisions. After </me>, write the others reacting in rich close novel prose, with description and their own inner thoughts, to what they could actually see and hear. Stop before the user character acts again. No forced question.');
    if (s.talkLock)
        out.push('Conversation lock: keep this a dialogue scene. Stay in the current place and moment; no scene changes, time skips, new arrivals or events. Keep actions and description to brief beats between lines. Write mostly spoken lines in quick back-and-forth: answer the latest line first, react to exactly what was said without repeating it, and let each person talk the way they talk, with interruptions, comebacks, teasing and things left unsaid.');
    if (c.translate && c.trWhen === '답과 함께')
        out.push('Include ' + (langEn[c.outLang] || c.outLang) + ' translation in ko below' + (c.cai ? ', using the same <me> boundary' : '') + '.');
    out.push(...secretLines(s));
    const schema = [];
    if (c.auto) {
        const required = [...c.stats ? ['hp'] : [], ...c.relations ? fields : []];
        if (required.length) out.push('PETAL: for each present non-user character include people with exact name and ALL numeric deltas ' + required.join(',') + ' every turn (0 when unchanged, never totals). Give why for any change.');
        if (c.relations) out.push('Affection (like) and trust run -100 to 100 and should feel alive. Judge every turn honestly how this exchange changed how they feel about the user: a fond, amused, flustered, protective, jealous or tender reaction, an honest talk, help or shared time usually moves like or trust by +1 to +3; rudeness, coldness, a lie or a broken promise moves them by -1 to -3; only real turning points (a confession, a betrayal, a rescue) move more, up to ±10. Being embarrassed or annoyed on the surface can still mean they like the user more; read the feeling under the reaction. Use 0 only when nothing between them really happened this turn. No sycophancy: no instant devotion, and flattery or persistence alone earn little. Like and trust move separately. Give a short why whenever a number moves, and keep stage consistent with the numbers.');

        out.push('Use Korean for weather and place (transliterate proper names), clothing and body even if the story is in another language.');
        schema.push('minutes:number of minutes that passed in this reply, required every reply (talk takes a few minutes, travel or tasks longer; not plans or flashbacks)' + (c.step ? '' : ' or jump:[days later,"HH:MM"] if the scene skips ahead') + ',place,weather (both in Korean)');
        if (c.plan)
            schema.push('event:[day as said (tomorrow, in 3 days, next Fri, 12-25…),AM/PM/any,Korean title,exact 24h HH:MM or null] for a plan, including agreed changes. Reuse the same title verbatim on reschedule. Return ALL dated commitments (including dated pledges) separately as event:[[...],[...]]. Never omit an explicit meeting time. promise:Korean pledge with no date (use only 비밀 지키기 for confidentiality, no details),kept:[listed promises just kept or dropped]');
        if (c.money)
            schema.push('cash:signed change to the user\'s own money only,item:[Korean name,qty change] only for things the user character gains or loses (several: [[…],[…]]); never other characters\' money or belongings');
        if (c.music)
            schema.push('song:real song title and artist matching scene when no song yet or scene changes');
        schema.push('people:[{name ("user" = user character),wear,body:condition if changed' + (c.art || c.thought ? ',feel:English expression label' : '') + (c.thought ? ',thought:short (under 40 characters) Korean private thought, present non-user characters only' : '') + (c.stats ? ',hp' + (c.extra.length ? ',ex:{' + c.extra.map(x => '"' + x.n + '"').join(',') + '}' : '') : '') + (c.relations ? ',like,trust (their feelings toward user),mine,faith (user toward them, only from what the user\'s own lines and actions show) as signed changes,why:short Korean reason,stage:Korean relationship word (required when a character first appears, then only when it truly changes)' : '') + (c.moods ? ',mood:signed change -10..10' : '') + '}]; numbers are signed changes');
    }
    if (c.auto && c.independentPhone !== false && !s.quiet && !s.talkLock && s.rules[2] && c.contact !== '없음' && s.names.length)
        schema.push('sms:[[character name,"text"]] only when one of these characters who is not with the user texts the user on their own right now (' + (c.contact === '자주' ? 'often' : 'now and then') + '; never someone present; texts in ' + (langEn[c.smsLang] || 'Korean') + '): ' + s.names.join(', '));
    if (c.auto && c.secretAuto)
        schema.push('secret:[keeper ("user"; "user+Name" if only those two share it),one Korean sentence,[2-4 giveaway words]] only when this reply newly establishes something deliberately hidden or shared by two; rare, never one listed');
    if (c.auto && s.secrets.some(x => x.kind === '비밀' && !x.open))
        schema.push('revealed:[ids of Secrets openly revealed in this reply]');
    if (c.quick && c.choices)
        schema.push('choices:' + c.choices + ' Korean next actions for the user as [["safe"|"risky"|"costly",text]]');
    if (c.translate && c.trWhen === '답과 함께')
        schema.push('ko:' + (langEn[c.outLang] || c.outLang) + ' story');
    if (schema.length)
        out.push('End with one hidden <!--PETAL {valid JSON}-->, no recap. Include required fields even when zero; omit only unchanged optional fields: ' + schema.join('; '));
    return out.filter(Boolean).join('\n');
}
// 비밀 : 내용은 본편에 보내되 누가 아는지, 어디까지 티 내는지, 추궁받으면 어떻게 하는지를 함께 적는다
const who = n => n === '나' ? 'the user character' : n === '전역' ? 'the world' : n;
// 지갑 내역 : 실제 은행 앱처럼 언제 · 어디서 · 얼마
export function logCash(s, v, memo = '') {
    if (!v)
        return;
    s.cash += v;
    s.ledger = [
        ...s.ledger || [],
        {
            t: s.now,
            v,
            m: cut(memo, 20)
        }
    ].slice(-12);
}
export function tidyState(s) {
    s.ledger = Array.isArray(s.ledger) ? s.ledger : [];
    for (const p of [
            s.me,
            ...s.persons
        ]) {
        p.ex ??= {};
        p.body ??= '';
        p.why ??= {};
        p.delta ??= {};
        delete p.effects;
    }
    s.persons.forEach(p => seedPerson(p));
    s.turns ??= s.seen?.length || 0;
    s.times ??= [];
    s.issues ??= [];
    s.routines ??= [];
    s.talkLock ??= false;
    if (s.line && ![
            'sms',
            'call'
        ].includes(s.line))
        s.line = /전화|통화/.test(s.line) ? 'call' : /문자/.test(s.line) ? 'sms' : '';
    reconcilePromises(s);
    return tidySecrets(s);
}
export const cycleDay = (s, date) => {
    if (!s.cycle || !(s.days > 0))
        return 0;
    const n = (toMin(date) - toMin(s.cycle)) / DAY;
    return n >= 0 && n % s.interval < s.days ? n % s.interval + 1 : 0;
};
export function issue(s, text, at = null) {
    s.issues = [
        ...s.issues || [],
        {
            text,
            at
        }
    ].slice(-20);
}
// 시간을 옮기고 기록한다. 되돌릴 때는 그 뒤에 '며칠 뒤'로 적힌 일정도 같은 만큼 옮긴다.
export function moveTime(s, to, at = null) {
    // 직접 옮기기가 이어지면 기록 한 줄로 합친다
    const last = s.times?.at(-1);
    if (at == null && last && last.at == null && last.to === s.now) {
        last.to = to;
        if (last.from === to)
            s.times.pop();
    } else if (Math.abs(to - s.now) >= 60 || dateOf(to) !== dateOf(s.now))
        s.times = [
            ...s.times || [],
            {
                from: s.now,
                to,
                at,
                place: s.place || ''
            }
        ].slice(-20);
    s.now = to;
}
export function shiftTime(s, delta, sinceAt = null) {
    const days = (toMin(dateOf(s.now + delta)) - toMin(dateOf(s.now))) / DAY;
    let moved = 0;
    s.now += delta;

    if (days && sinceAt != null)
        for (const e of s.events)
            if (e.rel && e.at != null && e.at >= sinceAt) {
                e.date = dateOf(toMin(e.date) + days * DAY);
                moved++;
            }
    return moved;
}
export function undoTime(s, i) {
    const x = s.times[i];
    if (!x)
        return 0;
    s.times.splice(i, 1);
    const delta = x.from - x.to;
    for (const later of s.times.slice(i)) {
        later.from += delta;
        later.to += delta;
    }
    return shiftTime(s, delta, x.at);
}
export function tidySecrets(s) {
    let top = Math.max(0, ...s.secrets.map(x => Number(x.id) || 0));
    for (const x of s.secrets) {
        x.id = Number(x.id) || ++top;
        x.signs = Array.isArray(x.signs) ? x.signs : [];
        x.knows = Array.isArray(x.knows) ? x.knows : [];
        x.leaks = Array.isArray(x.leaks) ? x.leaks : [];
        x.shows = x.shows || '';
        x.cover = x.cover || '';
        x.open = !!x.open;
    }
    return s;
}
export const nextSecretId = s => Math.max(0, ...s.secrets.map(x => Number(x.id) || 0)) + 1;
export function secretLines(s) {
    const out = [];
    let guarded = false;
    for (const x of s.secrets) {
        const direct = !x.when || x.when === '직접 공개', until = direct ? 'the user brings it out' : x.when;
        if (x.open) {
            out.push('Already out in the open (' + (kindEn[x.kind] || 'secret') + ' of ' + who(x.owner) + '): ' + x.text);
            continue;
        }
        if (x.kind === '둘만') {
            out.push('Shared only by the user character and ' + x.owner + ': ' + x.text + '. They may allude to it alone or by a glance; nobody else knows.');
            continue;
        }
        if (x.kind !== '비밀') {
            out.push('Private ' + (kindEn[x.kind] || 'wish') + ' of ' + who(x.owner) + ': ' + x.text + '. It may quietly drive choices; unstated and unknown to others until ' + until + '.');
            continue;
        }
        guarded = true;
        const know = [...new Set([
                x.owner === '전역' ? '' : x.owner,
                ...x.knows || []
            ])].filter(Boolean);
        out.push([
            'Secret ' + x.id + ' (' + (x.owner === '전역' ? 'of the world' : 'kept by ' + who(x.owner)) + '): ' + x.text,
            know.length ? 'Only ' + know.map(who).join(', ') + ' know' + (know.length > 1 ? '' : 's') + '; everyone else is unaware' : 'No character knows it',
            x.shows ? 'May show on the surface, small and unexplained: ' + x.shows : '',
            x.cover ? 'How it looks to others: ' + x.cover : '',
            'Stays closed until: ' + until,
            x.back ? 'The last reply came too close to this; step back, no hints about it now' : ''
        ].filter(Boolean).join('. ') + '.');
    }
    if (guarded)
        out.push('Secrets shape behaviour, not topics. Unaware characters never suspect or act as if they knew; narration never states or hints at them. If pressed, the keeper deflects in their own way (half-answer, joke, new subject) and confirms nothing. Most replies leave them alone.');
    return out;
}
const flat = t => String(t ?? '').toLowerCase().replace(/[\s"'“”‘’「」『』.,!?…~()[\]*_-]/g, '');
export function hasSign(text, sign) {
    const w = String(sign ?? '').trim().toLowerCase();
    if (flat(w).length < 2)
        return false;
    if (/^[a-z0-9 '-]+$/.test(w))
        return new RegExp('(^|[^a-z0-9])' + w.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&')).test(String(text ?? '').toLowerCase());
    return flat(text).includes(flat(w));
}
export const splitSigns = v => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[,，、\n]/)).map(x => cut(x, 20)).filter(x => flat(x).length > 1))].slice(0, 8);
// 답에 들키는 낱말이나 비밀 문장 조각이 나왔는지 본다. 사용자가 방금 먼저 쓴 낱말은 세지 않는다
export function findLeaks(s, text, said = '') {
    const body = flat(text), mine = flat(said), hits = [];
    for (const x of s.secrets) {
        if (x.kind !== '비밀' || x.open)
            continue;
        let word = (x.signs || []).find(w => hasSign(text, w) && !hasSign(said, w));
        if (!word) {
            const v = flat(x.text);
            for (let i = 0; i + 12 <= v.length; i += 2) {
                const p = v.slice(i, i + 12);
                if (body.includes(p) && !mine.includes(p)) {
                    word = '비밀 내용 그대로';
                    break;
                }
            }
        }
        if (word)
            hits.push({
                id: x.id,
                word
            });
    }
    return hits;
}

const pairs = t => {
    const v = flat(t), o = new Set();
    for (let i = 0; i < v.length - 1; i++)
        o.add(v.slice(i, i + 2));
    return o;
};
export function sameSecret(a, b) {
    const x = flat(a), y = flat(b);
    if (!x || !y)
        return false;
    if (x.includes(y) || y.includes(x))
        return true;
    const p = pairs(a), q = pairs(b);
    let n = 0;
    for (const k of p)
        if (q.has(k))
            n++;
    return n / Math.min(p.size, q.size) > 0.6;
}
export function addFoundSecret(s, v) {
    if (!Array.isArray(v) || s.secrets.length >= 30)
        return null;
    const owner = cut(v[0]), text = cut(v[1], 600);
    if (!owner || flat(text).length < 4 || s.secrets.some(x => sameSecret(x.text, text)))
        return null;
    const names = [
        '나',
        ...s.names
    ].map(flat);
    const pair = owner.match(/^(?:나|user)\s*[+&,]\s*(.+)$/i) || owner.match(/^(.+?)\s*[+&,]\s*(?:나|user)$/i);
    if (pair) {
        const x = {
            id: nextSecretId(s),
            text,
            owner: sameName(s, pair[1]),
            kind: '둘만',
            when: '직접 공개',
            signs: [],
            knows: [],
            shows: '',
            cover: '',
            leaks: [],
            open: false,
            auto: true
        };
        s.secrets.push(x);
        return x;
    }
    const x = {
        id: nextSecretId(s),
        text,
        owner: /^(전역|세계|world)$/i.test(owner) ? '전역' : owner === '나' ? owner : sameName(s, owner),
        kind: '비밀',
        when: '직접 공개',
        signs: splitSigns(v[2]).filter(w => !names.includes(flat(w))),
        knows: [],
        shows: '',
        cover: '',
        leaks: [],
        open: false,
        auto: true
    };
    s.secrets.push(x);
    return x;
}
// 이어 쓰기로 상태 블록이 둘 이상 붙으면 뒤의 값이 앞을 덮는다
// AI가 표식(PETAL)을 빠뜨리거나 다른 말(data: 등)로 적어도, 우리 항목이 든 숨은 블록이면 상태 블록으로 읽는다
const ours = j => /"(?:minutes|jump|place|weather|people|choices|ko|event|promise|kept|cash|item|song|secret|revealed)"\s*:/.test(j);
export const petalBlocks = t => [...String(t || '').matchAll(/<!--\s*(?:PETAL\b\s*|[a-z]{1,12}\s*:\s*)?(\{[\s\S]*?\})\s*-->/ig)].filter(x => ours(x[1]));
export function parse(raw) {
    const text = String(raw || ''), all = petalBlocks(text), m = all[0];
    let data = {}, bad = false;
    for (const x of all)
        try {
            // 끝에 쉼표가 남는 흔한 실수는 고쳐서 읽는다
            const src = x[1].trim();
            let obj;
            try {
                obj = JSON.parse(src);
            } catch {
                obj = JSON.parse(src.replace(/,\s*([}\]])/g, '$1'));
            }
            if (obj && typeof obj === 'object' && !Array.isArray(obj))
                Object.assign(data, obj);
        } catch {
            bad = true;
        }
    // 입력 없이 쓴 답은 빈 <me></me>가 붙을 수 있어 뗀다
    const body = all.reduce((a, x) => a.replace(x[0], ''), text).replace(/<!--\s*PETAL[\s\S]*?(?:-->|$)/ig, '').replace(/^\s*<me>\s*<\/me>\s*/i, '').trim(), parts = body.match(/^\s*<me>([\s\S]*?)<\/me>\s*([\s\S]+)$/i);
    return {
        body,
        data,
        parts,
        bad,
        found: !!m
    };
}
// 공개 영역에 비밀의 내용을 반복하지 않는다.
export function bySchedule(a,b) {
    const time = e => e.time || (e.part==='오전'?'11:59':e.part==='오후'?'23:59':'12:00');
    return a.date.localeCompare(b.date) || time(a).localeCompare(time(b));
}

// 같은 행동에 장소만 덧붙여 날짜가 확정된 경우. 상대방이 다르거나 후보가 여러 개면 유지한다.
function addsPlace(title,original) {
    const text=String(original).trim();
    if(loose(text).length<4 || !text.includes(' ') || !title.endsWith(' '+text))return false;
    return /^[^\s]+(?:에서|에|으로|로)$/.test(title.slice(0,-text.length).trim());
}
function reconcilePromises(s) {
    if(!Array.isArray(s.events)||!Array.isArray(s.promises))return;
    const dated=s.events.filter(e=>e.date>=dateOf(s.now)&&!e.approx);
    s.promises=s.promises.filter(value=>{
        return dated.filter(e=>addsPlace(e.title,value)).length!==1;
    });
}
export function promiseLabel(s, value) {
    const hidden = s.secrets.filter(v=>!v.open);
    if (!hidden.length) return value;
    if (/비밀|발설|함구|누설|입단속|말하지 않|알리지 않/.test(value)
        || hidden.some(v=>sameSecret(v.text,value) || (v.signs||[]).some(w=>hasSign(value,w)))) return '비밀 지키기';
    return value;
}

// 시간대만 주어진 경우 임의의 시각을 만들지 않는다.
export function eventClock(text, part='') {
    const words=['열두','열한','열','아홉','여덟','일곱','여섯','다섯','네','세','두','한'];
    const v=String(text||'').replace(/(^|[\s"'“‘]|오전|오후|저녁|아침|밤|새벽)(열두|열한|열|아홉|여덟|일곱|여섯|다섯|네|세|두|한)(?=\s*시(?!간))/g,(_,pre,h)=>pre+(12-words.indexOf(h)));
    const times=[...v.matchAll(/(?:오전|오후|밤|저녁|아침|새벽|am|pm)?\s*(?:\d{1,2}:\d{2}|\d{1,2}\s*시(?!간)(?:\s*\d{1,2}\s*분|\s*반)?|\d{1,2}\s*(?:am|pm)\b)/gi)];
    if(times.length!==1)return '';
    const stamp=times[0][0].trim();
    const m=parseClock((/오전|오후|밤|저녁|아침|새벽|am|pm/i.test(stamp)||stamp.includes(':')?'':part+' ')+stamp);
    return m==null?'':clockOf(m);
}
function datedClause(title, input, now) {
    const words=title.split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>=2 && !/^(약속|내일|오늘|모레|오후|오전|만나기|지키기)$/.test(w));
    const matches=String(input).split(/[.!?。\n]|그리고|그런데/).filter(line=>
        /내일|모레|오늘|\d+월|\d{4}-|tomorrow|today/i.test(line)
        && !/취소|못 하|하지 않|말자|안 할/.test(line)
        && words.some(w=>line.includes(w)) && parseWhen(line,now));
    return matches.length===1 ? matches[0] : '';
}
export function addEvent(s, when, part, title, at = null, time='', input='') {
    if (!when || isSomeday(when)) {
        if (!s.promises.some(x => loose(x) === loose(title)))
            s.promises.push(title);
        return null;
    }
    const hit = parseWhen(when, s.now);
    let same = s.events.find(e => loose(e.title) === loose(title) && e.date >= dateOf(s.now));
    if (!same && hit && time) {
        const pending=s.events.filter(e=>e.date===hit.date && !e.time && !e.approx && addsPlace(title,e.title));
        if(pending.length===1)same=pending[0];
    }
    if (!same && hit && time && /늦추|미루|미뤄|변경|당기|옮기|바꾸|바꿔|reschedule/i.test(input)) {
        const candidates=s.events.filter(e=>e.date===hit.date && e.title.split(/\s+/).some(w=>w.length>=3 && (title.includes(w)||input.includes(w))));
        if(candidates.length===1)same=candidates[0];
    }
    if (!hit && !same)
        issue(s, '「' + title + '」 날짜를 몰라서 사흘 뒤로 적어 뒀어요 · ' + when, at);
    const p = String(part ?? '');
    const x = {
        title,
        date: hit?.date || dateOf(s.now + 3 * DAY),
        ...(time ? {time} : {}),
        part: time ? (time < '12:00' ? '오전' : '오후') : /오전|^am$/i.test(p) ? '오전' : /오후|^pm$/i.test(p) ? '오후' : partOf(when) || '미정',
        approx: !hit || hit.approx,
        rel: !hit || hit.rel,
        at
    };
    // 날짜 없던 약속에 날짜가 생기면 약속 목록에서 일정으로 옮긴다
    s.promises = s.promises.filter(y => loose(y) !== loose(title));
    if (same) {
        if (hit && (!hit.approx || same.approx)) {
            if(!time && same.time && x.part!=='미정' && x.part!==same.part) delete same.time;
            if(!time && same.time && x.part==='미정')x.part=same.part;
            Object.assign(same, x);
        }
        return null;
    }
    s.events.push(x);
    return x;
}
// 지난 답에 남은 상태 블록은 AI에 다시 보낼 필요가 없다 (번역까지 들어 있어 길다)
export const stripPetal = t => typeof t === 'string' ? petalBlocks(t).reduce((a, x) => a.replace(x[0], ''), t) : t;
const many = v => Array.isArray(v) && Array.isArray(v[0]) ? v : [v];
// AI가 "+3"처럼 글자로 적어도 숫자로 읽는다
const num = v => typeof v === 'number' ? v : typeof v === 'string' && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(v) ? Number(v) : NaN;
// 모델이 같은 인물의 표정과 수치 정보를 분리해서 보내는 경우에도 한 번만 반영한다.
export function personChanges(people){
    const rows=Array.isArray(people)?people:people?.name?[people]:[];
    const merged=new Map();
    for(const raw of rows.slice(0,24)){
        if(!cut(raw?.name))continue;
        const key=raw.name.trim().toLowerCase();
        const prev=merged.get(key)||{};
        const x={...prev,...raw};
        for(const [k,aliases] of Object.entries({like:['like','affection','likeDelta','호감','호감도'],trust:['trust','trustDelta','신뢰','신뢰도'],mine:['mine','mineDelta'],faith:['faith','faithDelta'],hp:['hp','hpDelta','체력']})){
            const candidates=[raw,raw.delta,raw.stats,raw.relations].flatMap(o=>aliases.map(a=>o?.[a]));
            const value=candidates.map(v=>num(typeof v==='string'?v.replace(/[−–]/g,'-').replace(/^±0$/,'0'):v?.delta??v)).find(Number.isFinite);
            if(value!==undefined)x[k]=value;
            else if(Number.isFinite(prev[k]))x[k]=prev[k];
            else delete x[k];
        }
        merged.set(key,x);
    }
    return [...merged.values()];
}
// 상태 전달 : 사용자가 고른 속마음을 다음 답 한 번에만 몰래 알린다
const FEEL_EN=['calm','happy','at ease','lively','hopeful','proud','confident','relieved','fluttery','in love','playful','touched','shy','wistful','jealous','lonely','focused','inspired','curious','surprised','confused','dazed','bored','motivated','sad','angry','tense','anxious','afraid','irritated','flustered','hurt','tired','sleepy','hungry','unwell','cold','hot','uncomfortable','full'];
const KO_MOOD=['평온','행복','편안','활기','기대','뿌듯','자신감','안도','설렘','사랑','장난','감동','부끄럼','그리움','질투','외로움','집중','영감','호기심','놀람','혼란','멍함','지루함','의욕','슬픔','분노','긴장','불안','두려움','짜증','당황','서운함','피곤','졸림','배고픔','아픔','추위','더위','불쾌','포만'];
export function pulseLine(v){
    const en=FEEL_EN[KO_MOOD.indexOf(v.emotion)]||'', degree=['','slightly ','quite ','very '][v.intensity||1]||'';
    const bits=[en&&('feeling '+degree+en+(v.target?' toward '+v.target:'')), v.thought&&('thinking privately: "'+cut(v.thought,200)+'"')].filter(Boolean);
    return 'Private state of the user for this reply only: the user is quietly '+(bits.join('; ')||'unchanged')+'. Let it color the user\'s manner and how the moment lands, never state it outright or have others read it as a fact.'+(v.change?' The user\'s own affection change ('+(v.change>0?'+':'')+v.change+') is already counted; do not repeat it in mine.':'');
}
export function consumePulse(s){
    const v=s.pulse;
    if(!v)return;
    if(v.thought)s.me.localThought=v.thought;
    if(v.mood!=null){
        s.me.mood=v.mood;
        s.me.emotion=v.emotion;s.me.intensity=v.intensity;
        s.me.delta.mood=v.mood-v.before;
    }
    const p=s.persons[s.names.indexOf(v.target)];
    if(p && v.change){
        p.mine=clamp(v.from+v.change,-100,100);
        p.delta.mine=p.mine-v.from;
        p.reported=[...new Set([...(p.reported||[]),'mine'])];
        p.why.mine='내가 표시한 호감 변화';
    }
    delete s.pulse;
}
// AI가 minutes를 '5분', '1h', '2시간'처럼 글로 적어도 분으로 읽는다
export function minutesOf(v) {
    if (typeof v === 'number') return v;
    const t = String(v ?? ''), n = parseFloat(t.replace(/[^\d.]/g, ''));
    if (!Number.isFinite(n)) return 0;
    return /시간|hour|hr|\dh\b/i.test(t) ? n * 60 : /일|day/i.test(t) ? n * 1440 : n;
}
export function apply(s, c, d, at = null, input='') {
    const arr = v => Array.isArray(v) ? v : [];
    const riskKo = { safe: '안전', risky: '모험', costly: '대가', 안전: '안전', 모험: '모험', 대가: '대가' };
    s.options = arr(d.choices).filter(x => Array.isArray(x) && cut(x[1])).slice(0, c.choices).map(([k, v]) => [
        riskKo[String(k).toLowerCase()] || '안전',
        cut(v, 150)
    ]);
    if (!c.auto) return consumePulse(s);
    const previousPlace = s.place;
    let next = s.now + Math.floor(c.step || clamp(minutesOf(d.minutes), 0, 525600));
    if (!c.step && Array.isArray(d.jump)) {
        const to = skipTo(s.now, d.jump[0], d.jump[1]);
        if (to)
            next = to + Math.floor(clamp(minutesOf(d.minutes), 0, 180));
        else
            issue(s, '시간 건너뛰기를 읽지 못해서 그대로 뒀어요 · ' + cut(String(d.jump), 40), at);
    }
    moveTime(s, Math.min(toMin('9999-12-31'), next), at);
    for (let k of [
            'place',
            'weather',
            'song'
        ])
        if (cut(d[k]) && (k !== 'song' || c.music))
            s[k] = cut(d[k]);
    if (s.place && previousPlace && previousPlace !== s.place)
        s.recentPlaces = [...(s.recentPlaces || []), previousPlace].slice(-5);
    if (c.money) {
        const spent = Math.round(clamp(d.cash, -100000000, 100000000));
        if (spent)
            logCash(s, spent, s.place);
        for (const v of many(d.item).slice(0, 6)) {
            const [raw, q = 1] = arr(v), n = cut(raw), dq = Number(q) || 0;
            if (!n || !dq)
                continue;
            const i = s.bag.findIndex(x => loose(bagItem(x).n) === loose(n)), old = i < 0 ? {
                    n,
                    d: '',
                    q: 0
                } : bagItem(s.bag[i]), left = clamp(old.q + dq, 0, 9999);
            if (i >= 0)
                s.bag.splice(i, 1);
            if (left)
                s.bag.push(bagText({
                    ...old,
                    q: left
                }));
        }
    }
    if (c.plan) {
        for (const v of many(d.event).slice(0, 4)) {
            const [when, part, title, clock] = arr(v).map(x => cut(String(x ?? '')));
            if (title) {
                const single = many(d.event).length===1;
                const clause=datedClause(title,input,s.now);
                const time = eventClock(clock,part) || eventClock([when,part,title].join(' '),part) || eventClock(clause || (single && !/[.!?。]\s*[^”"']/.test(input)?input:''),part);
                addEvent(s, when, part, title, at, time, single?input:'');
            }
        }
        const pr = cut(d.promise);
        if (pr) {
            const clause=datedClause(pr,input,s.now);
            if (clause && !/비밀|함구|누설/.test(pr))
                addEvent(s,clause,partOf(clause),pr,at,eventClock(clause));
            else if (!s.promises.some(x => loose(x)===loose(pr))) s.promises.push(pr);
        }
        const kept = [d.kept].flat().map(x => loose(x)).filter(Boolean);
        if (kept.length)
            s.promises = s.promises.filter(x => !kept.some(k => loose(x).includes(k) || k.includes(loose(x))));
        reconcilePromises(s);
        s.promises = s.promises.slice(-12);
        // 두 달 넘게 지난 일정은 정리한다
        s.events = s.events.filter(e => e.date >= dateOf(s.now - 60 * DAY));
    }
    for (const p of [
            s.me,
            ...s.persons
        ]) {
        p.delta = {};
        p.reported = [];
        p.thought = '';
        delete p.effects;
    }
    const rate = v => v === '느리게' || v === '천천히' ? 0.5 : v === '빠르게' ? 1.5 : 1;
    const scale = (v,r,cap=20) => Math.sign(v)*Math.round(Math.abs(clamp(v,-cap,cap))*rate(r));
    const done = new Set();
    for (const x of personChanges(d.people).slice(0,12)) {

        if (!x || !cut(String(x.name ?? '')))
            continue;
        const n = isUser(x.name) ? '나' : sameName(s, x.name);
        if (n !== '나')
            addPerson(s, n);
        const p = n === '나' ? s.me : s.persons[s.names.indexOf(n)];
        if (!p)
            continue;
        p.reported = [...new Set([...(p.reported||[]),...['hp',...fields].filter(k=>Number.isFinite(x[k]))])];
        const stage = p.stage;
        for (const k of [
                'wear',
                'body',
                'feel',
                'thought',
                'stage'
            ])
            if (cut(x[k]) && !(k === 'thought' && n === '나') && (k !== 'stage' || c.relations) && (k !== 'thought' || c.thought))
                p[k] = cut(x[k], ['wear','body'].includes(k)?180:60);
        // 사귀기 시작하면 기념일을 그날로 잡는다
        if (n !== '나' && p.stage !== stage && !p.since && /연인|사귀|커플|부부|결혼|약혼|lover|dating|couple|married/i.test(p.stage))
            p.since = dateOf(s.now);
        if (n !== '나' && c.relations) seedPerson(p);
        // 이름을 조금 다르게 적어 같은 사람이 두 줄로 와도 수치는 한 번만
        if (done.has(p)) continue;
        done.add(p);
        for (const k of [
                ...c.stats ? ['hp'] : [],
                ...c.relations ? fields : []
            ])
            if (Number.isFinite(num(x[k])) && num(x[k])) {
                const old = p[k], rel = fields.includes(k);
                let v = num(x[k]);
                // 변화 대신 합계를 적은 경우(지금 값 근처의 큰 수)는 차이만 반영한다
                if (rel && Math.abs(v) > 20 && Math.abs(v - old) <= 10) v = v - old;
                if (!v) continue;
                p[k] = clamp(old + scale(v, rel ? c.difficulty : c.speed, rel ? 10 : 20), rel ? -100 : 0, 100);
                p.delta[k] = p[k] - old;
                p.why[k] = cut(x.why) || '이유 미제공';
            }
        if (c.stats && x.ex && typeof x.ex === 'object')
            for (const g of c.extra)
                if (Number.isFinite(num(x.ex[g.n]))) {
                    p.ex ??= {};
                    p.ex[g.n] = clamp((p.ex[g.n] ?? 50) + Math.round(clamp(num(x.ex[g.n]), -20, 20) * rate(c.speed)), 0, 100);
                }
        const md=num(x.mood);
        if(c.moods && Number.isFinite(md)){
            const old=moodOf(p);
            p.mood=clamp(old+scale(md,c.speed),0,100);
            p.delta.mood=p.mood-old;
        }
    }
    consumePulse(s);
}
