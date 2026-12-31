"use strict";
// Public web client ID only. No client secret or teacher credentials belong here.
window.PEDrive = (() => {
  const clientId = document.querySelector('meta[name="pe-drive-client"]')?.content.trim();
  const scope = "https://www.googleapis.com/auth/drive.file";
  const fields = "id,title,modifiedDate,version,headRevisionId,md5Checksum,etag,ownedByMe,shared,fileSize,labels(trashed),properties(key,value,visibility)";
  const marker = {key:"peClassFormat",value:"workspace1",visibility:"PRIVATE"};
  const limit = 4 * 1024 * 1024;
  let loading, token = "", expires = 0, profile = null, generation = 0, cancelLogin;
  const conflict = () => new Error("다른 기기에서 파일이 바뀌었습니다. 새 파일로 저장하거나 목록을 새로고침하고 최신 파일을 열어 주세요.");
  function logout() { generation++; token = ""; expires = 0; profile = null; cancelLogin?.(); }
  function account() { if (Date.now() >= expires && token) logout(); return profile; }
  async function prepare() {
    if (!clientId) throw new Error("구글 로그인 설정이 필요한 사이트입니다. 브라우저 저장과 엑셀 기능은 계속 사용할 수 있어요.");
    if (window.google?.accounts?.oauth2) return;
    if (!loading) loading = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      const timer = setTimeout(failed,15000);
      function failed() {
        clearTimeout(timer); loading = null; script.remove();
        reject(new Error("구글 로그인에 연결할 수 없습니다. 인터넷 연결과 브라우저 차단 설정을 확인하세요."));
      }
      script.onload = () => {
        clearTimeout(timer);
        if (window.google?.accounts?.oauth2) resolve(); else failed();
      };
      script.onerror = failed;
      document.head.append(script);
    });
    await loading;
  }
  async function request(path, params, init = {}, upload = false) {
    if (!token || Date.now() >= expires) throw new Error("구글 로그인이 만료됐습니다. 다시 로그인하세요.");
    const current = generation;
    const url = new URL("https://www.googleapis.com/" + (upload ? "upload/" : "") + "drive/v2/" + path);
    url.search = new URLSearchParams(params);
    let r;
    try {
      r = await fetch(url,{...init,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",
        headers:{...init.headers,Authorization:"Bearer " + token},signal:AbortSignal.timeout(45000)});
    } catch { throw new Error("연결이 끊겼습니다. 이 기기 기록은 그대로예요. 다시 저장하기 전에 파일 목록을 확인하세요."); }
    if (current !== generation) throw new Error("계정이 변경되었습니다.");
    if (r.status === 401) { logout(); throw new Error("구글 로그인이 만료됐습니다. 다시 로그인하세요."); }
    if (r.status === 412 || r.status === 409) throw conflict();
    if (r.status === 404) throw new Error("파일을 찾을 수 없습니다. 계정과 휴지통을 확인하세요.");
    if (!r.ok) {
      const data = await r.json().catch(()=>null);
      const reason = data?.error?.errors?.[0]?.reason;
      if (reason === "accessNotConfigured") throw new Error("체육 교실의 구글 드라이브 연결 설정이 필요합니다. 운영자에게 알려 주세요.");
      if (reason === "storageQuotaExceeded") throw new Error("내 구글 드라이브의 저장 공간이 부족해요. 공간을 확보하고 다시 저장하세요.");
      if (r.status === 429 || r.status >= 500 || /rateLimitExceeded/i.test(reason)) throw new Error("구글 드라이브가 잠시 응답하지 않습니다. 잠시 후 파일 목록을 다시 확인하세요.");
      throw new Error("구글 드라이브 요청이 실패했습니다 ("+r.status+"). 계정 권한과 학교의 구글 드라이브 사용 설정을 확인하세요.");
    }
    if (Number(r.headers.get("Content-Length")) > limit) throw new Error("4MB 이하의 수업 파일만 열 수 있습니다.");
    const result = await r.json();
    if (current !== generation) throw new Error("계정이 변경되었습니다.");
    return result;
  }
  async function login() {
    if (!clientId || !window.google?.accounts?.oauth2) throw new Error("구글 로그인 준비가 끝나면 다시 시도해 주세요.");
    logout();
    const current = generation;
    const response = await new Promise((resolve,reject) => {
      const fail = error => {
        const reason = error?.type || error?.error;
        const message = {
          popup_closed:"구글 로그인 창을 닫았습니다. 이 브라우저의 수업은 그대로입니다.",
          access_denied:"구글 드라이브 사용을 허용해야 파일을 저장하고 열 수 있습니다.",
          popup_failed_to_open:"로그인 창이 차단됐습니다. 이 사이트의 팝업을 허용하고 다시 시도하세요.",
          origin_mismatch:"이 사이트 주소가 구글 로그인에 등록되지 않았습니다. 운영자에게 알려 주세요.",
          invalid_client:"구글 로그인 설정을 확인해야 합니다. 운영자에게 알려 주세요."
        }[reason];
        reject(new Error(message || "구글 로그인을 완료하지 못했습니다. 로그인 창을 닫고 다시 시도하세요."));
      };
      cancelLogin = () => fail({type:"popup_closed"});
      const client = google.accounts.oauth2.initTokenClient({client_id:clientId,scope,include_granted_scopes:false,
        callback:r => {
          if (r.error) return fail(r);
          if (!r.access_token || !google.accounts.oauth2.hasGrantedAllScopes(r,scope)) return fail({error:"access_denied"});
          resolve(r);
        },error_callback:fail});
      client.requestAccessToken({prompt:"select_account"});
    }).finally(()=>{
      if (generation === current) cancelLogin = null;
    });
    if (generation !== current) throw new Error("로그인이 취소되었습니다.");
    if (!Number.isFinite(Number(response.expires_in)) || Number(response.expires_in)<=60) throw new Error("구글 로그인이 만료됐습니다. 다시 로그인하세요.");
    token = response.access_token;
    expires = Date.now() + (Number(response.expires_in)-60)*1000;
    try {
      const {user} = await request("about",{fields:"user(displayName,permissionId,emailAddress)"});
      if (!user?.permissionId || generation !== current) throw new Error("계정을 확인할 수 없습니다.");
      profile = Object.freeze({id:user.permissionId,name:user.displayName || "내 계정",email:user.emailAddress || ""});
      return profile;
    } catch (err) { if (generation === current) logout(); throw err; }
  }
  const privateFile = f => f.ownedByMe === true && f.shared === false && f.labels?.trashed === false &&
    f.properties?.some(p=>p.key===marker.key && p.value===marker.value && p.visibility==="PRIVATE");
  function describe(f) {
    if (!privateFile(f) || !f.etag || !f.version || !account()) throw new Error("본인 소유의 비공개 체육 교실 파일만 사용할 수 있습니다.");
    return {id:f.id,name:f.title.replace(/\.json$/i,""),date:f.modifiedDate,version:f.version,
      owner:profile.id,etag:f.etag,size:Number(f.fileSize),revision:f.headRevisionId,checksum:f.md5Checksum};
  }
  // Drive can increment the file version for metadata-only changes after upload.
  function sameContent(a,b) {
    if (a.id!==b.id || a.owner!==b.owner || a.name!==b.name) return false;
    if (a.checksum && b.checksum) return a.checksum===b.checksum && a.size===b.size;
    if (a.revision && b.revision) return a.revision===b.revision;
    return a.version===b.version;
  }
  async function list() {
    const items = [];
    const current = generation;
    let pageToken;
    do {
      const page = await request("files",{q:"trashed = false and 'me' in owners and properties has { key='peClassFormat' and value='workspace1' and visibility='PRIVATE' }",
        fields:"nextPageToken,items("+fields+")",maxResults:100,orderBy:"modifiedDate desc",...(pageToken?{pageToken}:{})});
      if (current !== generation) throw new Error("계정이 변경되었습니다.");
      items.push(...(page.items || []).filter(privateFile).map(describe));
      pageToken = page.nextPageToken;
    } while (pageToken);
    return items;
  }
  const filePath = f => "files/" + encodeURIComponent(f.id);
  async function check(f) {
    if (!account() || f.owner !== profile.id || !/^[\w-]+$/.test(f.id)) throw new Error("파일을 저장한 계정으로 로그인하세요.");
    const latest = describe(await request(filePath(f),{fields}));
    if (!sameContent(f,latest)) throw conflict();
    return latest;
  }
  async function read(file) {
    const f = await check(file);
    if (!(f.size > 0 && f.size <= limit)) throw new Error("4MB 이하의 체육 교실 파일만 열 수 있습니다.");
    // Media and metadata can have different ETags. Verify the content before and after fetching.
    const body = await request(filePath(f),{alt:"media"});
    await check(f);
    return body;
  }
  async function save(name,data,file) {
    const json = JSON.stringify(data);
    if (new Blob([json]).size > limit) throw new Error("파일이 4MB를 넘습니다. 학급이나 경기 수를 줄여 주세요.");
    if (file) {
      const f = await check(file);
      return describe(await request(filePath(f),{uploadType:"media",fields},{method:"PUT",
        headers:{"Content-Type":"application/json","If-Match":f.etag},body:json},true));
    }
    const boundary = "pe_"+crypto.randomUUID();
    const meta = {title:name+".json",mimeType:"application/json",properties:[marker]};
    const body = [JSON.stringify(meta),json].map(s=>"--"+boundary+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+s+"\r\n").join("")+"--"+boundary+"--\r\n";
    // Override domain-wide sharing defaults. Create in My Drive, never in a shared folder.
    return describe(await request("files",{uploadType:"multipart",visibility:"PRIVATE",convert:"false",fields},{method:"POST",
      headers:{"Content-Type":"multipart/related; boundary="+boundary},body},true));
  }
  async function trash(file) {
    const f = await check(file);
    await request(filePath(f)+"/trash",{fields:"id"},{method:"POST",headers:{"If-Match":f.etag}});
  }
  return Object.freeze({prepare,login,logout,account,list,read,save,trash,sameContent});
})();
