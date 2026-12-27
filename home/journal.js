'use strict';
const journal=(()=>{
 const monitor=$('computer'),shade=$('jShade'),box=$('jBox'),area=$('jContent'),bar=$('jActions'),status=$('statusText');
 const title=$('essayTitle'),place=$('place'),date=$('dateWritten'),body=$('prose');
 const fields={title,date,body},photoLimit=3;
 const stores=new Map(),snapshots=new Map(),pending=new Set();
 let store,doc,initialDate,origin,onBack,returnFocus,skip=false,down=null,failed=false,conflict=false;
 const photos=catalogNames.board;
 function el(tag,cls='',txt=''){const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n}
 function btn(label,fn,cls=''){
  const n=el('button',cls,label);n.type='button';n.onclick=fn;return n
 }
 function action(label,fn,cls){const n=btn(label,fn,cls);bar.append(n);return n}
 function picture(id,size=360){
  const c=el('canvas');c.width=c.height=size;c.setAttribute('role','img');c.setAttribute('aria-label',photos[id]);
  drawAsset(c.getContext('2d'),'board',id,0,0,size);return c
 }
 function today(){
  const t=new Date();return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')
 }
 function newDoc(){
  return {id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),edit:{title:'',place:'',stops:[],date:today(),body:'',pics:[]},saved:null}
 }
 function key(){return 'journal.v1.'+kid}
 function read(){
  if(!pending.has(kid)){
   let data;
   try{
    const raw=(journalStops.linked||localStorage).getItem(key());
    data=JSON.parse(raw);snapshots.set(kid,raw)
   }catch{}
   stores.set(kid,Array.isArray(data?.docs)?data:{docs:[],active:null})
  }
  store=stores.get(kid);prepareShelf(store);failed=pending.has(kid)
 }
 function write(){
  conflict=false;
  try{
   // Do not overwrite another window's more recent copy.
   const raw=(journalStops.linked||localStorage).getItem(key());
   conflict=snapshots.get(kid)!==raw;
   if(conflict){failed=true;pending.add(kid);return false}
   const next=JSON.stringify(store);
   if(raw!==next)(journalStops.linked||localStorage).setItem(key(),next);
   snapshots.set(kid,next);pending.delete(kid);failed=false
  }catch{failed=true;pending.add(kid)}
  return !failed
 }
 function dateLabel(){
  $('koDate').textContent=date.value?date.value.split('-').join('. ')+'.':'작성 날짜'
 }
 function different(d){return JSON.stringify(d.edit)!==JSON.stringify(d.draft||d.saved)}
 function hasContent(d){
  return !!(d.title.trim()||d.place.trim()||d.body.trim()||d.pics.length||d.date!==initialDate)
 }
 function dirty(){
  return doc.saved||doc.draft?different(doc):hasContent(doc.edit)
 }
 function say(msg,error=false){status.textContent=msg;status.classList.toggle('error',error)}
 function info(){
  dateLabel();const exists=store.docs.includes(doc);
  say(failed?(conflict?'다른 창에서 변경됨 · 미리 보기에서 내려받으세요':'저장 실패 · 미리 보기에서 내려받으세요'):!exists?'새 글':different(doc)?'작성 중':doc.draft?'내 글에 임시 저장됨':'책장에 저장됨',failed);
  $('lengthNote').textContent=Array.from(body.value).length.toLocaleString('ko-KR')+'자'
 }
 function update(){
  const d=doc.edit;
  store.docs=store.docs.filter(x=>x.id!==doc.id);
  if(doc.saved||doc.draft||hasContent(d))store.docs.unshift(doc);
  store.active=store.docs.includes(doc)?doc.id:null;write();info()
 }
 function placeLabel(){
  const text=doc.edit.place;
  $('placeLabel').textContent=text||'여행지 고르기';
  place.title=text||'여행지 고르기';
  place.setAttribute('aria-label',text?'여행지 바꾸기, '+text:'여행지 고르기');
  place.classList.toggle('picked',!!text)
 }
 function choosePlaces(){
  pickByCountry(false)
 }
 place.onclick=choosePlaces;
 function choose(){pickByCountry(true)}
 function flag(code){
  const mark=el('span','countryFlag',/^[A-Z]{2}$/.test(code)
   ?String.fromCodePoint(...Array.from(code,c=>127397+c.charCodeAt(0))):code);
  mark.setAttribute('aria-hidden','true');return mark
 }
 function pickByCountry(photo){
  const {catalog,visited,title:stopTitle,label,thumbnail,linked,origin,album,land}=journalStops;
  const entry=doc.edit,available=photo?album():visited();
  const unit=photo?'장':'곳',kind=photo?'photos':'locations',heading=photo?'여행 사진 고르기':'여행지 고르기';
  const country=id=>photo?origin(id):catalog[id].country;
  const name=id=>photo?photos[id]:stopTitle(id);
  const groups=new Map();
  for(const id of available){
   const code=country(id);
   if(!groups.has(code))groups.set(code,[]);
   groups.get(code).push(id)
  }
  const current=photo?entry.pics:entry.stops||available.filter(id=>catalog[id].name===entry.place);
  // A document from the previous practice version can contain a photo
  // missing from the player's album. Keep it until explicitly removed.
  const chosen=[...new Set(current.filter(id=>photo?photos[id]:available.includes(id)))];
  const cards=new Map(),options=new Map(),summary=el('span','locationSummary');
  let changed=false,scroll=0,query='';
  popup(kind,heading);
  const header=$('jLabel');
  const clear=action('모두 해제',()=>{chosen.length=0;changed=true;refresh()});
  const apply=action('적용',()=>{
   if(changed){
    if(photo){entry.pics=chosen.slice();paintStack()}
    else{entry.stops=chosen.slice();entry.place=label(chosen);placeLabel()}
    update()
   }
   closePopup()
  },'jGold');
  bar.prepend(summary);summary.setAttribute('aria-live','polite');
  function refresh(){
   for(const [id,n] of options){
    const rank=chosen.indexOf(id);
    n.setAttribute('aria-pressed',rank>=0);
    n.setAttribute('aria-label',name(id)+(rank>=0?', '+(rank+1)+'번째 선택':''));
    n.lastElementChild.hidden=rank<0;
    n.lastElementChild.textContent=rank<0?'':rank+1
   }
   for(const [code,n] of cards){
    const count=chosen.filter(id=>country(id)===code).length;
    n.classList.toggle('hasChoice',count>0);
    n.querySelector('small').textContent=(photo?'사진 ':'여행지 ')+groups.get(code).length+unit+(count?' · '+count+unit+' 선택':'')
   }
   const oldText=!photo&&!changed&&entry.place;
   clear.disabled=!chosen.length&&!oldText;
   apply.textContent=chosen.length?chosen.length+unit+' 적용':'적용';
   summary.textContent=photo?(chosen.length?'선택 '+chosen.length+' / '+photoLimit+'장':'사진은 최대 '+photoLimit+'장까지 골라요.')
    :chosen.length?label(chosen):oldText||'선택한 여행지가 없어요.'
  }
  function countries(focusCode){
   options.clear();cards.clear();area.replaceChildren();
   box.dataset.view=photo?'photoCountries':'placeCountries';
   header.replaceChildren(journalArt.icon(photo?'folder':'pin'),el('span','',heading));
   const hint=el('p','locationHint',(linked?'':'연습용 기록이에요. ')+'먼저 나라를 골라 주세요.');
   const list=el('div','countryList');
   area.append(hint);
   if(!groups.size){
    const empty=el('div','empty',photo?'여행 중에 찍은 사진이 여기에 모여요.':'여행을 떠나면 다녀온 장소가 여기에 표시돼요.');
    empty.prepend(journalArt.icon(photo?'folder':'pin'));area.replaceChildren(empty);
    refresh();return
   }
   const codes=[...groups.keys()].sort((a,b)=>land(a).localeCompare(land(b),'ko'));
   if(codes.length>8){
    const search=el('input','countrySearch');search.type='search';search.value=query;
    search.placeholder='나라 이름 찾기';search.setAttribute('aria-label',search.placeholder);
    const none=el('p','noCountries','찾는 나라가 없어요.');
    function filter(){
     query=search.value;
     let found=false;
     for(const [code,n] of cards){
      n.hidden=!land(code).includes(query.trim());
      if(!n.hidden)found=true
     }
     none.hidden=found
    }
    search.oninput=filter;area.append(search,none);
    list.sync=filter
   }
   for(const code of codes){
    const n=btn('',()=>{scroll=area.scrollTop;items(code)},'countryChoice');
    n.dataset.country=code;
    const text=el('span','countryName');text.append(el('strong','',land(code)),el('small'));
    n.append(flag(code),text,el('i','ticketEnd'));
    list.append(n);cards.set(code,n)
   }
   area.append(list);list.sync?.();refresh();area.scrollTop=scroll;
   if(focusCode)cards.get(focusCode).focus({preventScroll:true})
  }
  function items(code){
   cards.clear();options.clear();area.replaceChildren();
   box.dataset.view=kind;
   const backBtn=btn('‹ 나라 목록',()=>countries(code),'backCountries');
   header.replaceChildren(backBtn,flag(code),el('span','currentLand',land(code)));
   const grid=el('div',photo?'picker':'locationGrid');
   area.append(grid);
   for(const id of groups.get(code)){
    const n=btn('',()=>{
     const index=chosen.indexOf(id);
     if(index!==-1)chosen.splice(index,1);
     else if(photo&&chosen.length>=photoLimit){summary.textContent='먼저 사진 한 장을 빼 주세요.';return}
     else chosen.push(id);
     changed=true;refresh()
    },photo?'pick':'locationOption');
    if(photo){
     n.dataset.photo=id;n.append(picture(id,224))
    }else{
     n.dataset.stop=id;
     const view=el('div','locationView'),src=thumbnail(id);
     if(src){
      const scene=el('img');scene.alt='';scene.loading='lazy';scene.decoding='async';
      scene.onerror=()=>scene.replaceWith(journalArt.icon('pin'));
      scene.src=src;view.append(scene)
     }else view.append(journalArt.icon('pin'));
     n.append(view)
    }
    n.append(el('span','',photo?photos[id]:catalog[id].name),el('b'));
    grid.append(n);options.set(id,n)
   }
   refresh();area.scrollTop=0;backBtn.focus({preventScroll:true})
  }
  countries()
 }
 function paintStack(){
  const ids=doc.edit.pics,stack=$('photoStack');stack.replaceChildren();
  const cards=ids.length?ids:[3,13,null];
  cards.forEach((id,i)=>{
   const card=el('span','instant');
   card.append(id==null?journalArt.camera():picture(id),el('span','legend',id==null?'여행 사진':photos[id]));
   stack.prepend(card)
  });
  if(!ids.length)stack.append(stack.firstElementChild);
  $('photoNum').textContent=ids.length+' / '+photoLimit;
  $('albumOpen').firstElementChild.textContent=ids.length?'사진 바꾸기':'사진 고르기'
 }
 function load(d){
  doc=d||newDoc();initialDate=d?today():doc.edit.date;
  for(const [k,n] of Object.entries(fields)){n.value=doc.edit[k];n.scrollTop=0;n.scrollLeft=0}
  placeLabel();paintStack();info()
 }
 function save(){
  if(!title.value.trim()||!body.value.trim()){
   const missing=!title.value.trim()?title:body;
   say(missing===title?'제목을 먼저 써 주세요.':'내용을 먼저 써 주세요.',true);missing.focus();return
  }
  saveToShelf()
 }
 function saveToShelf(next){
  if(!commit(false)){
   if(!shade.hidden)closePopup();
   return
  }
  const finish=()=>{
   closePopup();
   if(next)next()
  };
  popup('stored','책장에 보관했어요.',finish);
  const badge=el('span','storedBook');
  badge.setAttribute('aria-hidden','true');
  badge.append(journalArt.icon('book'));
  area.append(badge);
  const ok=action('확인',finish,'jGold');
  ok.id='storedOK';
  ok.focus({preventScroll:true})
 }
 function copyDraft(d){const copy={...d,pics:[...d.pics]};if(d.stops)copy.stops=[...d.stops];return copy}
 function commit(partial){
  const old={saved:doc.saved,savedAt:doc.savedAt,draft:doc.draft,firstStoredAt:doc.firstStoredAt,binding:doc.binding};
  const previousFront=store.frontId;
  if(partial)doc.draft=copyDraft(doc.edit);
  else{
   // Revisions keep their original position and are never a new volume.
   const now=Date.now();
   if(!doc.saved){
    store.frontId=doc.id;
    doc.binding=store.docs.reduce((max,d)=>d.saved?Math.max(max,d.binding+1):max,0)
   }
   doc.firstStoredAt??=doc.savedAt??now;
   doc.savedAt=now;doc.saved=copyDraft(doc.edit);delete doc.draft
  }
  update();
  if(failed){Object.assign(doc,old);store.frontId=previousFront;info();return false}
  return true
 }
 function discard(){
  // Drop only this draft. An edit of a saved document restores its last
  // confirmed text, date and photo selection, including their order.
  const id=doc.id,previous=store;
  let raw;
  try{raw=(journalStops.linked||localStorage).getItem(key())}catch{raw=undefined}
  if(raw===undefined){
   // No storage access: never claim a previously persisted draft was erased.
   if(snapshots.get(kid)!=null)return false;
   raw=null
  }
  let latest;
  try{latest=raw?JSON.parse(raw):{docs:[]}}catch{return false}
  if(!Array.isArray(latest?.docs))return false;
  const prior=snapshots.get(kid);
  const ours=prior?JSON.parse(prior).docs.find(d=>d.id===id):null;
  const target=latest.docs.find(d=>d.id===id);
  // Preserve newer edits from another tab, even if it edited the same file.
  if(target&&JSON.stringify(target)===JSON.stringify(ours)){
   const original=target.draft||target.saved;
   if(original)target.edit=copyDraft(original);
   else latest.docs=latest.docs.filter(d=>d!==target);
   if(latest.active===id)latest.active=null;
   store=latest;snapshots.set(kid,raw);
   if(!write()){store=previous;snapshots.set(kid,prior);return false}
  }
  pending.delete(kid);read();return true
 }
 function transition(next){
  if(!dirty()){next();return}
  const partial=!doc.edit.title.trim()||!doc.edit.body.trim();
  popup('unsaved','기행문 저장');
  const row=el('div','saveQuestion'),copy=el('div');
  const question=partial?'내 글에 임시 저장할까요?':'책장에 저장할까요?';
  const detail=doc.saved||doc.draft?'저장하지 않으면 마지막으로 저장한 내용이 남아요.':'저장하지 않으면 쓰던 글이 사라져요.';
  copy.append(el('strong','',question),el('p','',detail));
  row.append(journalArt.icon(partial?'folder':'book'),copy);area.append(row);
  action('계속 쓰기',closePopup).id='keepWriting';
  action('저장 안 함',()=>{
   if(discard()){closePopup();next()}
   else copy.lastChild.textContent='글을 지우지 못했어요. 다시 시도해 주세요.'
  },'danger').id='discardDraft';
  action(partial?'임시 저장':'저장하기',()=>{
   if(!partial){saveToShelf(next);return}
   closePopup();
   if(commit(true))next()
  },'jGold').id='saveAndGo'
 }
 function switchDoc(d){
  if(!shade.hidden)closePopup();
  if(d===doc)return;
  transition(()=>load(d&&store.docs.find(item=>item.id===d.id)))
 }
 for(const [k,n] of Object.entries(fields)){
  n.addEventListener('input',()=>{doc.edit[k]=n.value;update()});
  n.addEventListener('change',()=>{if(doc.edit[k]!==n.value){doc.edit[k]=n.value;update()}})
 }
 function open(which){
  if(which==='book'){library.show();return}
  origin=which;read();change('journal');$('game').inert=true;
  document.body.classList.add('atComputer');skip=true;monitor.hidden=which!=='pc';sizeView();
  load();
  $('pcOff').focus({preventScroll:true})
 }
 function leave(){
  if(origin==='pc')transition(exitComputer);
  else exitComputer()
 }
 function exitComputer(){
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  if(origin==='pc'){
   doc=null;
   for(const n of Object.values(fields))n.value='';
   $('photoStack').replaceChildren();$('placeLabel').textContent='여행지 고르기';place.title=''
  }
  area.replaceChildren();bar.replaceChildren();
  monitor.hidden=true;shade.hidden=true;monitor.inert=false;$('game').inert=false;
  document.body.classList.remove('atComputer','typing');onBack=null;play()
 }
 function closePopup(){
  shade.hidden=true;monitor.inert=false;onBack=null;skip=true;
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  if(origin==='pc')info()
 }
 function back(){
  if(!shade.hidden){onBack();return}
  if(document.body.classList.contains('typing')){document.activeElement.blur();return}
  leave()
 }
 function popup(kind,label,go=closePopup){
  if(shade.hidden)returnFocus=document.activeElement;
  bar.hidden=false;onBack=go;box.dataset.view=kind;$('jLabel').textContent=label;
  area.replaceChildren();bar.replaceChildren();area.scrollTop=0;
  monitor.inert=true;shade.hidden=false;$('jBack').focus({preventScroll:true});
  sizeView()
 }
 const questions=[
 '도미 모양 빵 안에는 무엇이 들어 있었나요?','주먹밥을 한 입 베어 물었을 때 어떤 맛이 났나요?','멜론빵의 겉과 속은 어떻게 달랐나요?',
 '도쿄 타워 주변의 하늘과 불빛은 어떤 색이었나요?','도쿄 타워 모형을 어디에 놓고 싶었나요?','타코야키를 만드는 모습을 어떻게 설명하고 싶나요?',
 '사과사탕의 겉과 속은 어떻게 달랐나요?','부채에는 어떤 무늬가 있었나요?','오층탑을 아래에서 올려다보니 어떤 느낌이 들었나요?',
 '말차의 빛깔과 맛을 친구에게 어떻게 설명할까요?','화과자는 어떤 꽃을 닮았나요?','금붕어를 잡을 때 가장 어려웠던 점은 무엇이었나요?',
 '버스 창밖으로 무엇이 지나갔나요?','후지산을 처음 봤을 때 무슨 생각이 들었나요?','후지산 모형을 볼 때마다 어떤 장면이 떠오를까요?','복주머니에는 무엇을 넣고 싶나요?','집으로 돌아오는 버스에서 창밖을 보며 어떤 생각을 했나요?'
 ];
 Object.assign(questions,{
  17:'낙타 등에 올라타 보니 사막이 어떻게 보였나요?',
  18:'피라미드 안에서 길을 찾을 때 무엇이 도움이 되었나요?',
  25:'손에 든 모형과 기자에서 본 피라미드는 어떤 점이 닮았나요?',
  26:'파누스에 불을 켜면 방 안에 어떤 무늬가 생길까요?',
  27:'유리 향수병 모양을 친구에게 어떻게 설명하고 싶나요?',
  28:'코샤리에 들어 있는 재료 중 가장 기억에 남는 것은 무엇인가요?',
  29:'등불 골목에서 바닥에 비친 두 무늬는 어떻게 달랐나요?',
  30:'화덕에서 갓 꺼낸 빵은 어떤 모양이었나요?',
  31:'사탕수수가 달콤한 주스가 되기까지 어떤 과정을 거쳤나요?',
  32:'민트차를 마시며 바라본 카이로 광장의 모습은 어땠나요?',
  33:'엽서 속 광장에서 가장 먼저 눈에 들어온 것은 무엇인가요?',
  34:'시장 엽서를 친구에게 보낸다면 어떤 이야기를 적고 싶나요?',
  35:'피라미드 엽서를 고른 까닭은 무엇인가요?',
  36:'펠루카에서 바라본 나일강은 어떤 빛깔이었나요?',
  37:'강가 벤치에 앉았을 때 어떤 소리가 들렸을까요?',
  38:'동상과 똑같은 자세를 지어 보니 어떤 기분이었나요?',
  39:'택시 창밖으로 보인 카이로 건물은 어떤 모습이었나요?',
  40:'시장으로 가는 택시에서 무엇을 보았나요?',
  41:'택시 창문 너머로 피라미드를 처음 보았을 때 어떤 생각이 들었나요?',
  42:'카이로 도심으로 가는 버스에서 본 풍경을 떠올려 보세요.',
  43:'공항으로 돌아가는 버스에서 어떤 장면이 생각났나요?',
  44:'시장까지 가는 동안 지하철 노선도에서 무엇을 찾았나요?',
  45:'지하철 안에서 보이는 풍경은 버스 창밖과 어떻게 달랐나요?'
 });
 for(let i=19;i<=24;i++)questions[i]='파피루스에 찍은 세 가지 상형문자는 각각 무엇을 닮았나요?';
 function inspire(){
  popup('ideas','글감 떠올리기');
  const ideas=[
   ['여정','어디로 떠났나요? 그곳에 어떻게 갔나요?'],
   ['견문','직접 보고 듣고 해 본 것 중 무엇이 가장 기억에 남나요?'],
   ['감상','여행을 마치고 새롭게 알거나 느낀 점은 무엇인가요?']
  ];
  for(const id of doc.edit.pics)ideas.push([photos[id],questions[id],id]);
  for(const [tag,q,id] of ideas){
   const n=el('div','promptRow');
   if(id!=null)n.append(picture(id,128));
   const copy=el('div');copy.append(el('b','',tag),el('p','',q));n.append(copy);area.append(n)
  }
  action('이어서 쓰기',()=>{closePopup();body.focus()},'jGold')
 }
 function openFolder(){
  popup('files','내 글');
  if(!store.docs.length)area.append(el('p','empty','저장한 기행문과 임시 글을 여기에서 열 수 있어요.'));
  for(const d of store.docs){
   const row=el('div','entryRow'),open=btn('',()=>switchDoc(d),'fileRow');
   open.append(d.edit.pics.length?picture(d.edit.pics[0],120):journalArt.icon('pen'));
   const copy=el('span');copy.append(el('strong','',d.edit.title.trim()||'제목 없는 글'),el('small','',[d.edit.date,d.edit.place.trim(),different(d)?(d.saved?'수정 중':'작성 중'):d.draft?'임시 저장':'책장에 저장됨'].filter(Boolean).join('  ·  ')));
   open.append(copy);row.append(open,btn('삭제',()=>remove(d),'danger'));area.append(row)
  }
  action('＋ 새 글',()=>switchDoc(),'jGold')
 }
 function remove(d){
  popup('confirm','글 삭제',openFolder);
  area.append(el('strong','deleteTitle',d.edit.title.trim()||'제목 없는 글'),el('p','',d.saved?'내 글과 책장에서 모두 삭제할까요? 삭제하면 되돌릴 수 없어요.':'이 글을 삭제할까요? 삭제하면 되돌릴 수 없어요.'));
  action('취소',openFolder);action('삭제',()=>{
   const previous=store.docs;store.docs=previous.filter(x=>x!==d);
   if(!write()){store.docs=previous;area.lastChild.textContent='기기에 저장하지 못해 삭제를 취소했어요.';return}
   if(doc===d)load();openFolder()
  },'danger')
 }
 // Only the committed version is a book. Never expose a work in progress,
 // including a draft of an already published journal.
 function prepareShelf(data){
  const first=d=>d.firstStoredAt??d.savedAt??0;
  const records=data.docs.filter(d=>d?.saved&&typeof d.saved.body==='string'&&d.saved.body.trim()&&d.saved.title?.trim())
   .sort((a,b)=>first(b)-first(a));
  // Assign old saves a stable binding before any edits or deletions.
  records.forEach((d,i)=>{d.binding??=records.length-1-i});
  if(!('frontId' in data))data.frontId=records[0]?.id??null;
  return records
 }
 function shelfRecords(){
  const raw=(journalStops.linked||localStorage).getItem(key());
  const data=raw===null?{docs:[]}:JSON.parse(raw);
  if(!Array.isArray(data?.docs))throw new Error('Invalid journal store');
  const records=prepareShelf(data);
  return {records,frontId:data.frontId,profile:key()}
 }
 function reading(d,label,go){
  popup('reader',label,go);
  const page=el('article','letter');
  page.append(el('h3','',d.title.trim()||'제목 없는 글'),el('div','byline',[d.place.trim(),d.date.replaceAll('-', '-\u2060')].filter(Boolean).join('   ·   ')));
  if(d.pics.length){
   const strip=el('div','snapshots');strip.dataset.count=d.pics.length;
   for(const id of d.pics){
    const shot=el('figure');shot.append(picture(id,900),el('figcaption','',photos[id]));
    shot.setAttribute('role','button');shot.setAttribute('aria-label',photos[id]+' 크게 보기');shot.tabIndex=0;
    shot.onclick=()=>{
     const scroll=area.scrollTop;
     const resume=()=>{reading(d,label,go);area.scrollTop=scroll};
     popup('enlarge',photos[id],resume);area.append(picture(id,720));action('돌아가기',resume)
    };
    shot.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();shot.click()}};
    strip.append(shot)
   }
   page.append(strip)
  }
  page.append(el('p','storyText',d.body.trim()?d.body:'아직 내용이 없어요.'));area.append(page);
  const saveButton=action('내 기기에 저장하기',()=>{
   const layout=travelExport.snapshot(page),scroll=area.scrollTop;
   const resume=()=>{reading(d,label,go);area.scrollTop=scroll;$('deviceSave').focus({preventScroll:true})};
   popup('formats','내 기기에 저장하기',resume);
   const total=layout.pages.length,multi=total>1;
   const content=el('div','exportPanel'),choices=el('div','formatChoices');
   const options=el('div','saveOptions'),note=el('p','saveMessage');
   note.setAttribute('role','status');
   let index=0,all=true,zipped=false,prepared=null;
   const range=el('div','saveRange'),every=btn('전체 '+total+'쪽',()=>select(true)),current=btn('',()=>select(false));
   const bundle=btn('전체 ZIP',()=>select(true,true));
   const canShare=travelExport.shareable([new File([''],'여행.png',{type:'image/png'})]);
   const gallery=btn('',()=>saveFiles('png',true),'gallerySave');
   const connected=()=>content.isConnected&&!shade.hidden;
   function select(whole,zip=false){
    all=whole;zipped=zip;prepared=null;
    bundle.setAttribute('aria-pressed',zip);
    gallery.hidden=zip;
    every.setAttribute('aria-pressed',whole&&!zip);current.setAttribute('aria-pressed',!whole);
    current.textContent=(index+1)+'쪽만';
    const n=all?total:1;
    choices.querySelector('[data-format=png] small').textContent=zip?'PNG '+n+'장 · ZIP':'PNG 이미지 '+n+'장';
    choices.querySelector('[data-format=pdf] small').textContent=zip?'PDF '+n+'개 · ZIP':'PDF 파일 '+n+'개';
    gallery.textContent='사진 저장 메뉴 열기';
    note.textContent=zip?'모든 쪽을 ZIP 파일 하나에 담아요.':n>1?'쪽마다 파일이 하나씩 저장돼요.':multi?(index+1)+'쪽만 저장해요.':'사진과 글이 함께 저장돼요.'
   }
   function offerZip(type,message){
    const retry=btn(type.toUpperCase()+' 전체 ZIP 저장',()=>{select(true,true);saveFiles(type)},'zipRetry');
    note.replaceChildren(el('span','',message),retry)
   }
   async function downloadZip(type,denied=false){
    const file=await travelExport.archive(layout,d.title,type,n=>{
     if(!connected())return false;
     note.textContent=(denied?'낱장 저장이 차단됐어요. ':'')+'ZIP 준비 중 '+n+' / '+total;
     return true
    });
    if(!file||!connected())return;
    travelExport.download(file);
    note.textContent=(denied?'낱장 저장이 차단되어 ':'')+type.toUpperCase()+' 전체 ZIP 다운로드를 요청했어요.'
   }
   async function saveFiles(type,share=false){
    if(content.inert)return;
    content.inert=true;
    const ids=all?Array.from(layout.pages.keys()):[index];
    const files=prepared||[];
    let number=ids[0]+1;
    try{
     if(zipped&&!share){await downloadZip(type);return}
     if(!share||!prepared){
      for(const i of ids){
       number=i+1;
       note.textContent=multi?number+'쪽을 준비하고 있어요…':'파일을 준비하고 있어요…';
       const file=await travelExport.pageFile(layout,d.title,type,i);
       if(!connected())return;
       if(share)files.push(file);
       else{
        // An ordinary browser download has no success/blocked callback.
        // Only switch automatically on an explicit failure of the request.
        try{travelExport.download(file)}
        catch(e){
         if(!multi||!all||!['NotAllowedError','SecurityError'].includes(e.name))throw e;
         select(true,true);await downloadZip(type,true);return
        }
       }
       if(!share&&i!==ids.at(-1)){
        await new Promise(resolve=>setTimeout(resolve,280));
        if(!connected())return
       }
      }
     }
     if(share){
      if(!travelExport.shareable(files)){
       note.textContent=files.length>1?'한 쪽씩 선택해 사진 저장 메뉴를 열어 주세요.':'이미지로 저장 버튼을 이용해 주세요.';
       return
      }
      // A long render may outlast the gesture required by mobile share sheets.
      // Preserve the prepared files so the next tap opens the sheet immediately.
      if(!prepared&&navigator.userActivation?.isActive===false){
       prepared=files;note.textContent='준비됐어요. 사진 저장 메뉴를 한 번 더 눌러 주세요.';return
      }
      note.textContent='기기 메뉴에서 이미지 저장을 선택해 주세요.';
      await navigator.share({files});
      prepared=null;note.textContent='사진 앱에서 확인해 주세요.'
     }else if(!multi)resume();
     else if(all)offerZip(type,'빠진 파일이 있나요?');
     else note.textContent=number+'쪽 '+type.toUpperCase()+' 다운로드를 요청했어요.'
    }catch(error){
     if(zipped)offerZip(type,'ZIP 저장을 다시 시도해 주세요.');
     else if(share&&error.name==='AbortError')note.textContent='사진 저장을 취소했어요.';
     else if(share&&error.name==='NotAllowedError'&&!prepared&&files.length===ids.length){
      prepared=files;note.textContent='사진 저장 메뉴를 한 번 더 눌러 주세요.'
     }else note.textContent=share?'이미지로 저장 버튼을 이용해 주세요.':number+'쪽을 저장하지 못했어요. 다시 시도해 주세요.'
    }finally{content.inert=false}
   }
   function format(type,name){
    const button=btn('',()=>saveFiles(type),'formatOption');
    button.dataset.format=type;
    const sheet=el('span','fileIcon',type.toUpperCase());
    sheet.setAttribute('aria-hidden','true');
    button.append(sheet,el('strong','',name),el('small'));choices.append(button)
   }
   format('png','이미지로 저장');format('pdf','PDF로 저장');
   if(multi){
    const panel=el('div','pagePicker'),paper=el('div','paperPreview'),nav=el('div','pageNav');
    const prev=btn('‹',()=>show(index-1)),next=btn('›',()=>show(index+1)),count=el('b');
    prev.setAttribute('aria-label','이전 쪽');next.setAttribute('aria-label','다음 쪽');
    count.setAttribute('aria-live','polite');
    function show(n){
     index=n;prev.disabled=n===0;next.disabled=n===total-1;
     count.textContent=(n+1)+' / '+total;
     const image=travelExport.preview(layout,n);image.setAttribute('aria-label',(n+1)+'쪽 미리 보기');
     paper.replaceChildren(image);select(all,zipped)
    }
    nav.append(prev,count,next);panel.append(paper,nav);content.append(panel);
    range.setAttribute('role','group');range.setAttribute('aria-label','저장할 쪽');
    range.append(every,current,bundle);options.append(range);show(0)
   }else select(true);
   options.append(choices);
   if(canShare)options.append(gallery);
   options.append(note);content.append(options);area.append(content);bar.hidden=true
  });
  saveButton.id='deviceSave';
  action(origin==='sample'?'내 방으로':'돌아가기',go,'jGold')
 }
 function sizeView(){
  if(mode!=='journal')return;
  const v=window.visualViewport;
  layer.style.setProperty('--viewH',(v?.height||innerHeight)+'px');
  layer.style.setProperty('--viewY',(v?.offsetTop||0)+'px');
  document.body.classList.toggle('typing',monitor.contains(document.activeElement)&&document.activeElement.matches('textarea,input:not([type=date])')&&!!v&&v.height<innerHeight*.85)
 }
 window.visualViewport?.addEventListener('resize',sizeView);
 window.visualViewport?.addEventListener('scroll',sizeView);
 window.addEventListener('resize',sizeView);
 monitor.addEventListener('focusin',sizeView);
 monitor.addEventListener('focusout',()=>requestAnimationFrame(sizeView));
 $('createDoc').onclick=()=>switchDoc();$('myDocs').onclick=openFolder;
 $('endInput').onpointerdown=e=>{e.preventDefault();document.activeElement.blur()};
 $('pcOff').onclick=leave;$('jBack').onclick=back;
 $('photoStack').onclick=$('albumOpen').onclick=choose;
 $('finish').onclick=save;$('proof').onclick=()=>reading(doc.edit,'미리 보기',closePopup);$('inspire').onclick=inspire;
 // Ignore the synthetic mouse focus from a touch that just opened a new layer.
 document.addEventListener('touchend',e=>{
  if(mode==='journal'&&skip&&e.cancelable)e.preventDefault()
 },{capture:true,passive:false});
 layer.addEventListener('pointerdown',()=>{skip=false},true);
 layer.addEventListener('click',e=>{
  if(mode==='journal'&&skip&&e.detail){e.preventDefault();e.stopImmediatePropagation();skip=false}
 },true);
 shade.onpointerdown=e=>{down=e.target===shade&&e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null};
 shade.onpointercancel=()=>down=null;
 shade.onpointerup=e=>{
  if(down&&e.target===shade&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<9){e.preventDefault();back();skip=true}
  down=null
 };
 document.addEventListener('keydown',e=>{
  if(mode!=='journal'||e.isComposing)return;
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'){e.preventDefault();if(shade.hidden)save()}
  if(e.key!=='Tab')return;
  const nodes=[...(shade.hidden?monitor:box).querySelectorAll('button,input,textarea,figure[tabindex]')].filter(n=>n.offsetWidth>0);
  const first=nodes[0],last=nodes.at(-1);
  if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
  else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
 });
 return {open,back,shelfRecords}
})();
