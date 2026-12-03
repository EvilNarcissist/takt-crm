'use strict';
const $=s=>document.querySelector(s), root=$('#content'), modal=$('#modal');
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ ({
 today:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>', people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m5 9v-2a4 4 0 0 0-3-4"/>', cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>', leads:'<path d="M3 4h18l-7 8v6l-4 2v-8z"/>', search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>', plus:'<path d="M12 5v14M5 12h14"/>', arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>', chevron:'<path d="m9 6 6 6-6 6"/>', back:'<path d="m15 6-6 6 6 6"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>', sparkle:'<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', note:'<path d="M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 5h8m-8 4h8m-8 4h4"/>', wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18m-5 5h2M6 6V4h11"/>', check:'<path d="m5 12 4 4L19 6"/>', flag:'<path d="M5 21V4m0 1c6-4 9 4 15 0v10c-6 4-9-4-15 0"/>'}[name]||'')+'</svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seed={
 students:[{id:'mila',name:'Мила Соколова',level:'A2',tag:'Английский для школы',status:'active',tone:'peach',note:'На следующих занятиях: вопросы с did и небольшой рассказ по картинке.'},{id:'lev',name:'Лев Ким',level:'B1',tag:'Разговорный английский',status:'active',tone:'blue',note:'Отрабатываем пересказ и связки между аргументами.'},{id:'sofia',name:'София Орлова',level:'A1',tag:'Английский с нуля',status:'active',tone:'lilac',note:'Лучше запоминает слова через ассоциации и картинки.'},{id:'alisa',name:'Алиса Нова',level:'B2',tag:'Английский для работы',status:'active',tone:'',note:''},{id:'nik',name:'Никита Волков',level:'A2',tag:'Повторение школьной программы',status:'paused',tone:'',note:'Вернётся к расписанию после каникул.'}],
 lessons:[{id:'a',student:'mila',date:'2026-12-03',time:'10:00',mins:45,topic:'Past Simple: вопросы с did',status:'done'},{id:'b',student:'lev',date:'2026-12-03',time:'13:30',mins:60,topic:'Small talk без пауз',status:'planned'},{id:'c',student:'sofia',date:'2026-12-03',time:'16:00',mins:45,topic:'Мой обычный день',status:'planned'},{id:'d',student:'alisa',date:'2026-12-04',time:'11:00',mins:60,topic:'Интервью на английском',status:'planned'},{id:'e',student:'mila',date:'2026-12-05',time:'12:00',mins:45,topic:'История по картинке',status:'planned'}],
 leads:[{id:'l1',name:'Артём',level:'A2',source:'Рекомендация',stage:'new',note:'Хочет увереннее отвечать на уроках английского.'},{id:'l2',name:'Полина',level:'B1',source:'Входящая заявка',stage:'new',note:'Подготовка к поездке, удобнее по вечерам.'},{id:'l3',name:'Вера',level:'A1',source:'Пробный урок',stage:'trial',note:'Нужен старт с нуля, два занятия в неделю.'},{id:'l4',name:'Егор',level:'B2',source:'Рекомендация',stage:'ready',note:'Выбрать время для регулярных занятий.'}],
 focus:{notes:false,follow:false}
};
const today='2026-12-03', key='takt-crm.demo.1';
const read=()=>{try{const d=JSON.parse(localStorage.getItem(key));if(d&&Array.isArray(d.students)&&Array.isArray(d.lessons)&&Array.isArray(d.leads)&&d.focus)return d}catch{}return structuredClone(seed)};
let db=read(), filter='all', activeDay=today, weekShift=0, toastTimer, lastFocus=null, currentView='';
const navs=[['today','Сегодня','today'],['people','Ученики','people'],['calendar','Календарь','cal'],['leads','Заявки','leads']];
const stages=[['new','Новые'],['trial','Пробный урок'],['ready','Готовы начать']];
const levelOptions=['A1','A2','B1','B2','C1','C2'];
const storeDb=()=>{try{localStorage.setItem(key,JSON.stringify(db));return true}catch{return false}};
const person=id=>db.students.find(a=>a.id===id);
const id=()=>crypto.randomUUID?.()||String(Date.now())+Math.random();
const dos=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const fmt=(d,opts)=>new Intl.DateTimeFormat('ru-RU',{...opts,timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const dayLessons=(day)=>db.lessons.filter(x=>x.date===day).sort((a,b)=>a.time.localeCompare(b.time));
const initials=s=>String(s).trim().split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase();
const avatar=(a)=>'<span class="avatar '+esc(a.tone||'')+'" aria-hidden="true">'+esc(initials(a.name))+'</span>';
const pill=(v,c='')=>'<span class="pill '+c+'"><i aria-hidden="true"></i>'+esc(v)+'</span>';
const control=(txt,ico,act,cls='')=>'<button class="control '+cls+'" '+act+'>'+esc(txt)+'</button>';
const action=(txt,act)=>'<button class="linkButton" '+act+'>'+esc(txt)+''+'</button>';
const stageName=(s)=>stages.find(x=>x[0]===s)?.[1]||'Новые';
const lessonBadge=x=>({planned:['Запланирован','blue'],done:['Проведён',''],cancelled:['Отменён','pink']}[x.status]||['Запланирован','blue']);
function badgePerson(s){return s.status==='paused'?pill('Пауза','gray'):pill('Активен')}
function greetingArt(next){
 if(!next)return '<div class="heroArt"><div class="appointment"><span class="dialLabel">В расписании</span><strong class="dialTime">Свободно</strong><small>На сегодня больше нет занятий</small></div></div>';
 const [hours,minutes]=next.time.split(':').map(Number), hand=(degrees,length)=>[84+Math.sin(degrees*Math.PI/180)*length,84-Math.cos(degrees*Math.PI/180)*length];
 const hour=hand((hours%12)*30+minutes*.5,34), minute=hand(minutes*6,56);
 const marks=Array.from({length:60},(_,n)=>{const a=hand(n*6,n%5?68:62),b=hand(n*6,74);return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke-width="'+(n%5?0.7:1.75)+'" opacity="'+(n%5?.4:.9)+'"/>'}).join('');
 return '<div class="heroArt"><svg viewBox="0 0 168 168" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="84" cy="84" r="77"/>'+marks+'<path d="M84 84L'+hour.join(' ')+'" stroke-width="4"/><path d="M84 84L'+minute.join(' ')+'" stroke="#91e4bf" stroke-width="2"/><circle cx="84" cy="84" r="4" fill="currentColor"/></g></svg><div class="appointment"><span class="dialLabel">Следующее занятие</span><strong class="dialTime">'+esc(next.time)+'</strong><small>'+esc(person(next.student)?.name||'Ученик')+' / '+next.mins+' мин</small></div></div>';
}
function navbar(view){
 const count=db.leads.filter(l=>l.stage==='new').length;
 const nav=navs.map(([k,t,i])=>'<button class="navItem" data-view="'+k+'" '+(view===k?'aria-current="page"':'')+'>'+'<span>'+t+'</span>'+(k==='leads'&&count?'<span class="badgeCount">'+count+'</span>':'')+'</button>').join('');
 $('#sidenav').innerHTML=nav;$('#mobileNav').innerHTML=nav;
}
function header(title,desc,btn=''){return '<div class="pageHead"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+btn+'</div>'}
function agenda(rows){
 if(!rows.length)return '<div class="empty"><h3>Занятий нет</h3><p>Выбери другой день или добавь занятие.</p></div>';
 return '<div class="agenda">'+rows.map(x=>'<button class="agendaRow" data-lesson="'+esc(x.id)+'"><span class="time">'+esc(x.time)+'<small>'+x.mins+' мин</small></span><i class="stripe '+(x.status==='planned'?'live':'')+'" aria-hidden="true"></i><span class="entryMain"><strong>'+esc(x.topic)+'</strong><small>'+esc(person(x.student)?.name||'Ученик')+'</small></span>'+pill(...lessonBadge(x))+icon('chevron')+'</button>').join('')+'</div>';
}
function teacherToday(){
 const list=dayLessons(today), next=list.find(x=>x.status==='planned'), open=db.leads.filter(x=>x.stage==='new').length, t=db.students.filter(s=>s.status==='active').length;
 const count=db.lessons.filter(s=>s.status==='planned'&&s.date>=today&&s.date<=dos(today,6)).length;
 const m=[['people','Активные ученики',t,'Занимаются сейчас','people'],['cal','Занятия на 7 дней',count,'Только запланированные','calendar'],['leads','Новые заявки',open,'Входящие без ответа','leads'],['check','Уроки сегодня',list.length,list.filter(x=>x.status==='done').length+' проведено','calendar']];
 const focus=[['note','Разминка для Милы','Вопросы с did к следующему уроку','notes'],['flag','Новые заявки','Проверить, кому ещё не ответили','leads'],['clock','Заметки после занятия','Добавить итоги сегодняшнего урока','follow']];
 return '<section class="hero"><div class="heroText"><div class="dateTag">'+'Четверг, 3 декабря</div><h1>Рабочий<br>журнал.</h1><p>Занятия и заметки на четверг.</p>'+ (next?control('Ближайшее занятие', 'arrow','data-lesson="'+esc(next.id)+'"'):control('Добавить занятие','plus','data-action="lesson-add"'))+'</div>'+greetingArt(next)+'</section>'+
 '<section class="metrics" aria-label="Сводка">'+m.map(x=>'<button class="metric" data-view="'+x[4]+'"><span class="metricTop">'+x[1]+'</span><span class="metricVal tabnum">'+x[2]+'</span><span class="metricFoot">'+x[3]+'</span></button>').join('')+'</section>'+
 '<div class="todayGrid"><section class="panel"><div class="panelHead"><div><h2>Занятия сегодня</h2><p>Расписание на 3 декабря</p></div>'+action('Календарь','data-view="calendar"')+'</div>'+agenda(list)+'</section>'+
 '<section class="panel focus"><div class="panelHead"><div><h2>На контроле</h2><p>Что не потерять между уроками</p></div><span class="sticker">3 записи</span></div><div class="focusList">'+focus.map((x,n)=>'<button class="focusRow" data-focus="'+x[3]+'"><span class="focusIcon">'+(db.focus[x[3]]?'OK':('0'+(n+1)))+'</span><span><strong>'+x[1]+'</strong><small>'+(db.focus[x[3]]?'Отмечено готовым':x[2])+'</small></span>'+icon('chevron')+'</button>').join('')+'</div></section></div>';
}
function people(){
 const items=db.students.filter(s=>filter==='all'||s.status===filter);
 return header('Ученики','Карточки, уровни и заметки в одном месте.',control('Новый ученик','plus','data-action="student-add"','primary'))+
 '<div class="controlRow">'+[['all','Все'],['active','Активные'],['paused','На паузе']].map(([k,t])=>'<button class="filter" data-filter="'+k+'" aria-pressed="'+(k===filter)+'">'+t+' '+db.students.filter(x=>k==='all'||x.status===k).length+'</button>').join('')+'</div>'+
 '<section class="panel tablePanel" aria-label="Список учеников"><div class="tableHeader" aria-hidden="true"><span>Имя</span><span>Уровень</span><span>Следующее занятие</span><span>Статус</span><span></span></div>'+
 (items.length?items.map(s=>{const next=db.lessons.filter(x=>x.student===s.id&&x.status==='planned'&&x.date>=today).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];return '<button class="tableRow" data-person="'+esc(s.id)+'"><span class="person">'+avatar(s)+'<span class="entryMain"><strong>'+esc(s.name)+'</strong><small>'+esc(s.tag||'Английский')+'</small></span></span><span class="mobileHide">'+esc(s.level)+'</span><span class="mobileHide">'+(next?esc(fmt(next.date,{day:'numeric',month:'short'})+', '+next.time):'Не назначено')+'</span><span>'+badgePerson(s)+'</span>'+icon('chevron')+'</button>'}).join(''):'<div class="empty"><h3>Здесь пока пусто</h3><p>Выбери другой фильтр или добавь нового ученика.</p></div>')+'</section>';
}
function calendar(){
 let monday=dos('2026-11-30',weekShift*7);
 return header('Календарь','Неделя в одном взгляде. Открой день, чтобы увидеть занятия.',control('Занятие','plus','data-action="lesson-add"','primary'))+
 '<div class="weekhead"><strong>'+esc(fmt(monday,{day:'numeric',month:'short'})+' – '+fmt(dos(monday,6),{day:'numeric',month:'short'}))+'</strong><div class="weeknav"><button class="control" data-week="-1" aria-label="Предыдущая неделя">'+icon('back')+'</button><button class="control" data-week="0">Сегодня</button><button class="control" data-week="1" aria-label="Следующая неделя">'+icon('chevron')+'</button></div></div>'+
 '<section class="week" aria-label="Дни недели">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((d,i)=>{const dd=dos(monday,i);return '<button class="day" data-day="'+dd+'" aria-pressed="'+(dd===activeDay)+'" aria-label="'+esc(fmt(dd,{weekday:'long',day:'numeric',month:'long'}))+'">'+d+'<b>'+Number(dd.slice(8))+'</b></button>'}).join('')+'</section>'+
 '<section class="panel weekAgenda"><div class="panelHead"><div><h2>'+esc(fmt(activeDay,{day:'numeric',month:'long'}))+'</h2><p>'+esc(fmt(activeDay,{weekday:'long'}))+'</p></div></div>'+agenda(dayLessons(activeDay))+'</section>';
}
function leads(){
 return header('Заявки','От первого сообщения до регулярных занятий.',control('Новая заявка','plus','data-action="lead-add"','primary'))+
 '<div class="board">'+stages.map(([k,t])=>{const list=db.leads.filter(l=>l.stage===k);return '<section class="column"><div class="columnHead"><h2 style="font:inherit">'+t+'</h2>'+pill(String(list.length),k==='trial'?'blue':'gray')+'</div>'+
 (list.length?list.map(l=>'<button class="lead" data-lead="'+esc(l.id)+'"><span class="person">'+avatar({...l,tone:'blue'})+'<span><strong>'+esc(l.name)+'</strong><span class="subline">'+esc(l.source||'Входящая заявка')+'</span></span></span><span class="meta">'+pill(l.level||'Уровень не указан','blue')+'</span></button>').join(''):'<p class="leadEmpty">Заявок на этом этапе нет.</p>')+'</section>'}).join('')+'</div>';
}
function render(){
 let view=location.hash.slice(1);if(!navs.some(n=>n[0]===view))view='today';
 navbar(view);$('#crumb').textContent=navs.find(n=>n[0]===view)[1];root.innerHTML=({today:teacherToday,people,calendar,leads}[view])();
 if(view!==currentView){window.scrollTo(0,0);currentView=view}
}
function switchView(v){if(location.hash==='#'+v||(!location.hash&&v==='today'))render();else location.hash=v}
function message(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
function saved(s){const ok=storeDb();modal.close();render();message(ok?s:'Изменено до обновления страницы: браузер не сохранил данные')}
function dialog(title,sub,html,drawer=false){
 if(!modal.open)lastFocus=document.activeElement;
 modal.className=drawer?'drawer':'';
 modal.innerHTML='<header class="dialogHead"><div><h2 id="modalTitle">'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div><button class="iconButton" type="button" data-action="close" aria-label="Закрыть">'+icon('x')+'</button></header><div class="dialogBody">'+html+'</div>';
 modal.setAttribute('aria-labelledby','modalTitle');if(!modal.open)modal.showModal();
 modal.querySelector('[autofocus], input, select, textarea, button')?.focus();
}
const field=(label,name,val='',type='text',req=false)=>'<label class="field">'+esc(label)+'<input type="'+type+'" name="'+name+'" value="'+esc(val)+'" '+(req?'required':'')+(type==='text'?' maxlength="80"':'')+'></label>';
const select=(label,name,opts,val)=>'<label class="field">'+esc(label)+'<select name="'+name+'">'+opts.map(([k,l])=>'<option value="'+esc(k)+'" '+(k===val?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const noteField=(v='')=>'<label class="field">Заметка<textarea name="note" maxlength="700">'+esc(v)+'</textarea></label>';
const submit=(t)=>'<div class="dialogActions"><button class="control primary" type="submit">'+esc(t)+'</button><button class="control" type="button" data-action="close">Отмена</button></div>';
function studentForm(s){
 dialog(s?'Карточка ученика':'Новый ученик',s?'Уровень, направление и заметки':'Добавь ученика в демо-студию',
 (s?'<div class="detailHero">'+avatar(s)+'<div><h3>'+esc(s.name)+'</h3>'+badgePerson(s)+'</div></div>':'')+
 '<form data-form="student" data-id="'+esc(s?.id||'')+'">'+field('Имя','name',s?.name,'text',true)+
 '<div class="formRow">'+select('Уровень','level',levelOptions.map(x=>[x,x]),s?.level||'A2')+select('Статус','status',[['active','Активен'],['paused','На паузе']],s?.status||'active')+'</div>'+
 field('Направление занятий','tag',s?.tag)+noteField(s?.note)+submit(s?'Сохранить карточку':'Добавить ученика')+'</form>',!!s);
}
function lessonForm(s){
 if(!db.students.length){dialog('Нет учеников','Сначала добавь ученика в студию.',control('Новый ученик','plus','data-action="student-add"','primary'));return}
 dialog(s?'Карточка занятия':'Новое занятие',s?'Тема, время и статус занятия':'Выбери ученика и время',
 '<form data-form="lesson" data-id="'+esc(s?.id||'')+'">'+field('Тема','topic',s?.topic,'text',true)+select('Ученик','student',db.students.map(x=>[x.id,x.name]),s?.student||db.students[0].id)+
 '<div class="formRow">'+field('Дата','date',s?.date||activeDay,'date',true)+field('Время','time',s?.time||'15:00','time',true)+'</div><div class="formRow">'+
 select('Длительность','mins',[[30,'30 минут'],[45,'45 минут'],[60,'60 минут'],[90,'90 минут']],s?.mins||45)+
 select('Статус','status',[['planned','Запланирован'],['done','Проведён'],['cancelled','Отменён']],s?.status||'planned')+'</div>'+submit(s?'Сохранить занятие':'Добавить занятие')+'</form>',!!s);
}
function leadForm(l){
 dialog(l?'Карточка заявки':'Новая заявка',l?'Измени этап и сохрани, чтобы переместить карточку.':'Добавь заявку в нужный столбец.',
 '<form data-form="lead" data-id="'+esc(l?.id||'')+'">'+field('Имя','name',l?.name,'text',true)+'<div class="formRow">'+
 select('Этап','stage',stages,l?.stage||'new')+select('Уровень','level',levelOptions.map(x=>[x,x]),l?.level||'A2')+'</div>'+field('Откуда заявка','source',l?.source)+noteField(l?.note)+submit(l?'Сохранить заявку':'Добавить заявку')+'</form>',!!l);
}
function focusDialog(k){
 const notes=k==='notes';dialog(notes?'Разминка для Милы':'Итоги занятия',notes?'Подготовка следующего урока':'Быстрая заметка для репетитора','<div class="cardInset"><h3>'+(notes?'Повторить вопросы с did':'Мила Соколова · Past Simple')+'</h3><p>'+(notes?'Короткий пример: Did she call? Затем дать два своих примера без подсказки.':'В карточке ученика можно сохранить, что получилось и что стоит повторить.')+'</p></div><div class="dialogActions">'+control(db.focus[k]?'Вернуть в работу':'Отметить готовым','check','data-task="'+k+'"','primary')+control('Открыть ученика','people','data-person="mila"')+'</div>');
}
function search(q='',focus=true){
 if(!modal.open||!modal.querySelector('#query'))dialog('Поиск по студии','Имена, темы занятий или названия разделов.','<label class="field" for="query">Что найти?<input id="query" class="searchField" autocomplete="off" type="search" autofocus></label><div class="searchResults" id="results"></div>');
 const input=$('#query');input.value=q;if(focus)input.focus();
 const v=q.trim().toLowerCase();const candidates=[...navs.map(([k,t])=>[t,'Раздел','data-view="'+k+'"']),...db.students.map(s=>[s.name,'Ученик · '+s.level,'data-person="'+esc(s.id)+'"']),...db.lessons.map(l=>[l.topic,'Занятие · '+l.time,'data-lesson="'+esc(l.id)+'"']),...db.leads.map(l=>[l.name,'Заявка','data-lead="'+esc(l.id)+'"'])].filter(e=>(e[0]+' '+e[1]).toLowerCase().includes(v)).slice(0,8);
 $('#results').innerHTML=candidates.length?candidates.map(([t,l,a])=>'<button type="button" class="resultBtn" '+a+'><span><strong>'+esc(t)+'</strong><small class="subline">'+esc(l)+'</small></span>'+icon('chevron')+'</button>').join(''):'<p class="empty">Ничего не найдено. Попробуй другое имя или тему.</p>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b){if(e.target===modal)modal.close();return}
 const d=b.dataset;
 if(d.view){if(modal.open)modal.close();switchView(d.view);return}
 if(d.filter){filter=d.filter;render();$('[data-filter="'+d.filter+'"]')?.focus();return}
 if(d.week!==undefined){const n=Number(d.week);weekShift=n?weekShift+n:0;activeDay=n?dos('2026-11-30',weekShift*7):today;render();$('[data-week="'+d.week+'"]')?.focus();return}
 if(d.day){activeDay=d.day;render();$('[data-day="'+d.day+'"]')?.focus();return}
 if(d.person){const s=person(d.person);if(s)studentForm(s);return}
 if(d.lesson){const s=db.lessons.find(x=>x.id===d.lesson);if(s)lessonForm(s);return}
 if(d.lead){const l=db.leads.find(x=>x.id===d.lead);if(l)leadForm(l);return}
 if(d.focus){if(d.focus==='leads')switchView('leads');else focusDialog(d.focus);return}
 if(d.task){db.focus[d.task]=!db.focus[d.task];saved(db.focus[d.task]?'Отмечено готовым':'Возвращено в работу');return}
 if(b.id==='searchBtn')return search();
 if(b.id==='addBtn'||d.action==='student-add')return studentForm();
 if(d.action==='lesson-add')return lessonForm();
 if(d.action==='lead-add')return leadForm();
 if(d.action==='about')return dialog('О демо и данных','Прототип CRM, без подключения к Tuto.','<div class="cardInset"><h3>Только вымышленные записи</h3><p>Правки сохраняются в этом браузере. Они не синхронизируются, не отправляются репетиторам или ученикам и исчезнут после очистки данных сайта. Не добавляй сюда реальные персональные данные.</p></div>');
 if(d.action==='close')modal.close();
});
document.addEventListener('input',e=>{if(e.target.id==='query')search(e.target.value,false)});
modal.addEventListener('submit',e=>{
 const f=e.target,k=f.dataset.form;if(!k)return;e.preventDefault();
 const raw=Object.fromEntries(new FormData(f)), prev=f.dataset.id, obj={id:prev||id(),...Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,String(v).trim()]))};
 if(k==='lesson'){if(!obj.topic){f.elements.topic.focus();return}obj.mins=Number(obj.mins);db.lessons=prev?db.lessons.map(s=>s.id===prev?obj:s):[...db.lessons,obj];saved(prev?'Занятие обновлено':'Занятие добавлено');return}
 if(!obj.name){f.elements.name.focus();return}
 if(k==='student'){obj.tone=person(prev)?.tone||'lilac';db.students=prev?db.students.map(s=>s.id===prev?obj:s):[...db.students,obj];saved(prev?'Карточка сохранена':'Ученик добавлен');return}
 if(k==='lead'){db.leads=prev?db.leads.map(s=>s.id===prev?obj:s):[...db.leads,obj];saved(prev?'Заявка сохранена':'Заявка добавлена')}
});
modal.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();else $('#addBtn').focus()});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}});
$('#searchBtn').innerHTML='<span>Поиск</span><kbd aria-hidden="true">⌘ K</kbd>';
$('#addBtn').innerHTML='<span>+ Ученик</span>';
window.addEventListener('hashchange',()=>{render();root.focus({preventScroll:true})});
render();
