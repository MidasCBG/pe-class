"use strict";
const TeamFiles = (() => {
  const paths={
    folder:"M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18",
    device:"M4 3h16a2 2 0 0 1 2 2v11H2V5a2 2 0 0 1 2-2Z M2 7h20 M8 21h8 M12 16v5 M5 5h.1 M8 5h.1",
    cloud:"M7 19a5 5 0 1 1 .3-10 6.5 6.5 0 0 1 12.4 1.5A4.3 4.3 0 0 1 19 19H7Z",
    upload:"M12 16V3 M7 8l5-5 5 5 M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
    account:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M5 19c2-6 12-6 14 0",
    help:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3 M12 17h.01",
    close:"M6 6l12 12M6 18 18 6",trash:"M3 6h18 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7 M14 10v7",
    file:"M5 3h9l5 5v13H5z M14 3v6h5M9 13h6M9 17h4"
  };
  const node=(tag,cls="",text="")=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
  function icon(type){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
    const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d",paths[type]);svg.append(path);
    return svg;
  }
  function button(label,run,cls="",image) {
    const b=node("button",cls,label); b.type="button";
    if (image) b.prepend(icon(image));
    b.addEventListener("click",run);
    return b;
  }
  const stamp=value=>new Date(value).toLocaleString("ko-KR",{year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
  const saveScope="어느 화면에서 저장해도 팀편성과 대진편성이 한 파일에 담겨요.";
  const saveFirst="다른 기기에서 보려면 먼저 [드라이브에 저장]을 누르세요.";
  const help=[
    ["팀·대진 만들기",[
      ["학생 명단 입력","[명단 입력]에서 반·번호·성별·이름을 적고 [이 브라우저에 저장]을 누르세요. 저장한 명단은 [편집]으로 수정해요. PC에서는 [엑셀 양식]을 채운 뒤 [엑셀 불러오기]로 등록할 수도 있어요.",
        "roster","PC의 학생 명단 아래에 있는 명단 입력, 엑셀 양식, 엑셀 불러오기 버튼",627,59],
      ["팀 나누기","편성할 반을 선택하고 결석한 학생은 [제외]하세요. 편성 조건과 팀 수, 팀당 인원수 또는 개인전을 정한 뒤 [팀편성하기]를 누르세요. 결과에서 팀원을 바꿀 수 있어요.",
        "size","편성 기준에서 팀 수를 선택하고 4팀으로 설정한 모습",558,128],
      ["대진표 만들기","대진편성에서 [팀편성 가져오기]를 누르세요. 참가 팀을 확인하고 토너먼트 또는 리그와 기록 방식을 선택한 뒤 [대진표 만들기]를 누르세요.",
        "import","참가 팀 제목 오른쪽에 있는 팀편성 가져오기 버튼",597,83,
        "다른 팀을 가져오면 기존 대진표와 경기 결과가 지워져요. 이전 경기를 보관하려면 먼저 드라이브에 저장하세요."],
      ["경기 결과 기록","‘승리 팀 선택’에서는 이긴 팀을 누르세요. ‘점수 입력’에서는 대진표의 [점수]를 눌러 두 팀의 점수를 적고 [점수 기록]을 누르세요. 결과는 이 브라우저에 자동 저장돼요.",
        "score","1팀 21점, 4팀 16점을 입력한 모습",261,96]
    ]],
    ["저장·이어하기",[
      ["같은 기기에서 계속하기","같은 브라우저로 다시 열면 마지막 작업이 남아 있어요. 구글 드라이브에서 매번 불러올 필요가 없어요. 엑셀·이미지는 이 기기에 별도 파일로 내려받아요. 대진편성에서 내려받은 엑셀은 [엑셀 불러오기]로 다시 열 수 있어요."],
      ["다른 기기에서 보려면 직접 저장","팀편성이나 대진편성 오른쪽 위 [구글 로그인]에서 계정을 선택하고 [드라이브에 저장]을 누르세요. "+saveScope+" 전체 명단과 학생 특성, 팀, 대진표, 경기 결과가 로그인한 계정의 구글 드라이브에 저장돼요. 아래 두 방법 중 하나를 선택하세요.",
        "cloud","파란색 내 구글 드라이브 영역의 파일 열기와 드라이브에 저장 버튼",636,212],
      ["처음 저장하거나 종목을 나눌 때","반과 종목을 넣어 파일 이름을 정하세요. [새 파일로 저장]을 누른 뒤 확인 창에서 [드라이브에 저장]을 누르세요. 기존 파일은 그대로 남아요.",
        "new","6학년 2반 배구 결승이라는 이름으로 새 파일 만들기",588,219],
      ["기존 파일에 경기 결과를 반영할 때","[기존 파일 덮어쓰기]에서 파일 이름과 저장 시각을 확인하세요. [덮어쓰기] → [덮어쓰기 확정]을 누르면 명단과 경기 결과가 함께 바뀌어요.",
        "overwrite","기존 파일 목록에서 배구 리그를 선택하고 아래 덮어쓰기 버튼을 누르는 화면",588,219,
        "다른 기기에서 먼저 수정했다면 현재 작업은 새 파일로 보관하세요."],
      ["PC와 휴대폰에서 이어서 사용하기","다른 기기에서 같은 구글 계정으로 로그인하세요. [파일 열기]에서 원하는 파일 옆 [열기]를 누르고 [파일 열기]로 확인하세요. 점수를 바꾼 뒤에는 다시 저장하고, 원래 기기에서도 최신 파일을 다시 여세요.",
        "open","배구 리그 파일 이름 옆 열기 버튼",588,87,
        "파일을 열면 이 브라우저의 명단과 대진표, 경기 결과가 바뀌어요. 필요한 기록은 먼저 저장하세요."]
    ]],
    ["기록 삭제",[
      ["학년말이나 공용 기기 반납 전","필요한 기록을 먼저 보관하세요. 초록색 ‘이 브라우저’에서 [수업 기록 삭제]를 누르고 한 번 더 확인하면 이 브라우저의 명단·특성·팀·대진표·경기 결과가 지워지고 앱의 구글 연결도 해제돼요. 구글 드라이브 파일은 남아요.",
        "device","이 브라우저 영역 오른쪽에 있는 수업 기록 삭제 버튼",594,50,
        "[연결 해제]만 하면 기록이 남아요. 사용한 기기와 브라우저마다 기록을 지우고 공용 기기에서는 구글 계정에서도 로그아웃하세요."],
      ["구글 드라이브 파일 삭제","[파일 열기]에서 파일 옆 휴지통을 누른 뒤 [휴지통으로 이동]을 선택하세요. 이 브라우저의 작업은 남아요. 복원과 영구 삭제는 구글 드라이브 휴지통에서 할 수 있어요.",
        "open","파일 오른쪽 끝, 열기 버튼 옆의 빨간 휴지통 버튼",588,87],
      ["학생 정보 관리","학생 실명 대신 별칭을 권장해요. 파일 이름에 학생 이름을 넣지 말고 수업 파일을 다른 사람과 공유하지 마세요. 내려받은 엑셀과 이미지도 각 기기에서 따로 삭제하세요."]
    ]]
  ];
  function init(model) {
    const drive=parent.PEDrive, dialog=document.getElementById("pe-files"), demo=!!drive?.demo;
    let cache,files=[],busy=false,flash="",view=0,authorizing=false;
    const bars=[...document.querySelectorAll(".pe-tools")];
    const status=node("p","pe-feedback");status.setAttribute("role","status");
    const content=node("div","pe-body");
    const title=node("h2");title.id="pe-title";
    const header=node("div","pe-header"),close=button("",()=>{
      if (authorizing) drive.logout();
      dialog.close();
    },"pe-icon","close");
    close.setAttribute("aria-label","닫기");
    header.append(title,close);
    dialog.append(header,status,content);
    function show(label) {
      view++; title.textContent=label;status.textContent="";content.replaceChildren();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop=0;
    }
    const line=(text,cls)=>content.append(node("p",cls,text));
    const error=err=>{status.textContent=err instanceof SyntaxError || err?.name==="SyntaxError" ? "파일을 읽을 수 없습니다. 올바른 수업 파일인지 확인하세요." : err.message;dialog.scrollTop=0;};
    const heads=bars.map(bar=>{
      const head=bar.previousElementSibling;
      const controls=node("div","pe-head-actions");
      const helpButton=button("사용법",guide,"pe-help","help");
      helpButton.setAttribute("aria-label","사용법");helpButton.title="사용법";
      const login=button("",()=>connect("open"),"pe-account-button","account");
      login.append(node("span"));
      controls.append(helpButton,login);
      const back=head.querySelector("#back-to-teams");
      if(back) head.prepend(back);
      head.append(controls);
      return login;
    });
    function syncAccount(){
      const account=drive?.account();
      for(const login of heads) {
        login.lastChild.textContent=account ? account.name : "구글 로그인";
        login.title=account ? account.name+" · 계정 및 구글 드라이브 파일 관리" : "구글 드라이브를 사용할 때만 로그인하세요.";
        login.classList.toggle("pe-signed",!!account);
      }
    }
    function space(type,title,mode){
      const box=node("section","pe-space pe-"+type);
      box.setAttribute("aria-label",title);
      const heading=node("div","pe-space-head");
      heading.append(icon(type),node("h3","",title),node("span","pe-mode",mode));
      box.append(heading);
      return box;
    }
    function refresh(){
      if (!cache) return;
      syncAccount();
      const {file,dirty,problem,previous,hasData}=cache.state();
      for (const bar of bars){
        const local=space("device","이 브라우저",problem?"저장 확인 필요":"자동 저장");
        const remote=space("cloud","내 구글 드라이브","직접 저장");
        const eraseButton=button("수업 기록 삭제",erase,"pe-link","trash");
        eraseButton.title="이 브라우저의 명단·팀·대진표·경기 결과 삭제";
        local.firstChild.append(eraseButton);
        local.append(node("p",problem?"pe-dirty":"",problem || (hasData?"이 브라우저에서 마지막 수업을 바로 이어갈 수 있어요.":"로그인 없이 명단과 경기 결과를 이곳에 보관해요.")));
        local.append(node("p",previous?"pe-aged":"pe-clean",previous?"지난 학년도 기록이 남아 있어요. 필요한 파일을 보관하고 수업 기록을 삭제하세요.":"공용 기기를 반납하거나 교실을 옮기기 전에 기록을 지워 주세요."));
        const buttons=node("div","pe-controls");
        buttons.append(button("파일 열기",()=>connect("open"),"","folder"),button("드라이브에 저장",()=>connect("save"),"pe-main","upload"));
        const detail=node("div","pe-cloud-detail");
        if (file) detail.append(node("strong","pe-filename",file.name));
        if (dirty) detail.append(node("p","pe-dirty","최근 변경 내용이 드라이브에 저장되지 않았어요."));
        else if (file) detail.append(node("p","","마지막 저장 · "+stamp(file.date)));
        const hint=node("div","pe-cloud-hint");
        hint.append(node("p","pe-scope",saveScope),node("p","",saveFirst));
        if (detail.childElementCount) remote.append(detail);
        remote.append(hint,buttons);
        bar.replaceChildren(local,remote);
        if (demo) bar.append(node("p","pe-demo","미리보기 · 가상 계정으로 연습하며 실제 구글 드라이브에는 저장되지 않아요."));
        if (flash) {
          const note=node("p","pe-done",flash);note.setAttribute("role","status");bar.append(note);
        }
      }
    }
    window.addEventListener("focus",syncAccount);
    window.addEventListener("team-view-change",syncAccount);
    cache=peWorkspace(model,()=>{flash="";refresh();});
    refresh();
    function erase(){
      document.getElementById("delete-dialog").showModal();
    }
    addEventListener("storage",e=>{
      if (e.key===null || (e.key==="pe-class.workspace.v1" && !e.newValue)){
        drive?.logout();dialog.close();files=[];
      }
    });
    function finish(text){dialog.close();flash=text;refresh();}
    function guide(){
      show("팀편성·대진편성 사용법");
      const nav=node("div","pe-tabs"),steps=node("div","pe-guide");
      steps.tabIndex=0;
      steps.setAttribute("role","region");
      function select(index) {
        [...nav.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
        const [label,items]=help[index];
        steps.setAttribute("aria-label",label);
        steps.replaceChildren();
        if(index===0) steps.append(node("p","pe-info","모든 수업 콘텐츠와 팀편성·대진편성은 로그인 없이 이용할 수 있어요. 구글 드라이브를 사용할 때만 로그인하세요."));
        let step=0;
        items.forEach(([name,text,image,alt,width,height,tip])=>{
          const part=node("section"),heading=node("h3","",name);
          const choice=image==="new"?"A":image==="overwrite"?"B":"";
          const badge=node("span",choice?"pe-choice":"",choice || String(++step));
          heading.prepend(badge);
          const copy=node("p");
          text.split(/\[([^\]]+)\]/).forEach((fragment,j)=>copy.append(j%2?node("strong","",fragment):fragment));
          part.append(heading,copy);
          if(image){
            const example=node("figure"),img=node("img");
            img.width=width;img.height=height;img.alt=alt;
            img.src="./guide-"+image+".png";
            example.append(node("figcaption","","화면 예시"),img);
            part.append(example);
          }
          if(tip) part.append(node("p","pe-warn",tip));
          steps.append(part);
        });
        steps.scrollTop=0;
        dialog.scrollTop=0;
      }
      help.forEach(([label],i)=>nav.append(button(label,()=>select(i))));
      content.append(nav,steps);select(0);
    }
    function locked(){return model.editing() || document.getElementById("load-fixtures-excel").disabled || document.getElementById("import").disabled;}
    async function run(fn,action="open"){
      if (busy) return;
      busy=true;dialog.setAttribute("aria-busy","true");dialog.querySelectorAll("button,input,select").forEach(b=>{if(!b.disabled){b.disabled=true;b.dataset.paused="1";}});
      status.textContent="처리 중입니다…";
      try {await fn();if(status.textContent==="처리 중입니다…") status.textContent="";}
      catch(err){error(err);}
      finally{
        busy=false;syncAccount();dialog.removeAttribute("aria-busy");dialog.querySelectorAll("[data-paused]").forEach(b=>{b.disabled=false;delete b.dataset.paused;});
        if(dialog.open && !drive.account() && !content.querySelector(".pe-login")) content.append(button("다시 로그인",()=>connect(action),"pe-login"));
      }
    }
    dialog.addEventListener("cancel",e=>{if(authorizing)drive.logout();else if(busy)e.preventDefault();});
    dialog.addEventListener("close",()=>{view++;files=[];});
    function connect(action) {
      cache.track();
      if (locked()) {show("명단 편집을 마쳐 주세요");line("[이 브라우저에 저장] 또는 [취소]를 누른 뒤 다시 이용하세요.");return;}
      if (!drive) {show("체육 교실에서 열어 주세요");line("첫 화면에서 팀편성 또는 대진편성으로 들어와 주세요.");return;}
      if (drive.account()) {load(action);return;}
      show(action==="save"?"구글 드라이브에 저장":"구글 로그인");
      const current=view;
      line(demo?"미리보기에서는 가상 계정으로 연습합니다. 실제 구글 로그인이나 파일 전송은 이루어지지 않습니다.":"본인 구글 계정으로 로그인하면 PC와 휴대폰에서 같은 파일을 열 수 있어요.","pe-info");
      line(saveScope+" 직접 저장할 때만 명단과 학생 특성, 팀, 대진표, 경기 결과가 로그인한 계정의 구글 드라이브로 전송돼요. 체육 교실에서 만든 내 비공개 파일만 관리할 수 있어요.");
      if (!demo) {
        line("계정을 구분하기 위해 구글의 이름과 이메일, 계정 식별자를 확인합니다. 이 브라우저에는 마지막 수업과 파일 연결 정보가 남아요.","pe-small");
        content.append(button("개인정보처리방침 보기 ↗",()=>parent.open("./privacy.html","_blank","noopener,noreferrer"),"pe-link"));
      }
      line("공용 기기에서는 사용 후 [수업 기록 삭제]를 눌러 주세요.","pe-warn");
      const login=button(demo?"미리보기 계정으로 시작":"구글 로그인",()=>run(async()=>{
        authorizing=true;close.disabled=false;
        status.textContent="구글 로그인 창에서 계정을 선택하세요.";
        try {await drive.login();}
        finally {authorizing=false;close.disabled=true;}
        if (!dialog.open || current!==view) return;
        status.textContent="수업 파일을 확인하고 있어요…";
        await fetchList(action);
      },action),"pe-main pe-login");
      login.disabled=true;content.append(login);
      drive.prepare().then(()=>{login.disabled=false;}).catch(err=>{
        if(current!==view)return;
        error(err);login.replaceWith(button("다시 시도",()=>connect(action)));
      });
    }
    function load(action){show("내 구글 드라이브");run(()=>fetchList(action),action);}
    function accountRow(){
      const account=drive.account();
      if (!account) return;
      const user=node("div","pe-account"),identity=node("div","",(demo?"미리보기":"내 구글 드라이브")+" · "+account.name);
      if (account.email) identity.append(node("small","",account.email));
      user.append(identity,button("연결 해제",()=>{drive.logout();finish("체육 교실에서 연결을 해제했습니다. 공용 기기에서는 수업 기록을 삭제하고 구글 계정에서도 로그아웃하세요.");},"pe-link"));
      content.append(user);
    }
    async function fetchList(action){
      try{files=await drive.list();}
      catch(err){show("내 구글 드라이브");accountRow();if(drive.account())content.append(button("다시 시도",()=>connect(action)));throw err;}
      library(action);
    }
    function library(action){
      const account=drive.account();
      if (!account) {connect(action);return;}
      show("내 구글 드라이브");
      accountRow();
      const tabs=node("div","pe-tabs");
      for(const [id,label] of [["open","파일 열기"],["save","드라이브에 저장"]]){
        const tab=button(label,()=>library(id));
        tab.setAttribute("aria-pressed",String(action===id));tabs.append(tab);
      }
      content.append(tabs);
      if(action==="save") return saveOptions();
      const caption=node("div","pe-account");
      caption.append(node("strong","",files.length+"개 · 최근 저장 순"),button("새로고침",()=>connect("open"),"pe-link"));
      content.append(caption);
      if(!files.length) line("아직 저장한 수업이 없어요. 팀을 편성하고 [드라이브에 저장]을 눌러 보세요.","pe-info");
      for(const f of files){
        const row=node("div","pe-item"),detail=node("div");
        detail.append(node("strong","",f.name),node("small","",stamp(f.date)+(cache.state().file?.id===f.id?" · 이 기기에서 작업 중":"")));
        const open=button("열기",()=>review(f,"open")),remove=button("",()=>review(f,"trash"),"pe-icon danger","trash");
        remove.setAttribute("aria-label",f.name+" 삭제");remove.title="구글 드라이브 휴지통으로 이동";row.append(icon("file"),detail,open,remove);content.append(row);
      }
      line("열면 이 브라우저의 명단과 팀, 대진표, 결과가 함께 바뀝니다. 공유 중인 파일은 표시하지 않아요. 휴지통 버튼은 구글 드라이브의 파일만 삭제합니다.","pe-small");
    }
    function saveOptions(){
      const {file,hasData}=cache.state();
      if (file && file.owner!==drive.account()?.id) {
        line("이 기기의 수업은 다른 계정에서 열었습니다. 연결을 해제하고 원래 계정으로 다시 로그인하거나 파일 열기에서 내 수업을 선택하세요.","pe-warn");
        return;
      }
      line(saveScope+" 로그인한 계정의 구글 드라이브에 저장돼요.","pe-info");
      if (!hasData) {line("명단을 저장하거나 대진표를 불러온 다음 수업을 저장하세요.","pe-info");return;}
      const label=node("label","","새 파일로 저장"),input=node("input");
      input.placeholder="예) 6학년 2반 배구 리그";input.maxLength=80;input.autocomplete="off";
      label.append(input);
      const copy=button("새 파일로 저장",()=>{
        const name=input.value.trim().replace(/\.json$/i,"").trim();
        if(!name||/[\u0000-\u001f/\\]/.test(name)) return error(new Error("파일명을 입력하세요. 경로 기호는 사용할 수 없습니다."));
        if(files.some(f=>f.name.normalize()===name.normalize())) return error(new Error("같은 이름이 있어요. 새 이름을 입력하거나 아래에서 덮어쓰기를 선택하세요."));
        review({name},"new");
      },"pe-main");
      const first=node("div","pe-savebox");first.append(label,copy);content.append(first);
      const second=node("div","pe-savebox"),target=node("select");
      const existing=node("label","","기존 파일 덮어쓰기");
      target.append(new Option("파일을 선택하세요",""));
      for(const f of files)target.append(new Option(f.name+" · "+stamp(f.date),f.id));
      if(file && files.some(f=>f.id===file.id))target.value=file.id;
      existing.append(target);
      const overwrite=button("덮어쓰기",()=>review(files.find(f=>f.id===target.value),"overwrite"));
      overwrite.disabled=!target.value;
      target.addEventListener("change",()=>overwrite.disabled=!target.value);
      second.append(existing,overwrite);content.append(second);
      line("현재 명단 전체와 학생 특성, 팀편성 결과, 대진표와 경기 결과가 함께 저장됩니다. 파일명에 학생 이름을 쓰지 마세요.","pe-small");
    }
    function review(f,kind) {
      const back=kind==="open"||kind==="trash"?"open":"save";
      const account=drive.account();
      if(!account){connect(back);return;}
      const {file,dirty,hasData}=cache.state();
      if (kind==="overwrite" && file?.id===f.id && !drive.sameContent(file,f)) {
        error(new Error("다른 기기에서 먼저 저장한 파일입니다. 내 기록을 새 파일로 저장하거나 최신 파일을 다시 여세요."));return;
      }
      const [label,detail,action]={
        open:["이 파일을 열까요?",hasData?(dirty?"이 기기에만 있는 변경 내용이 사라집니다. 필요한 경우 먼저 새 파일로 저장하세요.":"현재 명단과 팀, 대진표, 경기 결과가 이 파일로 바뀝니다."):"선택한 수업을 이 기기에서 이어서 사용합니다.","파일 열기"],
        trash:["휴지통으로 옮길까요?","구글 드라이브의 파일만 휴지통으로 옮깁니다. 브라우저에 있는 자료는 남습니다.","휴지통으로 이동"],
        new:["새 파일로 저장할까요?","명단과 학생 특성, 팀편성 결과, 대진표와 경기 결과를 이 계정의 구글 드라이브에 한 파일로 저장합니다.","드라이브에 저장"],
        overwrite:["기존 파일을 덮어쓸까요?",(file?.id!==f.id?"현재 작업과 다른 파일입니다. ":"")+"이 파일의 명단과 학생 특성, 팀편성 결과, 대진표와 경기 결과가 모두 현재 내용으로 바뀝니다.","덮어쓰기 확정"]
      }[kind];
      const before=JSON.stringify(model.capture()),previousFile=cache.state().file;
      show(label);
      line("구글 계정 · "+(account.email||account.name),"pe-small");
      const item=node("div","pe-info");item.append(node("strong","",f.name));
      if (f.date) item.append(node("small","","마지막 저장 · "+stamp(f.date)));
      content.append(item);line(detail,kind==="new"?"":"pe-warn");
      const actions=node("div","pe-actions");
      actions.append(button("취소",()=>library(back)),button(action,()=>run(async()=>{
        if (account.id!==drive.account()?.id) throw new Error("로그인이 만료되었거나 계정이 변경되었습니다. 다시 로그인하세요.");
        const unchanged=()=>{if(!dialog.isConnected || !dialog.open || locked() || previousFile?.id!==cache.state().file?.id || previousFile?.version!==cache.state().file?.version || before!==JSON.stringify(model.capture()))throw new Error("작업 내용이 달라졌습니다. 현재 내용을 다시 확인하세요.");};
        unchanged();
        if(kind==="open"){
          const data=await drive.read(f);unchanged();cache.replace(data,f);finish("‘"+f.name+"’ 파일을 열었습니다. 변경 내용을 다른 기기에서 보려면 드라이브에 다시 저장하세요.");
        }else if(kind==="trash"){
          await drive.trash(f);if(cache.state().file?.id===f.id)cache.link(null);
          files=files.filter(row=>row.id!==f.id);library("open");status.textContent="휴지통으로 옮겼습니다.";
        }else{
          const data=JSON.parse(before);
          if (previousFile && previousFile.owner!==drive.account()?.id) throw new Error("수업을 연 계정으로 다시 로그인하세요.");
          model.validate(data);
          const result=await drive.save(f.name,data,kind==="new"?null:f);
          unchanged();cache.link(result);finish((demo?"미리보기 저장 완료":"구글 드라이브 저장 완료")+" · 다른 기기에서는 같은 구글 계정으로 로그인하고 [파일 열기]에서 이 파일을 다시 여세요.");
        }
      },back),kind==="trash"?"pe-danger":"pe-main"));
      content.append(actions);
    }
    function route(){
      const [section,what]=parent.location.hash.split("/");
      if (what==="help" || what==="files"){
        parent.history.replaceState(parent.history.state,"",section);
        if(what==="help")guide();else connect("open");
      }
    }
    addEventListener("team-view-change",route);route();
    return {forget(){drive?.logout();cache.forget();flash="이 브라우저의 수업 기록을 지웠습니다. 구글 드라이브 파일은 그대로입니다.";refresh();}};
  }
  return {init};
})();
