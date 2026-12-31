"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const source=fs.readFileSync(require("node:path").join(__dirname,"../pe-drive.js"),"utf8");
function server(settings={}){
  const stored=new Map(),calls=[];
  const json=(data,status=200)=>new Response(JSON.stringify(data),{status});
  const fetch=async(url,opts)=>{
    calls.push({url,opts});
    assert.equal(url.origin,"https://www.googleapis.com");
    assert.equal(opts.headers.Authorization,"Bearer fake");
    if(settings.status)return json({error:{errors:[{reason:settings.reason}]}},settings.status);
    if(url.pathname.endsWith("/about"))return json({user:{displayName:"가상 계정",permissionId:settings.owner||"me",emailAddress:"teacher@example.invalid"}});
    if(url.pathname.endsWith("/files")){
      if(!opts.body){
        const items=[...stored.values()].map(x=>x.file);
        if(settings.paged && !url.searchParams.get("pageToken"))return json({items:items.slice(0,1),nextPageToken:"next"});
        return json({items:settings.paged?items.slice(1):items});
      }
      const [meta,content]=opts.body.split("\r\n\r\n").slice(1).map(s=>JSON.parse(s.split("\r\n")[0]));
      const id="file"+stored.size;
      const file={id,version:"1",title:meta.title,etag:'"1"',fileSize:"100",modifiedDate:new Date().toISOString(),
        properties:meta.properties,ownedByMe:true,shared:false,labels:{trashed:false}};
      stored.set(id,{file,content});return json(file);
    }
    const item=stored.get(url.pathname.split("/files/")[1].split("/")[0]);
    if(!item)return json({},404);
    if(url.searchParams.get("alt")){
      assert.equal(opts.headers["If-Match"],undefined);
      if (settings.changedDuringRead) item.file.md5Checksum="changed";
    }
    if(opts.method){
      assert.ok(opts.headers["If-Match"]);
      if(item.file.etag!==opts.headers["If-Match"] || item.race)return json({},412);
    }
    if(opts.method==="PUT"){
      item.file.version=String(+item.file.version+1);
      item.file.etag=JSON.stringify(item.file.version);
      item.file.md5Checksum="updated"+item.file.version;
      item.content=JSON.parse(opts.body);
    }
    if(url.pathname.endsWith("/trash"))item.file.labels.trashed=true;
    return json(url.searchParams.has("alt")?item.content:item.file);
  };
  function client(){
    const google={accounts:{oauth2:{hasGrantedAllScopes:()=>!settings.denied,initTokenClient(opts){
      assert.equal(opts.scope,"https://www.googleapis.com/auth/drive.file");
      assert.equal(opts.include_granted_scopes,false);
      return {requestAccessToken({prompt}){
        assert.equal(prompt,"select_account");
        if(settings.wait){settings.callback=opts.callback;return;}
        if(settings.closed)return opts.error_callback({type:"popup_closed"});
        opts.callback({access_token:"fake",expires_in:settings.expired?0:3600});
      }};
    }}}};
    const window={google};
    vm.runInNewContext(source,{window,document:{querySelector:()=>({content:"test"})},google,fetch,AbortSignal,Blob,URL,URLSearchParams,crypto:require("node:crypto")});
    return window.PEDrive;
  }
  return {stored,client,calls};
}
test("two devices only see manually saved scores and stale overwrites are blocked",async()=>{
  const {client,stored,calls}=server(),a=client(),b=client();
  assert.equal(calls.length,0);
  await a.login();await b.login();
  const x=await a.save("배구",{points:10});
  const y=await a.save("피구",{points:1});
  const first=(await b.list())[0];
  assert.equal((await b.read(first)).points,10);
  const current=await b.save(first.name,{points:20},first);
  await assert.rejects(a.save(x.name,{points:5},x),/다른 기기/);
  assert.equal((await a.read(current)).points,20);
  assert.equal((await b.read(y)).points,1);
  stored.get(x.id).race=true;
  await assert.rejects(b.save(x.name,{points:7},current),/다른 기기/);
  assert.equal(stored.get(x.id).content.points,20);
  await a.trash(y);
  assert.equal((await b.list()).length,1);
  a.logout();await assert.rejects(a.list(),/로그인/);
});
test("new files stay private even on domains that share by default, and all pages are listed",async()=>{
  const {client,calls}=server({paged:true}),a=client();
  await a.prepare();assert.equal(calls.length,0);
  await a.login();
  assert.equal(a.account().email,"teacher@example.invalid");
  await a.save("배구 리그",{points:1});await a.save("배드민턴",{points:2});
  assert.equal((await a.list()).length,2);
  assert.equal(calls.at(-1).url.searchParams.get("pageToken"),"next");
  const uploads=calls.filter(c=>c.opts.method==="POST");
  assert.equal(uploads.length,2);
  for(const {url,opts} of uploads){
    assert.equal(url.searchParams.get("visibility"),"PRIVATE");
    assert.equal(url.searchParams.get("convert"),"false");
    assert.equal(url.searchParams.get("uploadType"),"multipart");
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.cache,"no-store");
    assert.ok(!url.href.includes("fake"));
  }
});
test("cancelling or declining OAuth cannot open Drive, including late callbacks",async()=>{
  for(const option of [{denied:true},{expired:true},{closed:true},{wait:true}]){
    const {client,calls}=server(option),a=client();
    const pending=a.login();
    if(option.wait){a.logout();option.callback({access_token:"fake",expires_in:3600});}
    await assert.rejects(pending,/로그인|허용/);
    assert.equal(a.account(),null);
    await assert.rejects(a.list(),/로그인/);
    assert.equal(calls.length,0);
  }
});
test("a different account cannot read, overwrite or trash the previous account's file",async()=>{
  const settings={}, {client,calls}=server(settings),a=client();
  await a.login();
  const info=await a.save("배구",{points:1});
  settings.owner="another";await a.login();
  const count=calls.length;
  await assert.rejects(a.read(info),/계정/);
  await assert.rejects(a.save(info.name,{points:0},info),/계정/);
  await assert.rejects(a.trash(info),/계정/);
  assert.equal(calls.length,count);
});
test("Drive errors and token expiry do not delete data or retry a write",async()=>{
  const settings={}, {client,stored}=server(settings),a=client();
  await a.login();
  const info=await a.save("배구",{points:1});
  settings.status=403;settings.reason="storageQuotaExceeded";
  await assert.rejects(a.save("피구",{points:2}),/공간/);
  settings.status=401;
  await assert.rejects(a.trash(info),/만료/);
  assert.equal(a.account(),null);
  assert.equal(stored.size,1);
  assert.equal(stored.get(info.id).file.labels.trashed,false);
});
test("metadata changes after upload allow reads and conditional updates, but a changed body blocks them",async()=>{
  const settings={}, {client,stored,calls}=server(settings),a=client();
  await a.login();
  const info=await a.save("시험",{points:1});
  const f=stored.get(info.id).file;
  f.md5Checksum="same";
  const [snapshot]=await a.list();
  f.version="4"; f.etag='"4"';
  assert.ok(a.sameContent(snapshot,(await a.list())[0]));
  assert.equal((await a.read(snapshot)).points,1);
  settings.changedDuringRead=true;
  await assert.rejects(a.read(snapshot),/다른 기기/);
  await assert.rejects(a.save("시험",{points:2},snapshot),/다른 기기/);
  await assert.rejects(a.trash(snapshot),/다른 기기/);
  const [updated]=await a.list();
  f.version="5";f.etag='"5"';
  await a.save("시험",{points:3},updated);
  assert.equal(calls.at(-1).opts.headers["If-Match"],'"5"');
});
test("sharing or changing ownership prevents listing and editing",async()=>{
  const {client,stored}=server(),a=client();
  await a.login();
  const x=await a.save("수업",{points:0});
  const item=stored.get(x.id);
  for(const values of [{shared:true},{ownedByMe:false,shared:false},{ownedByMe:true,properties:[]}]){
    Object.assign(item.file,values);
    assert.equal((await a.list()).length,0);
    await assert.rejects(a.read(x),/비공개/);
    await assert.rejects(a.trash(x),/비공개/);
  }
});
