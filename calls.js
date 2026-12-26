'use strict';
// All lines are written in advance. Choices keep their own continuation.
// Only a terminal node has a memory. An interrupted call never commits one.
const conversations=(()=>{
 const wave=0,soft=1,laugh=2,think=3;
 const say=(line,face,...options)=>({line,face,options});
 const reply=(answer,next)=>({answer,next});
 const bye=(line,face,memory)=>({line,face,memory});
 const stationNames=['거꾸로역','빵 냄새역','곰돌이역','한 번 더 역'];
 const moves=['빙글 돌기','부채 뒤로 숨기','살랑살랑 걷기','꾸벅 인사하기'];
 const choose=(items,fn)=>items.map((text,i)=>reply(text,()=>fn(i)));

 function wrongTrain(jp){
  const opening=jp?'뒤에 전철역 보인다! 나 오늘 엄마랑 전철을 반대로 탔어.':'나 오늘 길 안내를 맡았거든? 엄마랑 전철을 반대로 탔어!';
  function startJoke(teased){
   return say(teased?'으악, 너한테만 말한 건데! 우리 둘만 아는 비밀이다?':'열차 그림만 보다가 화살표를 놓쳤어. 근데 엄마도 못 봤대!',teased?think:laugh,
    reply(teased?'알았어. 입에 자물쇠 채웠다!':'둘 다 기차를 좋아하나 봐!',()=>discovery(teased?'열쇠는 내가 맡을게!':'응, 엄마도 창가를 좋아해.','joke')),
    reply('언제 알아챘어?',()=>discovery('딱 한 정거장 갔을 때!','station')),
    reply('나도 반대로 탄 적 있어.',()=>discovery('우리 둘이 탔으면 큰일 날 뻔했다!','twin')),
    reply('돌아오는 길은 괜찮았어?',()=>discovery('응, 이번엔 화살표부터 봤지.','care')));
  }
  function worry(together){
   return say(together?'너도 그랬구나. 난 엄마가 실망할까 봐 말이 안 나왔어.':'응. 내가 안내한다고 큰소리쳤거든. 얼굴이 막 뜨거워졌어.',soft,
    reply('엄마한테 뭐라고 했어?',()=>discovery('솔직히 말했어. 엄마가 웃더라.','care')),
    reply('그래도 한 정거장 더 여행했네!',()=>discovery('엄마도 딱 그렇게 말했어!','extra')),
    reply('다음엔 우리 같이 지도 보자.',()=>discovery('고마워! 둘이서 한 번씩 확인하자.','twin')),
    reply('난 길을 잘못 들면 눈물이 나.',()=>discovery('나도 코끝이 찡했어.','care')));
  }
  function discovery(first,mood){
   return say(first+' 내린 역에 곰 모양 빵이 있었어!',mood==='care'?soft:laugh,
    reply('어쩐지 빵 냄새가 난다 했어!',()=>nameIt('화면을 뚫고 냄새가 갔어?',laugh,mood)),
    reply('곰 귀부터 먹었지?',()=>nameIt('어떻게 알았어? 양쪽 다!',laugh,mood)),
    reply('그 역에 또 가고 싶겠다.',()=>nameIt('응, 이번엔 일부러 갈 거야.',soft,mood)),
    reply('근데 역 이름이 뭐야?',()=>nameIt('앗, 빵만 기억나!',think,mood)));
  }
  function nameIt(line,face,mood){
   const ending=['방향을 바꿔도 찾을 수 있겠다!','지도만 봐도 배고프겠다!','옆에 동그란 귀도 그릴래.','한 번 더 가면 빵도 두 개!'];
   const tails={joke:'우리만 아는 지도에 쓸게!',station:'지도에 표시할게!',extra:'한 정거장 더 가길 잘했어!',care:'이젠 생각하면 웃음이 나.',twin:'다음엔 같이 가자!'};
   return say(line+' 내 지도에 쓸 별명 하나만 지어 줘!',
    face,...choose(['반대로 갔으니 거꾸로역!','빵 냄새역은 어때?','곰돌이역!','한 번 더 역이라고 하자.'],i=>
     bye(stationNames[i]+'! '+ending[i]+' '+tails[mood]+' 또 봐!',i===1||i===3?laugh:wave,{story:'train',pick:i})));
  }
  return say(opening,wave,
   reply('지하철 박사가 어쩌다가?',()=>startJoke(false)),
   reply('깜짝 놀랐겠다. 괜찮아?',()=>worry(false)),
   reply('그럼 이제 거꾸로 박사네!',()=>startJoke(true)),
   reply('나도 길을 잘못 든 적 있어.',()=>worry(true)));
 }

 function trainReturn(pick){
  const name=stationNames[pick];
  const news=['엄마가 지도도 거꾸로 들고 보더라!','동생이 지도에 코를 대고 킁킁댔어!','엄마가 지도에 곰 발자국을 그렸어!','동생이 거기만 두 번 가자더라!'];
  const signs=['거꾸로 그린 화살표','따끈한 빵 그림','동그란 곰 발자국','빙글 도는 길'];
  function ticket(index){
   const crew=index>1;
   const line=['응! 종이로 기차표도 만들어서 네 몫을 남겨 뒀어.','내가 만든 기차표로 갈 수 있어. 네 것도 있지!','손님, 잠시만요! 아직 곰 인형밖에 안 탔어요.','좋아, 내 방에선 곰 인형이 첫 손님이야!'];
   return say(line[index],crew?laugh:soft,
    reply(crew?'내가 두 번째 손님 할게.':'내 표도 있어? 고마워!',()=>design('네 자리는 맨 앞 창가야!',0)),
    reply(crew?'인형은 어디에 앉혔어?':'주니는 어디에 앉을래?',()=>design(crew?'내 모자 안에 쏙 들어갔어!':'너랑 나란히 앉을래.',1)),
    reply('그 열차는 어디까지 가요?',()=>design('오늘의 종점은 '+name+'입니다!',2)),
    reply('잠깐! 표 검사는 누가 해?',()=>design('앗, 그것도 내가 해야겠네!',3)));
  }
  function design(line,seat){
   return say(line+' 표에 '+signs[pick]+'도 넣었어.',seat===3?think:wave,
    reply('표 뒷면도 보여 줘!',()=>mark('아직 하얘. 뭘 그릴지 고민이야.',seat)),
    reply('나도 표를 하나 만들래.',()=>mark('우리 표를 서로 바꿔도 되겠다!',seat)),
    reply('그거 기념으로 간직할래.',()=>mark('그럼 딱 하나뿐인 표로 만들자!',seat)),
    reply('표 대신 손에 도장 찍어 줘.',()=>mark('손바닥에 꾹! 무슨 모양으로 할까?',seat)));
  }
  function mark(line,seat){
   const marks=['별','하트','기차','웃는 얼굴'];
   const end=['창가 자리 꼭 비워 둘게.','우리 같이 타자!','종점에서 만나!','표 검사도 내가 할게!'];
   return say(line,think,...choose(['별을 그려 줘.','하트가 좋아!','작은 기차 어때?','웃는 얼굴로 해 줘!'],i=>
    bye(marks[i]+' 도장 꾹! '+end[seat]+' 이제 출발합니다. 안녕!',wave,{story:'ticket',pick:i})));
  }
  return say('네가 지어 준 '+name+' 기억나? '+news[pick],laugh,
   reply('우리 지도에 진짜 썼구나!',()=>ticket(0)),
   reply('나도 그 역에 가고 싶다.',()=>ticket(1)),
   reply('기관사님, 출발해 주세요!',()=>ticket(2)),
   reply('우리 집에서도 기차 놀이 하자!',()=>ticket(3)));
 }

 function fan(jp){
  function surprise(play){
   return say(play?'멍멍! 하하, 우리 강아지가 내 춤을 따라 해.':'내가 부채를 펴면 강아지도 앞발을 번쩍 들어!',play?laugh:wave,
    reply('앞발을 둘 다 들어?',()=>puppy('한쪽만! 꼭 인사하는 것 같아.',true)),
    reply('간식 주는 줄 알았나 봐.',()=>puppy('앗, 내 주머니에 간식이 있긴 해.',false)),
    reply('나도 지금 손 들었어!',()=>puppy('세 명이서 춤을 출 수 있겠다!',true)),
    reply('부채 소리에 놀라진 않아?',()=>puppy('응. 천천히 펴면 다가와.',false)));
  }
  function shy(tired){
   return say(tired?'그럼 쉬자. 나도 연습하다가 바닥에 드러누웠어.':'나 사실 무대에서 혼자 추는 건 좀 떨려. 손에서 땀이 나.',soft,
    reply(tired?'바닥이 시원하지?':'나도 발표할 때 그래.',()=>puppy(tired?'응, 한참 누워 있었어.':'내 마음을 알아주는구나.',false)),
    reply('내가 옆에 있으면 좋을 텐데.',()=>puppy('지금도 옆에 있는 것 같아.',false)),
    reply('내가 먼저 춰 볼까?',()=>puppy('진짜? 그럼 나도 따라 할래!',true)),
    reply('강아지 앞에서 해 보는 건 어때?',()=>puppy('벌써 내 첫 관객이야!',true)));
  }
  function puppy(line,partner){
   return say(line+(partner?' 강아지가 나보다 먼저 자리를 잡았어.':' 강아지가 내 무릎에 턱을 올렸어.'),partner?laugh:soft,
    reply('그대로 같이 끝인사하자!',()=>finale('둘이서 나란히? 좋아!',partner)),
    reply('강아지 이름이 뭐야?',()=>finale('두부야. 발끝만 하얗거든.',partner)),
    reply('강아지한테 배운 춤도 있어?',()=>finale('꼬리 흔들기는 좀 어렵더라!',partner)),
    reply('내가 감독 해도 돼?',()=>finale('네, 감독님! 준비됐어요.',partner)));
  }
  function finale(line,partner){
   const plans=['치마가 동그랗게 퍼지겠다!','내 얼굴이 쏙 사라지겠네!','발끝으로 사뿐사뿐!','코가 바닥에 닿을 만큼 꾸벅!'];
   return say(line+' 마지막에 어떤 동작을 할까?',think,
    ...choose(['꽃잎처럼 빙글 돌아 봐.','부채 뒤로 쏙 숨어 봐!','살랑살랑 걸어가자.','고개 숙여 꾸벅 인사하자.'],i=>
     bye(plans[i]+(partner?' 강아지랑 해 보고 알려 줄게.':' 강아지한테 먼저 보여 줄게.')+' 안녕!',i===3?laugh:wave,{story:'rehearsal',pick:i})));
  }
  return say(jp?'도쿄 벚꽃이다! 나도 꽃잎 춤을 연습하는데 새 친구가 끼어들었어.':'내 방에서 부채춤 연습 중이야. 근데 누가 자꾸 따라 해!',wave,
   reply('누구야? 나도 아는 친구야?',()=>surprise(false)),
   reply('혹시 멍멍 하는 친구?',()=>surprise(true)),
   reply('로미는 무대에서 안 떨려?',()=>shy(false)),
   reply('난 오늘 춤출 힘도 없어.',()=>shy(true)));
 }

 function encore(pick){
  const news=['나랑 같이 돌다가 두부가 자기 꼬리를 발견했어!','내가 숨었더니 두부가 부채 밑으로 코를 쏙 내밀었어!','두부가 나보다 사뿐사뿐 잘 걷더라!','내가 인사하니까 두부도 고개를 숙였어!'];
  const sounds=['빙그르르','까꿍','사뿐사뿐','꾸벅'];
  function scene(index){
   const lead=['들어 봐! ','글쎄, ','상상해 봐. ','너도? 우리 집에선 말이야, '];
   return say(lead[index]+news[pick],index<2?laugh:wave,
    reply('두부가 주인공이네!',()=>poster('인정! 나는 옆에서 부채만 들게.',true)),
    reply('그때 로미는 어땠어?',()=>poster('웃다가 다음 동작을 잊어버렸지.',false)),
    reply('진짜 공연에서도 같이 춰?',()=>poster('우리 집 거실 공연에서만!',true)),
    reply('약속 기억해 줘서 고마워.',()=>poster('우리 둘이 만든 춤이잖아.',false)));
  }
  function poster(line,dog){
   return say(line+' 지금 공연 포스터를 그리고 있어.',soft,
    reply('가운데엔 뭘 그렸어?',()=>title(dog?'두부 발바닥을 크게 그렸어.':'네가 알려 준 마지막 동작이야!',dog)),
    reply('나도 그려 줄 거야?',()=>title('응! 맨 앞줄에 그려 놨어.',dog)),
    reply('제목은 벌써 정했어?',()=>title('아직! 같이 지으면 좋겠다.',dog)),
    reply('내가 제목을 지어 볼게.',()=>title('좋아. 연필 들고 기다릴게.',dog)));
  }
  function title(line,dog){
   const names=[sounds[pick]+' 두부','꽃잎과 강아지','우리의 첫 무대','부채를 든 로미'];
   return say(line,think,...choose(names.map(name=>name+'!'),i=>
    bye('"'+names[i]+'" 딱 좋아! '+(dog?'두부도 꼬리를 흔들어.':'네 이름도 옆에 쓸게.')+' 또 봐!',wave,{story:'poster',pick:i})));
  }
  return say('네가 골라 준 '+moves[pick]+', 우리 강아지 두부랑 해 봤어!',wave,
   reply('어떻게 됐어? 빨리 말해 줘!',()=>scene(0)),
   reply('설마 두부도 따라 했어?',()=>scene(1)),
   reply('둘이 연습하는 모습이 떠올라.',()=>scene(2)),
   reply('나도 그 동작 해 봤어!',()=>scene(3)));
 }

 // A short two-person guessing game. The clue, the answer and the
 // souvenir depend on who called, what was just saved and where we are.
 const stamps=['반짝이는 별','빨간 하트','작은 기차','웃는 얼굴'];
 const patches=['두부 그림','꽃잎 그림','무대 그림','부채 그림'];
 function letter(friend,jp,book,previous){
  const train=friend==='seojun';
  const keepsake=previous&&(train?stamps:patches)[previous.pick];
  const lead=book?'새 기행문 썼구나! 나도 엽서에 한 줄 썼어. 들어 볼래?':
   keepsake?(train?'지난번 '+keepsake+' 도장, 내 엽서에도 찍었어!':'우리 공연 포스터로 엽서를 만들었어. '+keepsake+'도 넣었지!'):
    jp?'도쿄에서 엽서가 왔다고 상상해 봐. 첫 줄이 좀 이상해.':'있잖아, 내가 나한테 엽서를 썼어. 받는 사람은 내년의 나야.';
  const place=jp?'도쿄':'우리 집';
  const reveal=train?'창밖에서 덜컹덜컹, 방 안에서 달그락달그락.':'사각사각, 톡! 분홍색 하나가 내 코에 앉았다.';
  function listen(line,emotion){
   return say(line+' "'+reveal+'"',emotion,
    reply(train?'전철이 지나갔구나!':'벚꽃이 코에 앉았어?',()=>guess(true)),
    reply(train?'방에서 무슨 소리가 난 거야?':'분홍색이 대체 뭐야?',()=>guess(false)),
    reply('어라? 그게 다야?',()=>guess(false,true)),
    reply('눈을 감으니 장면이 떠올라.',()=>guess(true,true)));
  }
  function guess(close,fun=false){
   const hint=close?(fun?'나랑 같은 상상일까?':train?'응, 바로 그때!':'그렇게 보이지?'):(fun?'아직 한 줄 더 있어!':'바로 이거야.');
   const secret=train?'내 장난감 기차가 창틀에서 같이 흔들렸어.':'부채에 붙이던 종이 꽃잎이 날아왔어!';
   return say(hint+' '+secret,fun?laugh:soft,
    reply(train?'둘이 같이 달렸네!':'코에 꽃이 피었네!',()=>myLine(train?'나란히 달려서 결승선도 같이 통과!':'에취! 그러고는 바로 꽃이 졌어.',true)),
    reply('나도 한 줄 써 볼래.',()=>myLine('좋아. 내가 눈을 감고 들어 볼게.',false)),
    reply('제목도 지어 뒀어?',()=>myLine(train?'응! "창가의 달리기 시합"이야.':'"코끝에 온 봄" 어때?',false)),
    reply('난 쓰는 것보다 듣는 게 좋아.',()=>myLine('그럼 내가 읽어 줄게. 같이 골라 보자.',false)));
  }
  function myLine(line,fun){
   const ideas=jp?['벚꽃 눈이 폴폴 내려.','빨간 탑에 불이 켜졌어.','계단 밑에서 전철이 울려.','두 발이 쉬고 싶대.']:
    ['창문이 하늘을 액자에 담았어.','책상 위에 햇살이 누웠어.','가방에서 여행 냄새가 나.','베개가 날 부르고 있어.'];
   const echo=jp?['우산 대신 손바닥을 펴고 싶어.','밤하늘에 큰 초가 하나 켜졌네.','땅속에서 들리는 인사 같아.','그럼 의자가 두 발을 안아 줘야지.']:
    ['날마다 그림이 달라지겠다.','햇살이 낮잠을 자나 봐.','가방은 아직 여행 중이구나.','내 베개도 금방 따라 하겠다!'];
   return say(line,fun?laugh:soft,...choose(ideas,i=>mail(echo[i],i)));
  }
  function mail(line,i){
   const ideas=jp?['벚꽃 눈','빨간 탑','전철 소리','쉬고 싶은 두 발']:['창문 액자','책상 위 햇살','여행 가방','말하는 베개'];
   const to=['내년의 나','오늘의 우리','멀리 있는 친구','나만의 비밀'];
   return say(line+' 이 엽서는 누구한테 보낼까?',i===3?laugh:think,
    ...choose(['내년의 나한테!','우리 둘이 한 장씩 갖자.','멀리 있는 친구한테 줄래.','아무한테도 안 보낼래.'],j=>{
     const last=['내년 이맘때 같이 열어 보자.','내 건 책상에 둘게!','읽는 친구도 웃으면 좋겠다.','그래, 우리 둘만 알고 있자.'];
     return bye('"'+ideas[i]+'" 한 줄이면 충분해. '+last[j]+' 잘 지내!',wave,{story:'letter',pick:i,recipient:to[j],place});
    }));
  }
  return say(lead,wave,
   reply('응, 소리 내서 읽어 줘!',()=>listen('목소리 가다듬고, 흠흠.',wave)),
   reply('내가 듣고 맞혀 볼까?',()=>listen('그럼 귀를 쫑긋!',think)),
   reply(book?'나도 첫 줄이 제일 어려웠어.':'첫 줄이 제일 궁금해.',()=>listen('나도 쓰고 또 지웠어.',soft)),
   reply('한 줄만 살짝 들려줘.',()=>listen('딱 첫 줄만!',laugh)));
 }
 function start({friend,jp,book=false,memory,returning=false}){
  const valid=Number.isInteger(memory?.pick)&&memory.pick>=0&&memory.pick<4;
  const last=valid?memory:null;
  const s=friend==='seojun';
  let root,turns=4,episode;
  // A promised follow-up takes precedence over a newly saved book.
  if(s&&last?.story==='train'){episode='trainReturn';root=trainReturn(last.pick)}
  else if(!s&&last?.story==='rehearsal'){episode='encore';root=encore(last.pick)}
  else if(book||last?.story===(s?'ticket':'poster')){
   episode=book?'journal':'letter';turns=5;
   root=letter(friend,jp,book,last?.story===(s?'ticket':'poster')?last:null)
  }else{
   episode=s?'train':'rehearsal';root=s?wrongTrain(jp):fan(jp);
   if(last?.story==='letter'){
    const motif=(last.place==='도쿄'?['벚꽃 눈','빨간 탑','전철 소리','쉬고 싶은 두 발']:['창문 액자','책상 위 햇살','여행 가방','말하는 베개'])[last.pick];
    const again=['내년에 볼 '+motif+' 엽서 기억나!','우리 '+motif+' 엽서, 내 책상에 있어.','친구한테 줄 '+motif+' 엽서가 생각났어.','우리 '+motif+' 엽서는 비밀이야!'];
    const whom=['내년의 나','오늘의 우리','멀리 있는 친구','나만의 비밀'].indexOf(last.recipient);
    const bridge=whom<0?again[0]:again[whom];
    root.line=bridge+' '+(s?'난 오늘 전철을 반대로 탔어!':'내 춤을 따라 하는 친구가 생겼어!');
   }
  }
  if(returning){
   const hello={
    train:'어, 나야! ',trainReturn:'마침 잘됐다! ',
    rehearsal:'어, 잘 들려! ',encore:'있잖아! ',
    journal:'있잖아, ',letter:s?'앗, 잠깐만! 엽서 찾았다. ':'짠! 보여 줄 게 있어. '
   };
   root.line=hello[episode]+root.line
  }
  return {root,turns,episode}
 }
 return {start}
})();
