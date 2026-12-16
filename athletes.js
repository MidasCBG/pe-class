"use strict";
// All positions are local to the lesson's existing court coordinates.
const courtMotion = (() => {
  const unit = n => Math.max(0,Math.min(1,n));
  const smooth = t => unit(t)**2*(3-2*unit(t));
  const mix = (a,b,t) => a+(b-a)*t;
  const line = (a,b,w,c) => `<path d="M${a}L${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  function joint(a,b,len,side){
    const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1;
    const offset=side*Math.sqrt(Math.max(0,len*len-d*d/4))/d;
    return [(a[0]+b[0])/2-y*offset,(a[1]+b[1])/2+x*offset];
  }
  function person({team="blue",number=1,dir=1,size=1,stride=0,reach=0,hand,hit=0,lean=0,jump=0,pivot=false,feet=false,high=false}={}){
    const red=team==="red", jersey=red?"#ef5146":"#268af0",trim=red?"#a62a39":"#154fa1";
    const skin=["#edaa73","#ffcca0","#ba7252"][number%3], dark="#112039";
    const hip=[-1,3+3*lean],shoulder=[2+lean*3-hit*5,-10+lean*4+hit*4];
    const head=[shoulder[0]+1,shoulder[1]-9];
    const limb=(a,b,len,bend,width,c)=>{
      const j=joint(a,b,len,bend);
      return line(a,j,width,c)+line(j,b,width*.83,c);
    };
    let legs="",arms=[];
    for(const side of [-1,1]){
      const rear=side<0, step=side*stride;
      const foot=[pivot&&rear?0:side*7+step*8,21-6*Math.max(0,step)-3*jump];
      const knee=joint(hip,foot,10,-1);
      const mid=[mix(hip[0],knee[0],.74),mix(hip[1],knee[1],.74)];
      legs+=line(hip,knee,5,skin)+line(knee,foot,4,skin)+line(hip,mid,7,rear?dark:"#1b3559")+
        line([foot[0],foot[1]-3],foot,4,"#dde6fa")+line([foot[0]-1,foot[1]],[foot[0]+4,foot[1]],3.6,"#fff");
      const a=[shoulder[0]+side*4,shoulder[1]+1];
      const target=hand||[19,-5];
      let b=[10-step*8+side*4,1-3*lean];
      if(high)b=[side*5,-30];
      else if(reach)b=[mix(b[0],target[0]+(rear?-3:0),reach),mix(b[1],target[1]+(rear?-3:0),reach)];
      arms.push(limb(a,b,9,1,4,rear?"#cd855c":skin)+line(a,[a[0]+side*1.5,a[1]+2],5,jersey)+
        `<circle cx="${b[0]}" cy="${b[1]}" r="2.4" fill="${skin}"/>`);
    }
    return `<g transform="translate(0 ${feet?-22*size:0}) scale(${size*dir} ${size})">
      <ellipse cy="22" rx="${13-jump*4}" ry="3.4" fill="#05122c" opacity=".32"/>
      <g transform="translate(0 ${-10*jump})">${legs+arms[0]}
      ${line(hip,shoulder,13,jersey)+line([hip[0]-5,hip[1]],[shoulder[0]-5,shoulder[1]],2,trim)}
      <text x="0" y="0" transform="translate(${(hip[0]+shoulder[0])/2} ${hip[1]-3}) scale(${dir} 1)" text-anchor="middle" font-size="8" font-weight="900" fill="white">${number}</text>
      <g transform="translate(${head}) rotate(${-10+hit*23})"><circle r="6" fill="${skin}"/>
      <path fill="${dark}" d="M-5 3Q-10-7 0-7Q6-8 7-3L2-4L-2 0L-3-1Z"/><circle cx="3.6" cy="-.5" r=".85" fill="${dark}"/></g>
      ${arms[1]}</g></g>`;
  }
  function racketPlayer(x,y,id,phase,contact,span,stride){
    const dir=id[0]==="A"?1:-1;
    const u=contact==null?0:phase-contact;
    const angle=contact==null?-52: u<0?-96*smooth(-u/.16):44*smooth(u/.1)-92*smooth((u-.1)/.17);

    // Rotate around the grip, keeping the racket head exactly on the strike point at contact.
    const grip=[span-16*Math.cos(.45)+angle*.044,12-16*Math.sin(.45)+angle*.11];
    const swing=contact==null?0:Math.sin(Math.PI*unit((u+.13)/.28));
    const pose=person({dir,size:.84,team:dir>0?"blue":"red",number:id.length>1?2:1,
      reach:1,hand:[grip[0]/.84,grip[1]/.84],stride,lean:swing});
    return `<g transform="translate(${x} ${y})">${pose}
      <g transform="scale(${dir} 1) translate(${grip}) rotate(${angle+25.783})">
      <path d="M0 0H10" stroke="#eee" stroke-width="1.7"/><path d="M-3 0H3" stroke="#faad42" stroke-width="3"/>
      <ellipse cx="16" rx="7.6" ry="5.5" fill="#ffffff30" stroke="#fff" stroke-width="1.7"/>
      <path d="M10 0H22M12 -3H20M12 3H20M13 -4V4M16 -5V5M19 -4V4" stroke="white" stroke-width=".65"/></g>
      <text x="${-dir*13}" y="-23" fill="white" stroke="#163729" paint-order="stroke" stroke-width="3" font-size="12" text-anchor="middle" font-weight="800">${id}</text></g>`;
  }
  const ball = '<g class="pe-spin"><circle r="9" fill="#ffce40" stroke="#30212b" stroke-width="1.5"/><path d="M-7 -5Q2 -6 3 8M-5 7Q-4 -4 8 -3" fill="none" stroke="#b8561a" stroke-width="1.6"/><ellipse cx="-3" cy="-4" rx="3" ry="1.6" fill="#fff9c2"/></g>';
  function spin(node,p){
    node.querySelector(".pe-spin").setAttribute("transform","rotate("+p*660+")");
  }
  return {person,racketPlayer,unit,smooth,ball,spin};
})();
