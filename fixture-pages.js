"use strict";
function fixturePages(rows,el){
  let groups=[],order=[],view="main",group=0,page=0,zoom=false,knockout=false;
  let bar,info,body,prev,next,picker,zoomButton,controls,active;
  const button=(text,action)=>{
    const b=el("button","fp-button",text);
    b.type="button"; b.onclick=action;
    return b;
  };
  function select(label,values,current,change){
    const field=el("select","fp-select");
    field.setAttribute("aria-label",label);
    values.forEach((value,i)=>field.add(new Option(value,String(i))));
    field.value=String(current);
    field.onchange=()=>change(Number(field.value));
    return field;
  }
  const workspace=rows.closest(".fixture-workspace");
  const roster=workspace.querySelector(".fixture-roster");
  const rosterButton=button("참가 팀 보기",()=>showRoster(roster.hidden));
  rosterButton.setAttribute("aria-controls","fixture-team-list");
  workspace.querySelector(".fixture-board .result-header-tools").prepend(rosterButton);
  rosterButton.hidden=true;
  const positions=new Map();
  function showRoster(visible){
    roster.hidden=!visible;
    workspace.classList.toggle("fp-wide",!visible);
    rosterButton.textContent=visible?"명단 접기":"참가 팀 보기";
    rosterButton.setAttribute("aria-expanded",String(visible));
  }
  function reset(){
    positions.clear();
    showRoster(true);
    rosterButton.hidden=true;
    rows.classList.remove("fp");
    groups=[];order=[];group=page=0;view="main";zoom=false;
  }
  function openView(key){
    view=key;page=positions.get(group+view)||0;zoom=false;
    mount();
  }
  function mount(){
    if(group>=groups.length)group=0;
    if(!groups.length)return;
    if(view==="order"&&!order.length)view="main";
    if(rosterButton.hidden){
      rosterButton.hidden=false;
      showRoster(false);
      requestAnimationFrame(()=>{
        if(!rows.isConnected||!rows.offsetWidth||!window.frameElement)return;
        const frame=window.frameElement;
        const bottom=frame.getBoundingClientRect().top+rows.getBoundingClientRect().bottom;
        if(bottom>window.parent.innerHeight+2)rows.scrollIntoView({block:"nearest"});
      });
    }
    rows.classList.add("fp");
    bar=el("div","fp-bar");
    const tabs=el("div","fp-tabs");
    for(const [key,name] of [["main",knockout?"대진도":"경기 일정"],["rank","순위표"],["order","진행 순서"]]){
      if(key==="order"&&!order.length)continue;
      const tab=button(name,()=>openView(key));
      tab.setAttribute("aria-pressed",String(key===view));
      tabs.append(tab);
    }
    bar.append(tabs);
    if(groups.length>1&&view!=="order"&&(!knockout||view==="main")){
      bar.append(select(knockout?"결정전 선택":"리그 선택",groups.map(g=>g.title),group,i=>{
        group=i;page=positions.get(group+view)||0;update();
      }));
    }
    controls=el("div","fp-pager");
    prev=button("‹ 이전",()=>{page--;update()});
    next=button("다음 ›",()=>{page++;update()});
    picker=select("페이지 이동",[],0,i=>{page=i;update()});
    controls.append(prev,picker,next);
    zoomButton=button(zoom?"전체 맞춤":"확대",()=>{zoom=!zoom;update()});
    const chart=knockout&&view==="main";
    bar.append(chart?zoomButton:controls);
    info=el("div","fp-info");
    info.setAttribute("aria-live","polite");
    if(body)observer.unobserve(body);
    body=el("div","fp-body");
    observer.observe(body);
    rows.replaceChildren(bar,info,body);
    update();
  }
  function paginate(items,size,label){
    const count=Math.max(1,Math.ceil(items.length/size));
    page=Math.max(0,Math.min(count-1,page));
    if(picker.length!==count){
      picker.replaceChildren();
      for(let i=0;i<count;i++)picker.add(new Option((i+1)+" / "+count,String(i)));
    }
    picker.value=String(page);
    prev.disabled=!page;next.disabled=page===count-1;
    const start=page*size;
    const visible=items.slice(start,start+size);
    info.append(el("strong","",label),el("span","",items.length?(start+1)+"–"+(start+visible.length)+" / "+items.length:"경기 없음"));
    return visible;
  }
  // Measure each roster once at the available width, rather than every pairing.
  function rowHeight(g,width,rank){
    const key=(rank?"rank":"game")+width;
    if(g.sizes.has(key))return g.sizes.get(key);
    const probe=el("div","fp-measure");
    probe.style.width=width+"px";
    if(rank)probe.append(g.table.cloneNode(true));
    else{
      for(const row of g.table.tBodies[0].rows){
        const side=el("button","match-side");
        side.append(el("span","match-team-name",row.cells[0].firstChild.textContent));
        const members=row.querySelector(".standings-team-members");
        if(members)side.append(el("span","match-members",members.textContent));
        const game=el("div","fp-game"),match=el("div","league-match");
        match.append(side);game.append(el("b"),match);probe.append(game);
      }
    }
    if(!rank)for(const note of g.items.filter(item=>item.classList.contains("fp-note")))probe.append(note.cloneNode(true));
    body.append(probe);
    const heights=Array.from(probe.querySelectorAll(rank?"tbody tr":".fp-game"),r=>r.offsetHeight);
    const size=Math.max(rank?46:50,...heights)+1;
    probe.remove();
    g.sizes.set(key,size);
    return size;
  }
  function listSize(items,style,h){
    const list=el("ul",style);
    body.append(list);
    const longest=items.reduce((best,row)=>!best||row.textContent.length>best.textContent.length?row:best,null);
    if(longest)list.append(longest.cloneNode(true));
    const height=Math.max(40,list.offsetHeight+5);
    list.remove();
    return Math.max(1,Math.floor(h/height));
  }
  function update(){
    if(!groups.length||!body?.isConnected)return;
    const g=groups[group],h=body.clientHeight,w=body.clientWidth;
    const keep=document.activeElement;
    info.replaceChildren();body.replaceChildren();
    body.className="fp-body";
    if(view==="order"){
      const list=el("ol","fp-order");
      const visible=paginate(order,listSize(order,"fp-order",h),"진행 순서 · 같은 라운드만 동시 진행");
      for(const row of visible)list.append(row);
      body.append(list);
    }else if(view==="rank"){
      const rate=row=>{
        const wins=Number(row.cells[1].textContent),played=wins+Number(row.cells[2].textContent);
        return played?wins/played:-1;
      };
      const items=knockout?groups[0].ranks:[...g.table.tBodies[0].rows].sort((a,b)=>rate(b)-rate(a));
      const visible=paginate(items,knockout?listSize(items,"fp-rank",h):Math.max(1,Math.floor((h-36)/rowHeight(g,w,true))),knockout?"최종 순위":g.title+" · 승률 순");
      if(knockout){
        const list=el("ul","fp-rank");
        list.append(...visible);body.append(list);
      }else{
        const table=g.table.cloneNode(false);
        table.append(g.table.tHead.cloneNode(true));
        const tbody=table.createTBody();
        visible.forEach(row=>{
          const copy=row.cloneNode(true);
          copy.cells[0].title=copy.cells[0].innerText;
          tbody.append(copy);
        });
        body.append(table);
      }
    }else if(knockout){
      const chart=g.chart;
      const scale=Math.min(w/parseFloat(chart.style.width),h/parseFloat(chart.style.height),1.55);
      const factor=zoom?Math.max(1.25,scale*1.5):scale;
      chart.style.zoom=String(Math.max(.01,factor));
      zoomButton.textContent=zoom?"전체 맞춤":"확대";
      info.append(el("strong","",g.title+" · "+g.progress),el("span","",groups[0].ranks[0]?.firstChild?.textContent||""));
      body.classList.add("fp-tree");
      body.append(chart);
      body.scrollLeft=Math.max(0,(body.scrollWidth-w)/2);
    }else{
      const cols=Math.min(3,Math.max(1,Math.floor((w+10)/324)));
      const height=rowHeight(g,Math.floor((w-10*(cols-1))/cols),false);
      const perColumn=Math.max(1,Math.floor((h+6)/(height+6)));
      const visible=paginate(g.items,perColumn*cols,g.title+" · "+g.matches.filter(m=>m.querySelector('[aria-pressed=true]')).length+" / "+g.matches.length+"경기 완료");
      const grid=el("div","fp-games");
      grid.style.gridTemplateColumns="repeat("+cols+",minmax(0,1fr))";
      grid.style.gridTemplateRows="repeat("+Math.min(perColumn,Math.ceil(visible.length/cols))+","+height+"px)";
      grid.append(...visible);
      body.append(grid);
    }
    positions.set(group+view,page);
    if(keep&&body.contains(keep))keep.focus({preventScroll:true});
  }
  function orderItems(details){
    if(!details)return [];
    const items=[];
    for(const li of details.querySelectorAll("li")){
      for(const game of li.textContent.split(" / ")){
        const row=el("li","");
        row.append(el("b","",li.value+"R"),el("span","",game));
        row.title=game;items.push(row);
      }
    }
    return items;
  }
  function league(grid,details){
    knockout=false;order=orderItems(details);
    groups=[...grid.children].map(section=>{
      const items=[],matches=[];
      for(const round of section.querySelectorAll(".league-round")){
        const title=round.firstChild.textContent;
        for(const line of [...round.children].slice(1)){
          const row=el("div","fp-game");
          const badge=el("b","",title.replace("라운드","R"));
          row.append(badge,line);
          if(line.matches(".league-match"))matches.push(line);
          else row.classList.add("fp-note");
          items.push(row);
        }
      }
      return {title:section.querySelector("h3").textContent,items,matches,sizes:new Map(),table:section.querySelector("table")};
    });
    mount();
  }
  function bracket(ranks,details){
    knockout=true;order=orderItems(details);
    groups=[...rows.querySelectorAll(".bracket-section")].map(section=>{
      const chart=section.querySelector(".bracket-chart");
      const games=chart.querySelectorAll(".bracket-game");
      for(const card of games){
        const won=card.querySelector('[aria-pressed=true]');
        card.classList.toggle("fp-done",!!won);
      }
      return {title:section.querySelector("h3").textContent,chart,ranks:[...ranks.querySelectorAll("li")],
        progress:chart.querySelectorAll(".fp-done").length+" / "+games.length+"경기 완료"};
    });
    mount();
  }
  const observer=new ResizeObserver(()=>{
    if(groups.length)update();
  });

  return {reset,league,bracket,update};
}
