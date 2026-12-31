"use strict";
// Keep only the open class on this device. The two legacy keys remain compatible with Excel and older versions.
function peWorkspace(model,changed) {
  const key="pe-class.workspace.v1", rosterKey="pe-class.teams.roster.v1", fixturesKey="pe-class.fixtures.v1";
  const keys=[rosterKey,fixturesKey,key];
  let file=null,dirty=false,problem="",last="",switching=false,year,fixtureFailure=false;
  const schoolYear=()=>{const d=new Date();return d.getFullYear()-(d.getMonth()<2?1:0);};
  const has=data=>!!(data.roster.length||data.formation.teams.length||data.fixtures);
  function state(){return {file,dirty,problem:fixtureFailure?"경기 기록을 브라우저에 저장하지 못했어요. 드라이브에 저장하세요.":problem,previous:year && year<schoolYear(),hasData:has(model.capture())};}
  function write(data) {
    if (!has(data)) {localStorage.removeItem(key);file=null;dirty=false;year=undefined;return;}
    year ||= schoolYear();
    localStorage.setItem(key,JSON.stringify({file,dirty,year,formation:data.formation}));
  }
  function resume() {
    switching=true;
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      const data=model.capture();
      file=null;dirty=has(data);year=undefined;
      if (saved) {
        const full={...data,formation:saved.formation};
        model.validate(full);
        model.restore(full,true);
        file=saved.file;dirty=!!saved.dirty;year=saved.year;
      } else if (has(data)) write(data);
      problem="";
    } catch {problem="브라우저 기록을 확인할 수 없어요. 저장 공간과 현재 명단을 확인해 주세요.";}
    finally {last=JSON.stringify(model.capture());switching=false;changed();}
  }
  function track() {
    if (switching) return;
    const data=model.capture(),next=JSON.stringify(data);
    if (next===last) return;
    last=next;dirty=has(data);
    try {write(data);problem="";}
    catch {problem="이 기기에 저장하지 못했습니다. 창을 닫기 전에 구글 드라이브에 저장하세요.";}
    changed();
  }
  function replace(data,source) {
    try {model.validate(data);}
    catch {throw new Error("이 파일은 열 수 없어요. 기존 작업은 유지됩니다. 체육 교실 파일인지 확인하세요.");}
    const before=JSON.parse(JSON.stringify(model.capture()));
    const old={file,dirty,year},backup=keys.map(k=>localStorage.getItem(k));
    switching=true;
    try {
      model.restore(data);
      const current=model.capture();
      if (current.roster.length) localStorage.setItem(rosterKey,JSON.stringify({schema:1,students:current.roster}));
      else localStorage.removeItem(rosterKey);
      if (current.fixtures) localStorage.setItem(fixturesKey,JSON.stringify(current.fixtures));
      else localStorage.removeItem(fixturesKey);
      file=source;dirty=false;year=schoolYear();
      write(current);problem="";fixtureFailure=false;
    } catch {
      ({file,dirty,year}=old);
      model.restore(before);
      keys.forEach((k,i)=>backup[i]===null?localStorage.removeItem(k):localStorage.setItem(k,backup[i]));
      throw new Error("파일을 적용하지 못했어요. 브라우저 저장 공간을 확인하세요.");
    } finally {last=JSON.stringify(model.capture());switching=false;changed();}
  }
  function link(source) {
    file=source;dirty=!source && has(model.capture());
    try {write(model.capture());}
    catch {problem="파일 연결 정보를 이 기기에 저장하지 못했습니다.";}
    changed();
  }
  function forget(){
    localStorage.removeItem(key);
    file=null;dirty=false;year=undefined;
  }
  // Existing controls save after a confirmed edit, not while typing a student's name.
  for (const type of ["click","input","change"]) document.addEventListener(type,e=>{
    if (e.target.closest("#pe-files,.pe-tools,.pe-head-actions,#editor") && e.target.id!=="save-roster") return;
    if (e.target.id==="delete-confirm") {last=JSON.stringify(model.capture());return;}
    if (type==="input" && !["team-count","team-capacity"].includes(e.target.id)) return;
    track();
  });
  window.addEventListener("pe-fixtures-saved",()=>{
    const retry=fixtureFailure;fixtureFailure=false;track();if(retry)changed();
  });
  window.addEventListener("pe-fixtures-failed",()=>{fixtureFailure=true;track();changed();});
  let refresh;
  window.addEventListener("storage",e=>{
    if (e.key && !keys.includes(e.key)) return;
    clearTimeout(refresh);
    refresh=setTimeout(resume,35);
  });
  resume();
  return {state,replace,link,forget,track};
}
