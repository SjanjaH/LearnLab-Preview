/* LearnLab: спільна таксономія. Категорії не замінюють детальні теги. */
window.LLTax = (() => {
const TOPICS={"lead": "Лідерство та управління", "comm": "Комунікація", "team": "Командна взаємодія", "strategy": "Стратегії та зміни", "personal": "Особиста ефективність", "creative": "Креативність та інновації", "learning": "Дизайн навчання", "service": "Клієнтський досвід", "digital": "Цифрові компетентності", "other": "Інше"}, AUD={"leaders": "Керівники", "teams": "Команди", "educators": "Освітяни та ведучі", "hr": "HR та L&D", "civic": "Громади та громадські організації", "individual": "Індивідуальні учасники"}, TASKS={"organize": "Організувати роботу групи", "activate": "Активізувати та знайомити", "create": "Створити матеріали", "reflect": "Осмислити досвід", "learn": "Дослідити та навчатися", "gamify": "Ігрофікувати подію", "other": "Інше"}, KINDS={"tool": "Готовий інструмент", "builder": "Конструктор", "template": "Шаблон"};
const itemMap={"aisberhy": ["comm", "team"], "zhyttia": ["personal", "lead"], "energyme": ["personal", "team"], "orgzoo": ["team", "comm", "personal"], "merezha": ["comm", "team"], "zamok": ["comm", "team"], "drakon": ["lead", "team"], "kpi": ["lead", "learning"], "reflect": ["personal", "learning"], "metastil": ["personal", "strategy"], "kompas": ["personal", "team"], "horyzont": ["strategy"], "kodeks": ["team", "lead"], "vsiasil": ["creative", "comm"], "itlit": ["digital", "learning"], "cinnosti": ["team", "strategy", "lead"], "vrozhai": ["creative"], "innov": ["creative"], "zelene": ["strategy", "creative"], "workshow": ["comm", "team"], "deck54": ["learning"], "alchemy": ["team", "strategy"], "youthverse": ["strategy", "creative"], "xdfc3c13219": ["lead"], "xe26278dd5e": ["strategy", "team", "comm"], "x0a085eae5c": ["team", "comm"], "x927488e8af": ["service", "creative", "team"], "x9c2c181758": ["lead", "team"], "xddd705670e": ["learning", "creative"], "xc0cb110cf9": ["personal", "strategy"]}, audMap={"zhyttia": ["individual", "leaders"], "horyzont": ["teams", "leaders"], "innov": ["teams"], "youthverse": ["civic", "educators"], "reflect": ["individual", "educators"], "metastil": ["individual", "educators"], "kompas": ["teams", "individual"], "deck54": ["educators"], "drakon": ["leaders", "teams"], "merezha": ["teams", "individual"]}, taskMap={"digital-youth-check": ["reflect", "learn"], "trainer-toolkit": ["organize"], "tools-catalog": ["learn", "gamify"], "zoomer-compass": ["organize", "team"], "x3e46aa02f8": ["reflect", "activate"], "xa359d652a1": ["activate"], "xc3dc986ce9": ["reflect", "activate"], "xe4449d3d94": ["activate", "gamify"], "x6759e0ca44": ["activate", "gamify"], "xa511321608": ["create", "gamify", "activate"], "x7e2d914674": ["create", "gamify"]}, kindMap={"xa511321608": "builder", "x7e2d914674": "builder"};
const norm=s=>String(s??'').normalize('NFC').toLocaleLowerCase('uk').replace(/[’ʼ`]/g,"'").trim();
const keys=(xs,dict)=>[...new Set((Array.isArray(xs)?xs:[]).filter(x=>Object.hasOwn(dict,x)))];
const audience=r=>{
 if(Array.isArray(r.audGroups)&&r.audGroups.length)return keys(r.audGroups,AUD);
 const out=new Set(audMap[r.id]||[]);
 for(const raw of r.aud||[]){const t=norm(raw);
 if(/керівни|лідер|кадровий резерв|управлінськ/.test(t))out.add('leaders');
 if(/команд|співробітни|працівники|бізнес-організац/.test(t))out.add('teams');
 if(/тренер|фасилітатор|ігропракти|викладач|педагог|методолог|навчальн|освітн|молодіжн/.test(t))out.add('educators');
 if(/hr|l&d|розвитку персоналу/.test(t))out.add('hr');
 if(/громад|благодійн|фонди|комунальн|молодіжн|суспільн/.test(t))out.add('civic');
 if(/студент|кар'єр|люди|фахівці|спеціалісти|професії|підприємці/.test(t)&&!/hr|l&d|персоналу/.test(t))out.add('individual');
 }
 return keys([...out],AUD)
};
const topics=r=>keys(r.topics?.length?r.topics:itemMap[r.id]||['other'],TOPICS);
const tasks=r=>keys(r.tasks?.length?r.tasks:taskMap[r.id]||['other'],TASKS);
const kind=r=>Object.hasOwn(KINDS,r.kind)?r.kind:kindMap[r.id]||'tool';
const search=(r,q,extra=[])=>norm([r.n,r.k,r.s,r.d,r.goal,r.cat,...(r.comp||[]),...(r.aud||[]),...(r.tags||[]),...extra].join(' ')).includes(norm(q));
return {TOPICS,AUD,TASKS,KINDS,topics,audience,tasks,kind,search,norm};
})();
