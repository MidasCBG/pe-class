"use strict";
// A test-only XML DOM adapter backed by Python's standard XML parser. The app
// continues to use the browser's DOMParser, with no production dependency.
const {execFileSync} = require("node:child_process");
const parser = `import sys,json,xml.etree.ElementTree as E
def node(e):
 return {"tag":e.tag,"attrs":e.attrib,"text":"".join(e.itertext()),"children":[node(c) for c in e]}
print(json.dumps(node(E.fromstring(sys.stdin.buffer.read()))))`;
class XmlNode {
  constructor(data) { this.data = data; this.children = (data.children ?? []).map(child => new XmlNode(child)); }
  get textContent() { return this.data.text ?? ""; }
  getAttribute(name) { return this.data.attrs?.[name] ?? null; }
  getAttributeNS(ns,name) { return this.getAttribute("{"+ns+"}"+name); }
  getElementsByTagNameNS(ns,name) {
    return this.children.flatMap(child => {
      const local = child.data.tag?.split("}").at(-1);
      return [...(local === name ? [child] : []),...child.getElementsByTagNameNS(ns,name)];
    });
  }
  querySelector(name) { return this.getElementsByTagNameNS("*",name)[0] ?? null; }
}
module.exports = class DOMParser {
  parseFromString(text) {
    try {
      const data = JSON.parse(execFileSync(process.platform === "win32" ? "python" : "python3",["-c",parser],{
        input:text,encoding:"utf8",maxBuffer:16*1024*1024,windowsHide:true,stdio:["pipe","pipe","pipe"]
      }));
      return new XmlNode({children:[data]});
    } catch { return new XmlNode({children:[{tag:"parsererror"}]}); }
  }
};
