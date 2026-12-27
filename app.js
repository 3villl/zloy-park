'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const shapes={
 list:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 tiles:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 search:'<circle cx="10.6" cy="10.6" r="7.6"/><path d="m16.5 16.5 5 5"/>',
 heart:'<path d="M12 21S2 15 2 8.6C2 3 8.8 1 12 6c3.2-5 10-3 10 2.6C22 15 12 21 12 21Z"/>',
 chart:'<path d="M5 20V10m7 10V3m7 17v-6" stroke-width="2.3"/>',
 menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',down:'<path d="m6 9 6 6 6-6"/>',
 left:'<path d="M21 12H3m8-8-8 8 8 8"/>',right:'<path d="M3 12h18m-8-8 8 8-8 8"/>',
 up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',go:'<path d="M5 19 19 5M5 5h14v14"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',check:'<path d="m4 12 5 5L20 6"/>',
 filter:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
 gauge:'<path d="M3 19a10 10 0 1 1 18 0H3Zm9-5 5-6"/><circle cx="12" cy="14" r="1.5"/>',
 drive:'<path d="M6 6h12M6 18h12M12 6v12M4 3v6m16-6v6M4 15v6m16-6v6" stroke-width="2.3"/>',
 car:'<path d="M3 17v-5l2-2 2-5h10l2 5 2 2v5H3Zm2-7h14M5 17v2m14-2v2M6 14h2m8 0h2"/>',
 plus:'<path d="M4 12h16M12 4v16"/>'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[k]+'</svg>'}
$$('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=s=>String(s).replace(/^(\d+)\.(\d+)$/,'$1,$2');
const plural=(n,a,b,c)=>n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c;
const versions=n=>n+' '+plural(n,'комплектация','комплектации','комплектаций');
const models=n=>n+' '+plural(n,'модель','модели','моделей');
const img=(c,j=0)=>'assets/'+c.id+'-'+j+'.jpg';
const unique=a=>[...new Set(a)];
const list=[5,3,4,0,2,1,9,25,17,28,12,23,6,14,24,7,18,26,10,11,29,21,19,15,8,27,13,16,20,22].map(i=>CARS[i]);
const allVS=CARS.flatMap(c=>c.vs);
const getCar=vid=>CARS.find(c=>c.vs.some(v=>v.id===vid));
const getV=vid=>allVS.find(v=>v.id===vid);
const panel=$('#panel'),light=$('#lightbox');
const read=k=>{try{return JSON.parse(localStorage['zp1-'+k])}catch{return null}};
const save=(k,v)=>{try{localStorage['zp1-'+k]=JSON.stringify(v)}catch{}};
let fav=(read('fav')||[]).filter(i=>CARS[i]),cmp=(read('cmp')||[]).filter(getV);
let picks=read('picks')||{},slide=0,mode='all',filters={},query='',limit=9,view='',draft={},detail,variant,photo=0,diffs=false;
let compact=read('layout')===true;
const labels={all:'Все модели',stock:'В наличии',order:'Под заказ'};
const aliases={Zeekr:'зикр зигр зекр зиикр',Changan:'чанган чангань чинган чанганг changan chingan чанган uni юни',BYD:'бид бивиди бивайди байд биуайди bid','Li Auto':'ли авто лисян лисиан лисен lixiang лиссян лисиян',Xiaomi:'сяоми ксиаоми сяомий',XPeng:'экспенг икспенг сяопэн',Avatr:'аватр аватар'};
const normal=s=>s.toLowerCase().replace(/[\s\-·.]+/g,'').replace(/([0-9])х/g,'$1x').replace(/л(?=\d)/g,'l');
const nicknames=['','сил сеал','юни в юнив','л7','7х','су7','седан','икс','','9х','гт','дельфин долфин','чайка сигал','юань плюс атто 3','хан','сонг плюс','си лион','юни к юник','цс75','цс55','юни з','л6','л8','л9','мега','ю7','г6','г9','',''];
function matches(c,q){
 const words=q.trim().toLowerCase().replace(/би[ -]?вай[ -]?ди/g,'бид').split(/\s+/);
 const tokens=[c.name,c.year,...aliases[c.brand].split(' '),nicknames[c.id]].map(normal);
 return words.every(w=>tokens.some(token=>token.includes(normal(w))))
}
const options={brand:'Марка',body:'Кузов',type:'Двигатель',drive:'Привод',seats:'Количество мест',year:'Модельный год',power:'Мощность от',acc:'Разгон до 100 км/ч',range:'Пробег на электричестве по CLTC от'};
function choices(k){
 if(k==='brand'||k==='year')return unique(CARS.map(c=>c[k])).sort();
 if(k==='power')return ['150 л.с.','250 л.с.','400 л.с.','500 л.с.','700 л.с.'];
 if(k==='acc')return ['до 4 с','до 5 с','до 6 с','до 8 с'];
 if(k==='range')return ['200 км','400 км','500 км','600 км','700 км','800 км'];
 return unique(allVS.flatMap(v=>v[k])).sort()
}
function test(c,v,f){return Object.entries(f).every(([k,s])=>{
 if(!s)return true;
 if(k==='year'||k==='brand')return c[k]===s;
 if(k==='seats')return v.seats.includes(s);
 if(k==='range')return +v.range>=parseInt(s);
 if(k==='power')return v.hp>=parseInt(s);
 if(k==='acc')return v.acc&&+v.acc<=Number(s.split(' ')[1]);
 return v[k]===s
})}
function results(f=filters,tab=mode){
 return list.filter(c=>(tab==='all'||(tab==='stock')===c.stock)&&matches(c,query)).map(c=>[c,c.vs.filter(v=>test(c,v,f))]).filter(a=>a[1].length)
}
const selected=(c,vs=c.vs)=>vs.find(v=>v.id===picks[c.id]?.id)||((c.id===0||c.id===1||c.id===3)?vs.at(-1):vs[0]);
function status(c){return '<span class="status '+(c.stock?'stock':'order')+'">'+labels[c.stock?'stock':'order']+'</span>'}
const slides=[[0,'ZEEKR 001'],[1,'BYD SEAL'],[3,'LI AUTO L7']];
const finishes={};
function paintSet(i,prefix,ext,codes){
 const v=CARS[i].vs.at(-1);
 finishes[v.id]=codes.map(([file,cn])=>{
  const idx=v.paint.findIndex(c=>c[3]===cn);
  if(idx===-1)throw Error(cn);
  return {idx,src:'assets/'+prefix+file+ext,code:v.paint[idx][1][0],name:v.paint[idx][0]}
 })
}
paintSet(0,'color','.jpg',[[1,'驭光橙'],[0,'猎装绿'],[2,'晴天蓝'],[3,'极昼白'],[4,'镭射灰'],[5,'极夜黑']]);
paintSet(1,'byd','.webp',[[0,'亚特兰蒂斯灰'],[1,'迷迭灰'],[3,'玄空黑']]);
paintSet(3,'li','.png',[[31,'绿色特别版珍珠漆'],[32,'Baby Blue特别版珍珠漆'],[27,'白色珍珠漆'],[28,'银色金属漆'],[29,'灰色金属漆'],[30,'黑色金属漆']]);
function selectFinish(j){
 const v=CARS[slides[slide][0]].vs.at(-1),f=finishes[v.id][j];
 accents[v.id]={...accents[v.id],paint:f.idx};save('colors',accents);
 $$('.studio img').forEach(el=>el.src=f.src);
 $$('.finishes button').forEach((el,k)=>el.setAttribute('aria-pressed',j===k));
 $('.paintLabel').textContent=f.name;$('.mini[aria-pressed=true] img').src=f.src
}
function hero(){
 const [id,name]=slides[slide],c=CARS[id],v=c.vs.at(-1);
 const palette=finishes[v.id],paint=palette.find(x=>x.idx===colorsFor(v,'paint'))||palette[0];
 const specs=[[v.hp,'л.с.','Мощность'],[num(v.acc),'с','0–100 км/ч'],[v.range,'км',id===3?'Электроход CLTC':'Запас хода CLTC']];
 $('#feature').innerHTML='<div class="studio scene'+id+'"><img class="basecar" src="'+paint.src+'" alt=""><div class="typeMask"><h1>'+name+'</h1></div><img class="roof" alt="" src="'+paint.src+'"></div>'+
 '<section class="gauges" aria-label="Характеристики">'+specs.map(([n,unit,label])=>'<div><b>'+n+' <span>'+unit+'</span></b><small>'+label+'</small></div>').join('')+'</section>'+
 '<div class="finishes" aria-label="Цвет кузова">'+palette.map((x,j)=>'<button data-finish="'+j+'" style="--swatch:'+x.code+'" aria-pressed="'+(x===paint)+'" title="'+x.name+'" aria-label="'+x.name+'"></button>').join('')+'<span class="paintLabel">'+paint.name+'</span></div>'+
 '<div class="featureInfo">'+status(c)+'<span>'+v.name.replace('Обновл. ','')+'</span></div>'+
 '<button class="primary" data-open="'+v.id+'">Выбрать версию</button>';
 $('#progress').innerHTML=slides.map(([n],i)=>{
  const v=CARS[n].vs.at(-1),a=finishes[v.id],paint=a.find(x=>x.idx===colorsFor(v,'paint'))||a[0];
  return '<button data-slide="'+i+'" title="'+CARS[n].name+'" aria-label="'+CARS[n].name+'" aria-pressed="'+(slide===i)+'" class="mini m'+n+'"><img alt="" src="'+paint.src+'"></button>'
 }).join('')
}
function selectField(k,f){return '<label class="field '+(f[k]?'on':'')+'"><select data-key="'+k+'" aria-label="'+options[k]+'"><option value="">'+options[k]+'</option>'+choices(k).map(s=>'<option '+(f[k]===s?'selected':'')+'>'+s+'</option>').join('')+'</select>'+icon('down')+'</label>'}
function control(cmd,id,on,glyph,title){return '<button class="round '+(on?'on':'')+'" data-'+cmd+'="'+id+'" aria-pressed="'+on+'" title="'+title+'" aria-label="'+title+'">'+icon(glyph)+'</button>'}
const like=c=>control('fav',c.id,fav.includes(c.id),'heart',fav.includes(c.id)?'Убрать из избранного':'В избранное');
const compare=v=>control('cmp',v.id,cmp.includes(v.id),'chart',cmp.includes(v.id)?'Убрать из сравнения':'Сравнить комплектацию');
function card(c,vs){
 const v=selected(c,vs);
 return '<article class="card"><div class="cover"><img loading="lazy" decoding="async" src="'+img(c)+'" alt="'+c.name+'"></div><div class="cardText"><div class="titleline"><h3><button data-open="'+v.id+'">'+c.name+'</button></h3><div class="actions">'+compare(v)+like(c)+'</div></div><div class="brief"><span>'+c.year+'</span><span>'+v.type+'</span><span>'+v.drive+' привод</span><span>'+v.hp+(v.electricHP?' л.с. (эл.)':' л.с.')+'</span></div><div class="cardEnd"><strong>По запросу</strong>'+status(c)+'</div><small>'+versions(vs.length)+(vs.length<c.vs.length?' из '+c.vs.length:'')+'</small></div></article>'
}
function empty(head,sub,action='reset',title='Сбросить фильтры'){return '<div class="empty"><h3>'+head+'</h3><p>'+sub+'</p><button class="dark" data-action="'+action+'">'+title+'</button></div>'}
function render(){
 const rs=results();
 $('#tabs').innerHTML=Object.entries(labels).map(([k,l])=>'<button data-tab="'+k+'" aria-pressed="'+(mode===k)+'">'+l+' <span>'+results(filters,k).length+'</span></button>').join('');
 const total=Object.keys(filters).length;
 $('#filters').innerHTML=selectField('brand',filters)+'<button class="filterBtn" data-action="filters">'+icon('filter')+'Фильтры'+(total?' ('+total+')':'')+'</button><button class="switchView" data-action="layout" aria-label="'+(compact?'Плиткой':'Списком')+'" title="'+(compact?'Плиткой':'Списком')+'">'+icon(compact?'tiles':'list')+'</button>';
 $('#grid').classList.toggle('compact',compact);
 $('#active').innerHTML=(!total&&!query)?'':(query?'<button data-clear="query">'+esc(query)+' '+icon('close')+'</button>':'')+Object.entries(filters).map(([k,s])=>'<button data-clear="'+k+'">'+options[k]+' · '+s+icon('close')+'</button>').join('')+'<button data-action="reset">Сбросить всё</button>';
 $('#grid').innerHTML=rs.length?rs.slice(0,limit).map(a=>card(...a)).join(''):empty('Нет подходящих моделей','Уберите часть условий или посмотрите весь каталог.');
 $('#more').innerHTML=rs.length>limit?'<button data-action="more">Показать ещё '+Math.min(rs.length-limit,9)+' '+icon('down')+'</button><small>Показано '+limit+' из '+rs.length+'</small>':'';
 badges()
}
function badges(){$('#fc').textContent=fav.length||'';$('#cc').textContent=cmp.length||''}
function jump(){ $('#catalog').scrollIntoView({block:'start'}) }
function reset(tab='all'){mode=tab;query='';filters={};limit=9;render()}
function swipe(node,func){
 let start;node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 node.addEventListener('touchend',e=>{if(!start)return;let t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5)func(x<0?1:-1);start=null},{passive:true})
}
function move(n){slide=(slide+n+slides.length)%slides.length;hero()}
swipe($('.hero'),move);
const xBtn='<button class="dismiss" data-action="close" aria-label="Закрыть">'+icon('close')+'</button>';
function modal(type,title,html,wide=false){
 view=type;
 panel.className=type+(wide?' wide':'');
 panel.innerHTML='<div class="modalTop"><h2 id="panelTitle">'+title+'</h2>'+xBtn+'</div>'+html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0
}
function menu(){modal('menuPanel','Меню','<div class="list">'+['all','stock','order','brands','search','favs','compare'].map((k,i)=>'<button data-'+(i<3?'nav':'action')+'="'+k+'">'+(labels[k]||{brands:'Марки',search:'Поиск',favs:'Избранное',compare:'Сравнение'}[k])+icon('right')+'</button>').join('')+'</div>')}
function brands(){modal('brands','Марки','<div class="list">'+choices('brand').map(k=>'<button data-brand="'+k+'">'+k+'<small>'+models(CARS.filter(c=>c.brand===k).length)+'</small></button>').join('')+'</div>')}
function showFilters(){
 modal('filterPanel','Все фильтры','<div class="sets">'+Object.keys(options).map(k=>'<div><h3>'+options[k]+'</h3>'+choices(k).map(s=>'<button data-k="'+k+'" data-opt="'+s+'" aria-pressed="'+(draft[k]===s)+'">'+s+'</button>').join('')+'</div>').join('')+'</div><div class="apply"><button data-action="clearDraft">Сбросить</button><button class="primary" data-action="apply">Показать '+models(results(draft).length)+'</button></div>')
}
function search(){
 modal('searchPanel','Поиск по каталогу','<label class="searchBox">'+icon('search')+'<input autocomplete="off" type="search" aria-label="Марка или модель" placeholder="Марка или модель" value="'+esc(query)+'"></label><div id="found"></div>');
 const input=$('.searchBox input');input.focus();input.select();found()
}
function found(){
 const q=$('.searchBox input').value,rs=list.filter(c=>matches(c,q));
 $('#found').innerHTML=rs.length?'<button class="allFound" data-action="found">Показать '+models(rs.length)+icon('right')+'</button>'+rs.map(c=>'<button class="foundCar" data-open="'+selected(c).id+'"><img loading="lazy" src="'+img(c)+'" alt=""><span>'+c.name+'<small>'+c.year+' · '+versions(c.vs.length)+'</small></span>'+icon('go')+'</button>').join(''):'<p>Ничего не найдено. Проверьте марку или модель.</p>'
}
function favorites(){
 modal('favorites','Избранное',fav.length?'<div class="grid">'+fav.map(i=>card(CARS[i],CARS[i].vs)).join('')+'</div>':empty('Пока нет избранных моделей','Нажмите на сердце в карточке, чтобы сохранить автомобиль.','catalog','К каталогу'),true)
}
function studioView(){
 const row=finishes[detail.vs.at(-1).id];
 if(!row)return;
 const chosen=variant.paint[colorsFor(variant,'paint')][3];
 return row.find(o=>detail.vs.at(-1).paint[o.idx][3]===chosen)
}
function photoCount(){return detail.photos+(studioView()?1:0)}
function photoURL(i){
 const studio=studioView();
 if(studio&&i===0)return studio.src;
 return img(detail,i-(studio?1:0))
}
function gallery(){
 const c=detail;
 return '<div class="gallery"><div class="stage '+(studioView()&&!photo?'preview preview'+detail.id:'')+'"><button class="expand" data-action="zoom" aria-label="Увеличить фотографию"><img src="'+photoURL(photo)+'" alt="'+c.name+', фото '+(photo+1)+'">'+icon('expand')+'</button>'+arrows()+'</div><div class="thumbs">'+Array.from({length:photoCount()},(_,j)=>'<button data-photo="'+j+'" aria-pressed="'+(j===photo)+'" aria-label="Фото '+(j+1)+'"><img alt="" src="'+photoURL(j)+'"></button>').join('')+'</div><p>'+(studioView()&&!photo?'Пример окраски кузова. На других фото цвет может отличаться.':'На фото возможны другие цвета и оснащение.')+'</p></div>'
}
function arrows(){return '<button class="prev" data-pic="-1" aria-label="Предыдущее фото">'+icon('left')+'</button><button class="next" data-pic="1" aria-label="Следующее фото">'+icon('right')+'</button>'}
function zoom(){
 light.innerHTML=xBtn+'<img src="'+photoURL(photo)+'" alt="'+detail.name+'">'+arrows()+'<span>'+(photo+1)+' / '+photoCount()+'</span>';
 if(!light.open)light.showModal()
}
function changePhoto(p){
 photo=(p+photoCount())%photoCount();
 $('.gallery').outerHTML=gallery();swipe($('.stage'),n=>changePhoto(photo+n));
 if(light.open)zoom()
}
swipe(light,n=>changePhoto(photo+n));
function versionsSelect(c,v,attr){
 return '<label class="field version"><select '+attr+' aria-label="Комплектация '+c.name+'">'+c.vs.map(x=>'<option value="'+x.id+'" '+(v.id===x.id?'selected':'')+'>'+x.name+'</option>').join('')+'</select>'+icon('down')+'</label>'
}
const accents=read('colors')||{};
function colorsFor(v,k){return accents[v.id]?.[k]??(k==='paint'&&finishes[v.id]?finishes[v.id][0].idx:0)}
function palette(k){
 const a=variant[k],idx=colorsFor(variant,k);
 const name=k==='paint'?'Кузов':'Салон';
 return '<div class="palette" id="'+k+'"><div><b>'+name+'</b><span>'+a[idx][0]+(a[idx][2]?' · опция':'')+'</span></div><div class="swatches">'+a.map(([n,hex,o,cn],j)=>{
 const color=hex.length===1?hex[0]:'linear-gradient(135deg,'+hex[0]+' 49.5%,'+hex.at(-1)+' 50%)';
 return '<button data-paint="'+k+'" data-idx="'+j+'" aria-pressed="'+(idx===j)+'" aria-label="'+name+' · '+n+(o?' · опция':'')+'" title="'+n+' · '+cn+(o?' · опция':'')+'"><i style="background:'+color+'"></i></button>'
 }).join('')+'</div></div>'
}
function showVal(s){
 if(!s)return '—';
 return s.split('|').map(x=>{
 if(x==='●')return 'Есть';
 if(x==='○')return 'Опция';
 let value=esc(num(x.replace(/^●/,'')));
 if(/^○/.test(value))return value.slice(1)+' <em>опция</em>';
 return value.replaceAll('●',' ✓').replaceAll('○',' (опция)').replace(/(Сзади|Пассажир)\s*-/g,'$1 — нет')
 }).join(' · ')
}
function summary(v){
 const vals=[[v.hp+' л.с.',v.electricHP?'Электромоторы':'Мощность'],[v.drive,'Привод'],[v.acc?num(v.acc)+' с':v.speed+' км/ч',v.acc?'0–100 км/ч':'Макс. скорость'],[v.range?v.range+' км':v.spec[0][20]||v.spec[4][0],v.range?'Электро · CLTC':'Трансмиссия']];
 return '<div class="summary">'+vals.map(([a,b])=>'<div><b>'+a+'</b><small>'+b+'</small></div>').join('')+'</div>'
}
function specs(v){
 return FIELDS.map(([g,keys],i)=>!v.spec[i]?'':'<details '+(!i?'open':'')+'><summary>'+g+icon('down')+'</summary><dl>'+Object.entries(v.spec[i]).map(([j,s])=>'<div><dt>'+keys[j]+'</dt><dd>'+showVal(s)+'</dd></div>').join('')+'</dl></details>').join('')
}
function versionList(c,v){
 const blocks=c.vs.map(x=>{
 const detail=[x.type,x.drive+' привод',x.hp+' л.с.'+(x.electricHP?' (эл.)':''),x.range?x.range+' км CLTC':null].filter(Boolean).join(' · ');
 return '<div class="vrow '+(x===v?'chosen':'')+'"><button data-version="'+x.id+'"><strong>'+x.name+'</strong><span>'+detail+'</span></button>'+compare(x)+'</div>'
 }).join('');
 return '<section class="versionList"><div class="heading"><h2>Комплектации</h2><button class="compareLink" data-action="compare">'+icon('chart')+' Сравнение <span class="count">'+cmp.length+'</span></button></div><p>'+(c.vs.some(x=>x.type==='Гибрид')?'Для гибридов указан пробег на электричестве по CLTC.':'')+'</p><div>'+blocks+'</div></section>'
}
function showCar(id){
 const c=detail=getCar(id),v=variant=getV(id);
 photo=0;
 modal('detail',c.name,'<div class="intro">'+status(c)+'<span>'+c.year+' · Китай · '+v.body+' · '+v.type+'</span></div><div class="product">'+gallery()+'<section class="config"><div class="cost"><strong>По запросу</strong><div class="actions">'+compare(v)+like(c)+'</div></div><h3>Комплектация <button data-action="versions">Все версии ('+c.vs.length+') '+icon('down')+'</button></h3>'+versionsSelect(c,v,'id="choose"')+summary(v)+palette('paint')+palette('inside')+'<button class="dark" data-action="specs">Характеристики '+icon('down')+'</button></section></div><section id="specs"><h2>Характеристики</h2><p>Обозначение в Китае <span lang="zh">'+v.original+'</span></p><label class="searchBox">'+icon('search')+'<input id="specSearch" type="search" aria-label="Найти характеристику" placeholder="Найти характеристику"></label><div class="details">'+specs(v)+'</div><p id="noRows" hidden>Характеристика не найдена</p><p class="note">Источник данных — AutoHome, КНР.'+(v.id==='77104'?' Пробег и разгон — CarNewsChina.':'')+' Указаны опубликованные параметры выбранной версии. Гарантия и онлайн-сервисы относятся к рынку Китая. Цвета на экране приблизительные. Статус наличия относится к модели.</p></section>'+versionList(c,v),true);
 swipe($('.stage'),n=>changePhoto(photo+n))
}
function searchSpecs(q){
 let count=0; q=q.toLowerCase().trim().replaceAll('ё','е');
 $$('.details details').forEach((el,i)=>{
 const whole=el.querySelector('summary').textContent.toLowerCase().replaceAll('ё','е').includes(q);
 const rows=[...el.querySelectorAll('dl>div')];
 rows.forEach(r=>r.hidden=!whole&&!r.textContent.toLowerCase().replaceAll('ё','е').includes(q));
 el.hidden=rows.every(r=>r.hidden);
 el.open=q?!el.hidden:!i;if(!el.hidden)count++
 });
 $('#noRows').hidden=!!count
}
function comparison(){
 const vs=cmp.map(getV),cars=cmp.map(getCar);
 if(!cmp.length){modal('comparison','Сравнение',empty('Добавьте комплектации','Выберите значок сравнения у нужных машин. Можно сравнить до четырёх версий одной или разных моделей.','catalog','К каталогу'));return}
 let colors=['paint','inside'].map((k,j)=>{
 const names=vs.map(v=>v[k][colorsFor(v,k)][0]);
 return diffs&&unique(names).length===1?'':'<tr><th>'+(j?'Отделка салона':'Цвет кузова')+'</th>'+names.map(s=>'<td>'+s+'</td>').join('')+'</tr>'
 }).join('');
 let parts=FIELDS.map(([g,ks],i)=>{
 const rows=ks.map((k,j)=>{
 let a=vs.map(v=>v.spec[i]?.[j]);
 if(!a.some(Boolean)||(diffs&&unique(a).length===1))return '';
 return '<tr><th scope="row">'+k+'</th>'+a.map(x=>'<td>'+showVal(x)+'</td>').join('')+'</tr>'
 }).join('');
 return rows?'<tbody><tr><th colspan="'+(1+cmp.length)+'">'+g+'</th></tr>'+rows+'</tbody>':''
 }).join('');
 modal('comparison','Сравнение','<div class="compareBar"><label><input id="diffs" type="checkbox" '+(diffs?'checked':'')+' '+(cmp.length<2?'disabled':'')+'> Только различия</label><button data-action="catalog">'+icon('plus')+' К каталогу</button></div><div class="scrollTable"><table><thead><tr><th>Комплектации<br>'+vs.length+' из 4</th>'+cars.map((c,i)=>'<th><button data-cmp="'+vs[i].id+'" class="remove" aria-label="Убрать '+c.name+'">'+icon('close')+'</button><button data-open="'+vs[i].id+'"><img alt="" src="'+img(c)+'">'+c.name+'</button>'+versionsSelect(c,vs[i],'data-switch="'+i+'"')+'</th>').join('')+'</tr></thead><tbody><tr><th>Цена</th>'+cars.map(()=>'<td>По запросу</td>').join('')+'</tr>'+colors+'</tbody>'+parts+'</table></div>',true)
}
function refresh(){
 const top=panel.scrollTop;render();
 if(view==='favorites')favorites();
 if(view==='comparison')comparison();
 if(view==='detail'){
  $('.cost .actions').innerHTML=compare(variant)+like(detail);
  $('.versionList').outerHTML=versionList(detail,variant)
 }
 panel.scrollTop=top
}
let timer;
function notify(msg){
 const dst=panel.open?panel:document.body;
 let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status')}dst.append(el);el.textContent=msg;el.classList.add('visible');
 clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('visible'),1900)
}
function choose(c,v,changes={}){
 picks[c.id]={...(picks[c.id]?.id===v.id?picks[c.id]:{}),id:v.id,...changes};save('picks',picks)
}
function filterValue(f,k,s){if(!s||s===f[k])delete f[k];else f[k]=s}
document.addEventListener('change',e=>{
 const t=e.target,d=t.dataset;
 if(d.key){filterValue(filters,d.key,t.value);limit=9;render()}
 if(t.id==='choose'){const top=panel.scrollTop,j=photo;choose(detail,getV(t.value));render();showCar(t.value);changePhoto(j);panel.scrollTop=top;$('#choose').focus({preventScroll:true})}
 if(t.id==='diffs'){diffs=t.checked;comparison()}
 if(d.switch!==undefined){
 if(cmp.includes(t.value)){t.value=cmp[+d.switch];notify('Эта версия уже в сравнении');return}
 cmp[+d.switch]=t.value;save('cmp',cmp);render();comparison()
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='specSearch')searchSpecs(e.target.value);
 else if(view==='searchPanel')found()
});
function closePanel(){if(panel.open)panel.close();view=''}
function action(a){
 switch(a){
 case 'close':if(light.open)light.close();else closePanel();break;
 case 'zoom':zoom();break;
 case 'menu':menu();break;
 case 'layout':compact=!compact;save('layout',compact);render();break;
 case 'top':window.scrollTo(0,0);break;
 case 'catalog':closePanel();jump();break;
 case 'brands':brands();break;
 case 'favs':favorites();break;
 case 'compare':comparison();break;
 case 'search':search();break;
 case 'more':limit+=9;render();break;
 case 'reset':reset();break;
 case 'filters':draft={...filters};showFilters();break;
 case 'clearDraft':draft={};showFilters();break;
 case 'apply':filters={...draft};limit=9;closePanel();render();jump();break;
 case 'found':{const q=$('.searchBox input').value.trim();closePanel();reset();query=q;render();jump();break}
 case 'versions':$('.versionList').scrollIntoView();break;
 case 'specs':$('#specs').scrollIntoView();break
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 const d=btn.dataset;
 if(d.action)action(d.action);
 if(d.finish!==undefined){selectFinish(+d.finish)}
 if(d.move)move(+d.move);
 if(d.slide){slide=+d.slide;hero();if(e.detail===0)$('#progress [aria-pressed=true]').focus({preventScroll:true})}
 if(d.nav){closePanel();reset(d.nav);jump()}
 if(d.tab){mode=d.tab;limit=9;render()}
 if(d.clear){if(d.clear==='query')query='';else delete filters[d.clear];limit=9;render()}
 if(d.brand){closePanel();reset();filters.brand=d.brand;render();jump()}
 if(d.k){const y=panel.scrollTop;filterValue(draft,d.k,d.opt);showFilters();panel.scrollTop=y}
 if(d.open){choose(getCar(d.open),getV(d.open));render();showCar(d.open)}
 if(d.version){choose(detail,getV(d.version));render();showCar(d.version)}
 if(d.photo)changePhoto(+d.photo);
 if(d.pic)changePhoto(photo+(+d.pic));
 if(d.paint){accents[variant.id]={...accents[variant.id],[d.paint]:+d.idx};save('colors',accents);$('#'+d.paint).outerHTML=palette(d.paint);if(d.paint==='paint'){changePhoto(0);hero()}}
 if(d.fav){
 const id=+d.fav;
 fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];save('fav',fav);refresh()
 }
 if(d.cmp){
 const id=d.cmp,add=!cmp.includes(id);
 if(add&&cmp.length===4){notify('Можно сравнить до четырёх комплектаций');return}
 cmp=add?[...cmp,id]:cmp.filter(x=>x!==id);if(cmp.length<2)diffs=false;
 save('cmp',cmp);refresh();if(add)notify('Добавлено в сравнение · '+cmp.length+' из 4')
 }
});
document.addEventListener('keydown',e=>{
 if(view==='searchPanel'&&e.key==='Enter'&&e.target.matches('input')&&$('.allFound')){e.preventDefault();action('found');return}
 if(e.target.closest('select,input'))return;
 const n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(n){if(view==='detail')changePhoto(photo+n);else if(!panel.open&&window.scrollY<200)move(n)}
});
for(const el of [panel,light]){
 el.addEventListener('click',e=>{
 const r=el.getBoundingClientRect();
 if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()
 })
}
panel.addEventListener('close',()=>{if(!panel.open){view='';panel.innerHTML=''}});
hero();render();
