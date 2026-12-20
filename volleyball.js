(() => {
const root=document.querySelector('#volleyball-panel'), $=q=>root.querySelector(q)
const modes=[...root.querySelectorAll('.segments button')]
const play=$('#vb-play'), slider=$('input')
let nine=false, chapter=0, choice=0, frame=0, t=0
const serveExample='파란색 선수의 숫자는 팀이 정한 서브 순서의 예시예요. 코트의 위치 번호가 아니에요.'
function lessons(){
 const compare=nine?
 '초등부 16 × 8 m · 네트 1.90 m ｜ 대학·일반 코트 남 21 × 10.5 m, 여 18 × 9 m ｜ 대학부 네트 남 2.38 m, 여 2.15 m. 클럽은 부별로 달라요.':
 '국내 생활체육은 초등부와 일반부 모두 18 × 9 m예요. 네트는 초등 남녀 2.00 m, 일반 남 2.35 m·여 2.10 m예요. 국제 성인은 남 2.43 m·여 2.24 m예요.'
 const score='국제 경기·국내 프로배구(6인제) ｜ 1~4세트 25점 · 5세트 15점 · 3세트 선승\n국내 생활체육(6·9인제) ｜ 1~2세트 21점 · 3세트 15점 · 2세트 선승'
 return [
 ['court','경기장',[
 ['자리','네트를 사이에 두고 마주 서요',nine?'한 팀에 9명씩 서요. 6인제와 달리 공격선이 없어요. 그림처럼 꼭 세 줄로 설 필요는 없어요. '+serveExample:'한 팀에 6명씩 서요. 네트 양쪽으로 3 m씩 떨어진 곳에 공격선이 있어요. 네트와 공격선 사이가 전위 지역이에요.',compare,'court'],
 ['경계선','어디에서 서브할까요?',(nine?'9인제에는 공격선이 없어요. 네트 아래의 선은 센터라인이에요.':'6인제에는 센터라인 양쪽으로 3 m씩 떨어진 곳에 공격선이 있어요.')+' 긴 변은 사이드라인, 짧은 변은 엔드라인이에요. 엔드라인 뒤, 두 사이드라인을 연장한 선 사이에서 서브해요.',compare,'lines']]],
 ['point','득점',[
 ['한 점','공을 상대 코트에 떨어뜨려요','서브로 시작해 공을 주고받는 동안을 랠리라고 해요. 상대 코트에 공이 닿거나 상대가 반칙하면 우리 팀이 1점과 다음 서브권을 얻어요.',score,'goal'],
 ['생활체육 듀스','20 대 20이면 언제 끝날까요?','생활체육 첫 세트에서 21 대 20은 한 점 차예요. 22 대 20이 되면 이겨요. 마지막 세트도 두 점 차가 필요해요.',score,'score'],
 ['국제·프로 듀스','24 대 24면 한 점으로 끝날까요?','국제 경기와 국내 프로배구에서는 25 대 24여도 계속해요. 26 대 24처럼 두 점 차가 나야 이겨요. 5세트는 14 대 14부터 듀스예요.',score,'pro']]],
 ['play','공 연결',[
 ['서브','공을 손에서 놓고 쳐요','엔드라인 뒤에서 심판의 허가를 기다려요. 공을 놓거나 살짝 띄운 뒤 한 손이나 팔로 쳐서 두 안테나 사이로 넘겨요.','서브(Serve)가 네트에 살짝 닿아도 제대로 넘어가면 경기는 계속돼요. 상대 서브를 블로킹할 수는 없어요.','serve'],
 ['세 번 안에','받고, 올리고, 넘겨요','① 받기(리시브 · Reception) → ② 올리기(토스 · Set) → ③ 넘기기(스파이크 · Spike)','상대 서브를 받아 공격하는 예예요. 한 번이나 두 번에 넘겨도 되고, 스파이크 대신 가볍게 넘겨도 돼요. 공은 발에도 맞을 수 있지만 잡거나 던지면 반칙이에요.','rally']]],
 ['order','서브 순서',[
 ['서브권 얻기',nine?'다음 차례의 선수가 서브해요':'시계 방향으로 한 자리씩 돌아요',nine?'상대 서브를 받아 점수를 따면 타순표의 다음 선수가 서브해요. 여섯 명처럼 다 함께 자리를 돌지 않아요.':'상대 서브를 받아 점수를 따면 우리 팀만 돌아요. 오른쪽 앞에 있던 2번 자리 선수가 오른쪽 뒤 1번 자리로 가서 서브해요.',nine?serveExample+' 서브할 때 서버 외 선수들은 자기 코트 안에 있어야 해요.':'숫자는 이동 전 자리예요. 서브 순서는 1 → 2 → 3 → 4 → 5 → 6으로 이어져요.','rotate'],
 ['연속 득점','우리 서브로 이기면 그대로!','서브한 팀이 랠리에서 이기면 같은 선수가 다시 서브해요.',nine?serveExample+' 자리를 바꿔도 서브 순서는 그대로예요.':'매번 점수가 날 때마다 서버를 바꾸지 않아요.','stay']]],
 ['judge','판정',[
 ['인','선 위는 코트 안이에요','바닥에 닿은 공의 일부라도 경계선에 걸치면 인이에요.','공의 그림자 대신 바닥에 닿는 부분을 살펴봐요.','in'],
 ['아웃','선 밖에 완전히 떨어졌어요','공이 바닥에 닿은 부분이 모두 선 밖이면 아웃이에요.','상대가 건드리지 않았다면 마지막으로 친 팀이 점수를 내줘요.','out'],
 ['발 반칙','서브할 때 선을 밟으면?','서브를 치는 순간 또는 점프 서브를 위해 뛰어오를 때 엔드라인을 밟으면 반칙이에요.','공을 친 뒤에는 코트 안으로 들어가도 돼요.','foot'],
 ['연속 접촉','한 선수가 따로 두 번 치면?','보통 같은 선수가 두 동작으로 연달아 치면 반칙이에요. 팀의 첫 타구 때 한 동작에서 몸 여러 곳에 잇따라 맞는 것은 허용돼요.','블로킹한 선수가 바로 다음 공을 치는 것도 가능해요.','double'],
 ['블로킹','막은 뒤에도 세 번 더!','상대 공격을 네트 가까이에서 네트 위로 손을 뻗어 막아요. 블록에 맞은 공은 팀의 세 번에 포함하지 않아요.',nine?'상대 서브는 블로킹할 수 없어요.':'6인제에서는 전위 선수만 블로킹을 완료할 수 있어요.','block'],
 ['네트 반사',nine?'네트에 맞으면 한 번 더 가능해요':'세 번째 공이 되돌아왔어요','우리 팀의 세 번째 타구가 네트에 맞고 우리 쪽으로 튀었어요. '+(nine?'누구든 한 번 더 쳐서 넘길 수 있어요.':'다시 치면 네 번 타구 반칙이에요.'),'생활체육 9인제에서는 공이 네트에 맞고 돌아오면 한 번 더 칠 수 있어요. 6인제에서는 네트에 맞아도 칠 수 있는 횟수가 늘어나지 않아요.','net']
 ]],
 ['skills','기본 동작',[
 ['언더핸드 패스','두 팔을 평평하게 모아요','공이 올 자리로 먼저 움직여 무릎을 굽혀요. 두 손을 모으고 팔꿈치를 펴서 손목 위쪽에 공을 맞혀요.','팔을 크게 휘두르지 말고 무릎을 살짝 펴며 친구 쪽으로 보내 보세요.','under'],
 ['오버핸드 패스','이마 위에서 손가락으로 밀어요','공 아래에 들어가 두 손을 둥글게 벌려요. 이마 위에서 손가락으로 공을 만나며 무릎과 팔을 함께 펴요.','손바닥으로 공을 받아 멈추지 않도록 해요.','over'],
 ['언더핸드 서브','한 손으로 아래에서 쳐요','오른손으로 칠 때는 왼발을 앞에 둬요. 왼손에서 공을 살짝 놓고 오른팔을 뒤에서 앞으로 흔들어요.','손바닥 아래쪽으로 공의 뒤쪽을 맞히고 목표를 향해 팔을 뻗어요.','low'],
 ['오버핸드 서브','머리 위에서 공을 쳐요','공을 치는 어깨보다 조금 앞쪽으로 공을 띄워요. 팔을 위로 뻗어 손바닥으로 공의 뒤쪽을 쳐요.','공을 높이 던지기보다 매번 같은 곳에 띄워 보세요.','high'],
 ['스파이크','팔을 휘두르는 순서를 익혀요','공 없이 먼저 연습해요. 팔꿈치를 뒤로 당기고 손을 머리 앞쪽 높은 곳으로 뻗어요.','친구와 팔이 닿지 않게 간격을 두고 영상 속 팔의 움직임을 따라 해 보세요.','spike']]]
 ]
}
const label=(x,y,s,c='white',size=21)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="750" text-anchor="middle">${s}</text>`
const path=(d,c='white',w=4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const gold='#ffdb68', blue='#72cdff', ink='#102944'
const ball=(x,y)=>`<g transform="translate(${x} ${y}) rotate(${t*330})">${dot(0,0,16,gold)+path('M0 0Q5 -6 0 -15M0 0Q-12 -2 -13 7M0 0Q5 10 14 6',ink,2)}</g>`
const mix=(a,b,u)=>a+(b-a)*u
const clamp=x=>Math.min(1,Math.max(0,x))
// Coordinates in the side view are in pixels. Each key marks a physical contact.
function matchScene(k,nine,time){
 const G=331, serve=k==='goal'||k==='serve', block=k==='block', net=k==='net', twice=k==='double'
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const ramp=(a,b,z)=>ease((z-a)/(b-a))
 const pass='① 받기(리시브 · Reception)',set='② 올리기(토스 · Set)',hit='③ 넘기기(스파이크 · Spike)'
 const offset=block ? .52:0
 const keys=serve?[[0,88,237,'서브 준비'],[.37,102,234,'서브(Serve)'],[1.92,687,320,'코트 안 · 1점']]:
 twice?[[0,699,111,'상대 공'],[1.25,145,238,'① 한 번 치고'],[2.12,146,238,'두 번 연속 타구 · 반칙']]:
 [...(block?[[0,655,112,'상대 공격'],[.49,396,120,'블록 · 0회']]:[[0,730,144,'상대 서브']]),
 [1.26+offset,145,238,block?'① 수비(Dig)':pass],[2.5+offset,231,153,set],
 [3.43+offset,366,96,hit],
 ...(net?[[3.68,399,201,'네트 반사'],[4.45,268,238,nine?'④ 추가 타구 허용':'네 번 타구 반칙'],...(nine?[[6.03,686,320,'인 · 득점']]:[])]:
 [[4.3+offset,674,320,'코트 안 · 1점']])]
 const last=keys.at(-1),z=time*(last[0]+.48)
 let i=0
 while(i<keys.length-1&&z>=keys[i+1][0])i++
 function position(at){
 let j=0
 while(j<keys.length-2&&at>=keys[j+1][0])j++
 const [start,x,y]=keys[j],[end,a,b]=keys[j+1],dt=end-start,u=clamp((at-start)/dt)
 if(at>last[0]&&b===320){
 const q=clamp((at-end)/.48)
 return [a+19*q,b-108*q*(1-q)]
 }
 return [mix(x,a,u),mix(y,b,u)-.5*490*dt*dt*u*(1-u)]
 }
 const [bx,by]=position(z)
 const line=(a,b,c,w)=>path('M'+a+'L'+b,c,w)
 const shift=([x,y],dx,dy)=>[x+dx,y+dy]
 const blend=(a,b,u)=>a.map((x,j)=>mix(x,b[j],u))
 // Solve two equal bone lengths with the knee forward and elbow behind.
 function joint(a,b,len,side){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1
 const h=side*Math.sqrt(Math.max(0,len*len-d*d/4))/d
 return [(a[0]+b[0])/2-dy*h,(a[1]+b[1])/2+dx*h]
 }
 function athlete(base,role,contact,num,dir=1){
 const recovery=net&&role==='set'?ramp(3.43,3.92,z):0
 if(recovery===1){role='pass';contact=4.45}
 const d=z-contact,air=role==='spike'||role==='block',low=role==='pass',toss=role==='set',server=role==='serve'
 const jump=air?Math.max(0,1-((d-.018)/.37)**2):0
 const ready=ramp(-.64,-.28,d),release=ramp(.06,.53,d),load=ready-release
 const extend=ramp(-.27,.02,d)-release
 const crouch=air ? (.96*(ramp(-.68,-.39,d)-ramp(-.39,-.22,d))+.82*(ramp(.25,.4,d)-ramp(.4,.74,d))):
 low?load*.94-extend*.23:toss?load*.77-extend*.91:load*.62-extend*.29
 const approach=air?30*(1-ramp(-.94,-.29,d)):0
 const x=base-dir*approach,y=G-jump*(role==='block'?31:54)
 const hip=[-5-6*crouch,-68+23*crouch-5*jump]
 const lean=.2+.43*crouch-.18*jump
 const shoulder=shift(hip,51*Math.sin(lean),-51*Math.cos(lean))
 const head=shift(shoulder,5,-19)
 const skin=['#edaa78','#bb7150','#ffbf89','#db895e'][num%4],hair='#192335'
 const jersey=dir<0?'#f26456':['#31a9f8','#1788ec','#359af0','#2475dc'][num%4]
 let body=''
 for(const side of [-1,1]){
 const back=side<0
 const step=air?Math.sin(2*Math.PI*ramp(-.94,-.29,d)):0
 const ankle=[side*(18+4*step-8*jump)-jump*12,-7-jump*(back?15:5)-Math.max(0,side*step)*10]
 const knee=joint(hip,ankle,35,-1)
 const thigh=blend(hip,knee,.61)
 body+=line(hip,knee,back?'#ba7454':skin,14)+line(knee,ankle,back?'#a8644a':skin,10)+
 line(hip,thigh,back?'#101f39':'#1a3458',20)+line(blend(hip,knee,.52),thigh,jersey,17)+
 line(blend(hip,knee,.9),blend(knee,ankle,.16),'#142642',15)+
 line(blend(knee,ankle,.52),ankle,'#dddfe9',11)+line(blend(knee,ankle,.58),blend(knee,ankle,.62),jersey,11)+
 `<g transform="translate(${ankle}) rotate(${jump*35})"><path d="M-6 -1L3 -3Q8 1 16 2L18 6H-7Z" fill="white"/>${path('M-6 6H17',hair,2)+path('M1 1L7 3',jersey,2)}</g>`
 }
 function arm(side){
 const far=side<0,A=shift(shoulder,side*6,1)
 let wrist=shift(A,32,30),bend=1
 if(low){
 wrist=blend(wrist,[62,-80-10*ramp(-.05,.2,d)+side*2],load)
 }else if(toss){
 wrist=blend(wrist,[26+side*8,-164-11*ramp(0,.16,d)],load)
 }else if(server){
 wrist=far?blend(wrist,[44,-84],1-ramp(-.4,-.08,d)):
 blend(blend([-39,-81],[48,-89],ramp(-.39,0,d)),[56,-133],ramp(0,.28,d))
 }else if(role==='block'){
 wrist=blend(wrist,[24+side*10,-175],load)
 }else if(air){
 const wind=ramp(-.54,-.19,d),strike=ramp(-.18,.01,d)
 wrist=far?blend(blend(wrist,[38,-165],wind),[28,-93],strike):
 blend(blend(blend(wrist,[-23,-146],wind),[25,-170],strike),[47,-92],ramp(.02,.26,d))
 wrist=blend(wrist,shift(A,32,30),ramp(.28,.61,d))
 // Keep the ready pose until the hitting arm starts its backswing.
 if(!far)bend=1-2*wind+2*ramp(-.12,-.015,d)
 }
 const B=blend(joint(A,wrist,29,bend),blend(A,wrist,.51),low?load*.96:0)
 const color=far?'#bb7253':skin
 const length=Math.hypot(wrist[0]-B[0],wrist[1]-B[1])||1
 const palm=shift(wrist,(wrist[0]-B[0])*6/length,(wrist[1]-B[1])*6/length)
 return line(A,B,color,10)+line(B,wrist,color,8)+line(A,blend(A,B,.29),jersey,15)+line(wrist,palm,color,8)+
 line(blend(B,wrist,.77),blend(B,wrist,.88),'#f1f4fd',9)
 }
 const mid=blend(hip,shoulder,.53),look=Math.max(-32,Math.min(22,(by-y-head[1])*.21))
 body+=arm(-1)+line(shoulder,head,skin,13)+line(hip,shoulder,jersey,31)+
 line(shift(hip,-11,0),shift(shoulder,-12,6),'#165795',6)+
 `<g transform="translate(${mid}) scale(${dir} 1)">${label(0,5,num,'white',16)}</g>`+
 `<g transform="translate(${head}) rotate(${look})">${dot(0,0,13,skin)}<path fill="${skin}" d="M10 -4L16 3H9Z"/><path fill="${hair}" d="M-11 9Q-22 -12 -5 -15Q11 -19 15 -7L4 -8L-3 1L-6 -2L-8 9Z"/>${dot(-5,2,3,skin)+dot(9,-1,1.5,hair)+path('M7 -5L10 -5',hair,1.4)}</g>`+arm(1)
 return `<ellipse cx="${x}" cy="334" rx="${38-10*jump}" ry="5" fill="#071a36" opacity="${.38-jump*.24}"/><g transform="translate(${x} ${y}) scale(${dir} 1)">${body}</g>`
 }
 let svg=`<defs><linearGradient id="vb-floor" x2="0" y2="1"><stop stop-color="#db8657"/><stop offset="1" stop-color="#f6b57b"/></linearGradient><pattern id="vb-mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6V0H6" fill="none" stroke="#b4cfde"/></pattern></defs>
 <path d="M97 308H702L760 349H45Z" fill="url(#vb-floor)"/><path d="M0 308H800M0 349H800" stroke="#f6e6cd" stroke-width="2"/><path d="M97 308L45 349M702 308L760 349M410 308V349" stroke="white" stroke-width="3"/>`
 if(!nine)svg+=path('M306 308L289 349M508 308L523 349','#fff0d7',2)
 svg+=path('M410 155V341','#4388af',10)+'<rect x="403" y="155" width="14" height="74" fill="url(#vb-mesh)"/>'+path('M403 155H417M403 229H417','white',5)+path('M410 152V116','#ff7060',3)+path('M410 144V137M410 128V121','white',3)
 if(serve)svg+=athlete(47,'serve',.37,7)
 else{
 svg+=athlete(82,'pass',twice&&z>1.67?2.12:1.26+offset,7)
 if(!twice){
 svg+=athlete(205,'set',2.5+offset,2)
 svg+=athlete(336,'spike',3.43+offset,5)
 if(block)svg+=athlete(380,'block',.49,4)

 }
 }
 if(!twice&&!net)svg+=athlete(749,'pass',last[0]+.29,3,-1)
 for(let j=9;j>0;j--){
 const q=z-j*.03
 if(q>0&&z<last[0])svg+=dot(...position(q),4-j*.29,'#ffdd8277')
 }
 const burst=clamp((z-keys[i][0])/.16)
 if(i&&burst<1)svg+=`<circle cx="${keys[i][1]}" cy="${keys[i][2]}" r="${12+burst*15}" fill="none" stroke="#fff7c5" stroke-width="2" opacity="${1-burst}"/>`
 svg+=`<g transform="translate(${bx} ${by}) rotate(${z*280})">${dot(0,0,11,'#fff3c4')+dot(0,0,10,gold)+path('M0 0Q6 -4 2 -9M0 0Q-8 -3 -9 4M0 0Q0 9 8 5','#194384',3)}</g>`
 const caption=keys[i][3]
 return [svg+label(400,385,caption,gold,24),caption]
}


function draw(){
 const [,,cases]=lessons()[chapter], k=cases[choice][4]
 let s='',note='',p=clamp(t*1.16)
 if(['court','lines','rotate','stay'].includes(k)){
 const lines=k==='lines', move=k==='rotate', u=clamp((p-.15)*1.5)
 s='<rect x="100" y="50" width="600" height="300" fill="#d7814b" stroke="white" stroke-width="5"/>'+
 path('M400 35V365',ink,11)+path('M400 35V365',blue,4)+(!nine?path('M300 50V350 M500 50V350'):'')
 const pos=nine?[[185,300],[275,300],[355,300],[355,200],[355,100],[275,100],[185,100],[185,200],[275,200]]:[[195,300],[350,300],[350,200],[350,100],[195,100],[195,200]]
 if(lines){
 const i=Math.min(2,Math.floor(p*3))
 s+=i===2?'<rect x="10" y="50" width="86" height="300" fill="#ffd35b55"/>'+ball(54,200):path(i?'M100 50V350':'M100 50H700',gold,9)
 note=['사이드라인 · 긴 변','엔드라인 · 짧은 변','서브 지역 · 선 뒤'][i]
 s+=label(400,28,'사이드라인')+label(400,385,'엔드라인 뒤에서 서브',gold)
 }else{
 pos.forEach(([x,y],i)=>{
 const [a,b]=pos[(i+pos.length-1)%pos.length]
 const start=k==='court' ? .65+.35*clamp(p*2-i*.11):1
 const X=move?nine?(i===1?mix(x,55,u):x):mix(x,a,u):k==='stay'&&!i?55:x
 const Y=move&&!nine?mix(y,b,u):move&&nine&&i===1?y-54*Math.sin(Math.PI*u):y
 s+=dot(800-x,y,19*start,'#933747')+dot(X,Y,21*start,move&&i===1||k==='stay'&&!i?gold:'#124681')
 if(start>.75)s+=label(X,Y+7,i+1,move&&i===1||k==='stay'&&!i?ink:'white')
 })
 note=move?(p<.3?'받던 팀이 득점':nine?'두 번째 선수가 서브 지역으로':'2번이 오른쪽 뒤로 이동'):k==='stay'?(nine?'첫 번째 선수가 다시 서브':'1번이 다시 서브'):'파랑과 빨강 · 각 '+pos.length+'명'
 if(k==='stay')s+=ball(54+600*p,260-130*Math.sin(p*3.14))
 s+=label(400,28,'네트')+label(400,386,nine?'숫자 1~9  ·  팀이 정한 서브 순서 예시':k==='court'?'18 × 9 m  ·  네트 양쪽 3 m에 공격선':note,gold)
 }
 }else if(k==='score'||k==='pro'){
 const i=Math.min(2,Math.floor(p*3))
 note=['동점','한 점 차 · 계속','두 점 차 · 세트 승리'][i]
 const base=k==='pro'?24:20
 s=label(400,85,k==='pro'?'국제·프로 6인제 첫 세트':'생활체육 첫 세트',blue,30)+label(400,245,(base+i)+'  :  '+base,gold,132)+label(400,335,note,'white',34)
 }else if(['in','out','foot'].includes(k)){
 const foot=k==='foot', x=k==='in'?480:550
 s='<rect x="50" y="300" width="440" height="70" fill="#d7814b"/><rect x="460" y="300" width="30" height="70" fill="white"/>'+label(235,347,'코트 안')+label(620,347,'코트 밖')
 if(foot)s+=`<g transform="translate(${620-145*p} 300)">${path('M85 -185L80 -32',blue,43)}<path d="M0 0Q0 -30 45 -32L65 -53H104V0Z" fill="${p>.89?gold:'white'}"/></g>`
 else s+=ball(x-200*(1-p),45+239*p*p)
 note=p<1?'선에 닿을까요?':foot?'엔드라인을 밟아 반칙':k==='in'?'인 · 선에 닿음':'아웃 · 완전히 밖'
 s+=label(205,125,note,gold,30)
 }else{

 const scene=matchScene(k,nine,t)
 s=scene[0]
 note=scene[1]
 }
 $('#vb-step').textContent=note
 $('#vb-stage').innerHTML=`<svg viewBox="0 0 800 400" role="img" aria-label="${note}">${s}</svg>`
 slider.value=t*1000
}

function stop(){
 cancelAnimationFrame(frame)
 frame=0
 play.textContent=t>=1?'↻ 다시 보기':'▶ 재생'
}
function run(){
 if(t>=1)t=0
 const action=lessons()[chapter][2][choice][4]
 const duration=demonstrationDuration(({serve:3600,goal:3600,net:7700,block:7100,rally:6600,double:4200})[action]||4600)
 const start=performance.now()-duration*t
 play.textContent='Ⅱ 멈춤'
 function tick(now){

 const before=$('#vb-step').textContent
 t=clamp((now-start)/duration)
 draw()
 if((chapter===1||chapter===2||chapter===4)&&before!==$('#vb-step').textContent){
   lessonSound.play(/득점|코트 안/.test($('#vb-step').textContent)?'ball-land':'ball-contact')
 }
 if(t<1)frame=requestAnimationFrame(tick)
 else stop()
 }
 frame=requestAnimationFrame(tick)
}
let drill=0
// Each row pairs the association's video with a classroom practice cue.
const films={
 under:[
 ['기본 자세','oweOC03F5-Y'],
 ['혼자 올리기','a7o-VFpxiZA','혼자 공을 띄워 두 팔로 받아요','처음에는 한 번 올리고 잡아요. 익숙해지면 제자리에서 두 번, 세 번 이어 보세요.'],
 ['원바운드','FCY8A6qEPKE','한 번 튀긴 공을 받아요','짝이 던진 공이 바닥에 한 번 튀면 공 뒤로 이동해 두 팔로 올려요.'],
 ['짝과 패스','NJOHXIj8lbU','짝에게 언더핸드로 보내요','짝이 한두 걸음 안에서 받을 수 있게 높이와 방향을 맞춰요.'],
 ['네트 넘기기','0g31AAjBbxo','네트 너머로 패스를 보내요','짝과 네트를 사이에 두고 서서 공이 네트를 여유 있게 넘도록 올려요.']
 ],
 over:[
 ['기본 자세','2Ur7_dBcIZo'],
 ['혼자 올리기','JelzqjeO-Vg','이마 위로 공을 올려요','공을 살짝 띄우고 손가락으로 위로 밀어요. 공이 다시 이마 위로 오도록 조절해요.'],
 ['원바운드','HSbA3pmIc_s','튄 공 아래로 이동해요','짝이 보내 준 공이 한 번 튀면 이마 위에서 만나도록 발을 움직여요.'],
 ['짝과 패스','fk3FC2KuAnQ','짝의 이마 위를 향해 보내요','짝이 공을 받기 편하도록 높이 올려요. 서로 몇 번 이어 가는지 세어 보세요.'],
 ['네트 넘기기','egEym1XEzYc','두 손으로 네트 너머에 보내요','무릎과 팔을 함께 펴며 짝이 서 있는 곳으로 공을 보내요.']
 ],
 low:[
 ['기본 자세','W7js544wwtA'],
 ['혼자 치기','8kojqMjU42k','공을 놓고 아래에서 쳐요','한 손에 공을 올려놓고 살짝 놓은 뒤 반대 손으로 쳐요. 공이 곧게 가는지 살펴봐요.'],
 ['짝과 서브','G9BT8mrRDsE','짝과 번갈아 서브해요','가까운 거리에서 시작해요. 짝이 공을 받은 뒤 역할을 바꿔요.'],
 ['네트 넘기기','r7BdpVtNjSk','네트 너머 짝에게 서브해요','먼저 네트를 넘기는 데 집중하고 익숙해지면 조금씩 뒤로 가요.'],
 ['목표 맞히기','YAMhlHQvBhI','보낼 곳을 정하고 서브해요','빈 곳에 목표를 정해요. 공이 떨어진 곳을 보고 방향을 조금씩 바꿔요.']
 ],
 high:[
 ['팔 스윙','j_1RLXLAszo'],
 ['발 디딤','9cA7lcWduuY','발을 디디며 팔을 뻗어요','오른손으로 칠 때는 왼발을 앞으로 디뎌요. 왼손으로 칠 때는 반대로 해요.'],
 ['공 치기','Gi1SJnJdBSI','띄운 공을 손바닥으로 쳐요','처음에는 짧은 거리에서 손바닥 한가운데에 공을 맞히는 연습을 해요.'],
 ['짝과 서브','iR_RI6Adrew','짝을 향해 서브를 보내요','짝이 준비되면 서브해요. 공이 똑바로 날아가는지 서로 알려 주세요.'],
 ['코트 연습','CJzgdoU4p-w','코트에서 서브를 넣어 봐요','네트 너머 빈 곳을 바라보고 서브해요. 공이 코트 안에 몇 번 들어갔는지 세어 봐요.']
 ],
 spike:[
 ['팔 스윙','6pAexe_aJW8'],
 ['점프 스텝','Bpgs0YtGFwo','발을 디디고 뛰어올라요','공 없이 발을 디디는 순서와 팔을 뒤에서 앞으로 흔드는 타이밍을 맞춰요. 두 발로 부드럽게 착지해요.'],
 ['짝과 치기','BFWljK2cRJo','짝과 스파이크를 주고받아요','짝과 거리를 두고 공을 바닥으로 가볍게 쳐요. 한 번 튀어 짝에게 가도록 힘을 조절해요.'],
 ['공 때리기','ZQx00PqKfww','공을 띄우고 직접 때려 봐요','손을 높이 뻗어 몸 앞에서 공을 만나요. 공이 어디로 튀는지 살펴봐요.'],
 ['점프 공격','rXSHoUlwJvA','짝이 올린 공을 점프해서 쳐요','공이 올라가는 모습을 보고 발을 디뎌요. 네트에 닿지 않도록 거리를 두고 착지해요.'],
 ['연결 연습','Tbt4JMPFhpA','패스와 토스를 공격으로 이어요','받는 사람, 올리는 사람, 공격하는 사람을 정해요. 한 번씩 공격한 뒤 역할을 바꿔요.']
 ]
}
function showFilm(name,id){
 const stage=$('#vb-stage')
 $('#vb-step').textContent='대한배구협회'
 $('#vb-source').href='https://www.youtube.com/watch?v='+id
 stage.innerHTML='<div class="film-cover"><p>대한배구협회 배구 교실</p><h2>'+name+'</h2><button class="primary film-play">▶ 실사 시범 재생</button></div>'
 $('.film-play').onclick=()=>{
 stage.innerHTML=`<iframe class="skill-film" title="${name} 강습" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${lessonSound.enabled?0:1}&rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
 }
}
function render(){
 stop()
 const all=lessons(),[,,cases]=all[chapter], [,title,lead,tip]=cases[choice]
 modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(nine)))
 $('.chapters').innerHTML=all.map(([id,name],i)=>`<a href="#volleyball/${id}" ${i===chapter?'aria-current="page"':''}><span>0${i+1}</span>${name}</a>`).join('')
 $('h1').textContent=title
 $('.lead').textContent=lead
 $('.insight').textContent=tip.replaceAll(' m',' m')
 $('#vb-cases').innerHTML=cases.map(([name],i)=>`<button aria-pressed="${i===choice}">${name}</button>`).join('')
 $('.demo-index').textContent='초등 생활체육 '+(nine?'9':'6')+'인제 · '+cases[choice][0]
 $('#vb-next').textContent=choice+1<cases.length?'다음 장면 →':chapter===5?'처음으로':'다음 단원 →'
 const film=films[cases[choice][4]]
 $('#vb-situation').textContent=film?'연습 동작':'상황 선택'
 $('#vb-source').hidden=!film
 play.hidden=slider.hidden=!!film
 if(cases[choice][4]==='pro')$('.demo-index').textContent='국제 경기·국내 프로배구 6인제'
 $('#vb-training').hidden=!film
 if(film){
   const [step,id,heading,task]=film[drill]
   $('#vb-drills').innerHTML=film.map(([name],i)=>`<button aria-pressed="${i===drill}">${name}</button>`).join('')
   $('h1').textContent=heading||title
   $('.lead').textContent=task||lead
   $('.insight').textContent=drill===0?tip:(['under','over'].includes(cases[choice][4])&&drill===2?'원바운드는 공에 익숙해지는 연습이에요. 실제 경기에서는 공이 바닥에 닿으면 랠리가 끝나요.':'연습할 때 기억해요 · '+tip)
   $('.demo-index').textContent=cases[choice][0]+' · '+(drill+1)+' / '+film.length+' · '+step
   $('#vb-next').textContent=drill+1<film.length?'다음 연습 →':choice+1<cases.length?'다음 동작 →':'처음으로'
   return showFilm(cases[choice][0]+' · '+step,id)
 }
 t=0
 draw()
 stop()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run()
}
modes.forEach((b,i)=>b.onclick=()=>{nine=!!i;render()})
$('#vb-drills').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 drill=[...e.currentTarget.children].indexOf(e.target)
 render()
}
$('#vb-cases').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 drill=0
 choice=[...e.currentTarget.children].indexOf(e.target)
 render()
}
play.onclick=()=>frame?stop():run()
slider.oninput=()=>{t=slider.value/1000;stop();draw()}
$('#vb-next').onclick=()=>{
 const all=lessons()
 const group=films[all[chapter][2][choice][4]]
 if(group&&drill+1<group.length){drill++;render();return}
 drill=0
 if(choice+1<all[chapter][2].length){choice++;render()}
 else location.hash='volleyball/'+all[(chapter+1)%all.length][0]
}
function route(){
 stop()
 const [sport,id,scene]=location.hash.slice(1).split('/')
 if(sport!=='volleyball'){ $('#vb-stage').replaceChildren();return }
 chapter=Math.max(0,lessons().findIndex(row=>row[0]===id))
 drill=0
 choice=Math.max(0,lessons()[chapter][2].findIndex(row=>row[4]===scene))
 render()
}
addEventListener('hashchange',route)
route()
})()
