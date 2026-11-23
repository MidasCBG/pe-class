"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {spawnSync} = require("node:child_process");
const request = JSON.parse(fs.readFileSync(path.join(__dirname,"release.json"),"utf8"));
const html = fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
assert.match(request.tag,/^v\d+\.\d+\.\d+$/);
assert.match(request.title,/^\d{4}-\d{2}-\d{2}$/);
assert.equal(html.match(/id="site-version">([^<]+)</)?.[1],request.tag);
assert.equal(typeof request.notes,"string");
if (process.argv.includes("--check")) {
  console.log("Release request verified: "+request.tag+" / "+request.title);
  process.exit(0);
}
const repo = process.env.GITHUB_REPOSITORY, commit = process.env.GITHUB_SHA;
assert.equal(repo,"MidasCBG/pe-class");
assert.match(commit,/^[a-f0-9]{40}$/);
function gh(args,allowMissing = false) {
  const result = spawnSync("gh",args,{encoding:"utf8"});
  if (result.error) throw result.error;
  if (result.status !== 0) {
    if (allowMissing && /HTTP 404/.test(result.stderr)) return null;
    throw new Error(result.stderr || "GitHub request failed");
  }
  return result.stdout;
}
function read(endpoint) {
  const result = gh(["api","repos/"+repo+"/"+endpoint],true);
  return result === null ? null : JSON.parse(result);
}
let tag = read("git/ref/tags/"+request.tag)?.object;
while (tag?.type === "tag") tag = read("git/tags/"+tag.sha).object;
if (tag) assert.equal(tag.sha,commit,"The existing tag points to a different commit");
function verify(release) {
  assert.equal(release.tag_name,request.tag);
  assert.equal(release.name,request.title);
  assert.equal(release.draft,false);
  assert.equal(release.prerelease,false);
  assert.equal(release.target_commitish,commit);
}
const existing = read("releases/tags/"+request.tag);
if (existing) {
  assert.ok(tag,"The existing release must have a matching tag");
  verify(existing);
  console.log("Already published: "+existing.html_url);
} else {
  gh(["release","create",request.tag,"--repo",repo,"--target",commit,"--title",request.title,"--notes",request.notes,"--latest"]);
  const release = read("releases/tags/"+request.tag);
  verify(release);
  assert.equal(read("git/ref/tags/"+request.tag).object.sha,commit);
  console.log("Published: "+release.html_url);
}
