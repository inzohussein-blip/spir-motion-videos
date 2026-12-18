import json, random
F = '../fonts/'
def ff(fam, pkg, sub, ws): return ''.join(f"@font-face{{font-family:{fam};src:url({F}{pkg}-{sub}-{w}-normal.woff2);font-weight:{w}}}" for w in ws)
FONTS = ff('Rdx', 'readex-pro', 'arabic', (400, 500, 600, 700)) + ff('Sora', 'sora', 'latin', (400, 600, 700, 800))

# ---- gold daily data (approx. closes; Dec 1-3 & 18 estimated) ----
D = [('1', 3626.8, 3660), ('2', 3660, 3712), ('3', 3712, 3748), ('4', 3748, 3805), ('7', 3805, 3761), ('8', 3761, 3760),
     ('9', 3760, 3834.5), ('10', 3834.5, 3753.8), ('11', 3753.8, 3731.1), ('14', 3731.1, 3666.3), ('15', 3666.3, 3703.8),
     ('16', 3703.8, 3658.0), ('17', 3658.0, 3694.5), ('18', 3694.5, 3727.8)]
random.seed(9)
C = []
for d, o, c in D:
    h = max(o, c) + random.uniform(6, 22); l = min(o, c) - random.uniform(6, 22)
    if d == '9': h = 3851
    if d == '10': h = max(h, 3842)
    C.append(dict(d=d, o=o, c=c, h=round(h, 1), l=round(l, 1)))

# captions: (start,end,text) per spoken line, +0.3 offset applied in JS
CAP = [(0.0, 1.52, 'شفت شصار بالسوق هالأسبوع؟'),
       (1.86, 7.86, 'الفيدرالي رفع الفائدة… والذهب صعد 2% بيوم… ورجع نزل 2% باليوم اللي بعده'),
       (8.19, 11.41, 'ناس ربحت… وناس خسرت… والفرق مو بالحظ'),
       (11.83, 13.13, 'الفرق… بالخطة'),
       (13.44, 16.85, 'السوق ما يكافئ الأسرع… يكافئ الأهدأ والأذكى'),
       (17.11, 20.45, 'وباقي أيام على 2027… خليها بداية صح'),
       (20.72, 24.6, 'ابدأ ويا QFX… تعلّم، خطّط، وتداول بثقة')]

html = r'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>''' + FONTS + r'''
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:#0B0B0D}
body{font-family:Rdx,Sora,sans-serif;color:#EDEDF0;position:relative}
#bg{position:absolute;inset:0}
.num{font-family:Sora;direction:ltr;unicode-bidi:isolate}
.g{background:linear-gradient(180deg,#FBE3A0,#F5CF6E 45%,#D9A93F);-webkit-background-clip:text;background-clip:text;color:transparent}
.met{background:linear-gradient(180deg,#FFFFFF,#E9E9EC 50%,#B4B4BC);-webkit-background-clip:text;background-clip:text;color:transparent}
.sc{position:absolute;inset:0;opacity:0}
.hd{position:absolute;top:330px;left:90px;right:90px;text-align:center}
.l1,.l2{font-weight:700;font-size:92px;line-height:1.22;letter-spacing:-.5px}
.w{display:inline-block;white-space:pre}
.l1 .w{background:linear-gradient(180deg,#FFFFFF,#E9E9EC 50%,#B4B4BC);-webkit-background-clip:text;background-clip:text;color:transparent}
.l2 .w{background:linear-gradient(180deg,#FBE3A0,#F5CF6E 45%,#D9A93F);-webkit-background-clip:text;background-clip:text;color:transparent}
.div{position:absolute;top:618px;left:50%;width:110px;height:8px;margin-left:-55px;background:linear-gradient(90deg,#D9A93F,#FBE3A0);transform:skewX(-40deg) scaleX(0)}
.card{position:absolute;top:700px;left:90px;right:90px;height:640px;border-radius:28px;background:linear-gradient(180deg,#16161A,#0F0F12);border:1.5px solid rgba(245,207,110,.28);box-shadow:0 30px 70px rgba(0,0,0,.55);overflow:hidden}
.row{display:flex;align-items:center;gap:26px;padding:0 40px;height:150px}
.row+.row{border-top:1px solid #2A2A30}
.rt{flex:1;font-weight:600;font-size:46px}
.rs{display:block;font-weight:400;font-size:28px;color:#8E8E97;margin-top:2px}
.dot{width:64px;height:64px;border-radius:50%;border:2px solid #3A3A42;display:flex;align-items:center;justify-content:center;font-family:Sora;font-weight:800;font-size:32px;color:#0B0B0D}
#cap{position:absolute;top:1452px;left:0;right:0;text-align:center}
#capin{display:inline-block;padding:16px 30px;border-radius:18px;background:rgba(10,10,12,.82);border:1px solid #2A2A30;font-weight:600;font-size:44px;color:#EDEDF0}
#capin .cw{color:#EDEDF0;opacity:.45}#capin .cw.on{opacity:1}#capin .cw.cur{color:#F5CF6E;opacity:1}
.tag{font-family:Sora;font-weight:700;font-size:22px;letter-spacing:5px;color:#C9C9CF}
.btn{display:inline-flex;align-items:center;gap:16px;font-weight:700;font-size:46px;color:#120D02;padding:26px 66px;background:linear-gradient(180deg,#FBE3A0,#F5CF6E 50%,#D9A93F);clip-path:polygon(4% 0,100% 0,96% 100%,0 100%)}
</style></head><body>
<canvas id="bg" width="1080" height="1920"></canvas>
<div style="position:absolute;top:150px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:22px">
 <img src="../qfx-logo.png" style="height:70px"><span style="width:1px;height:46px;background:#3A3A42"></span><span class="tag" dir="ltr">WEEKLY · 14–18 DEC</span></div>
__SCENES__
<div id="cap"><span id="capin"></span></div>
<script>
const S={s1:[0,2.0],s2:[2.0,8.35],s3:[8.35,12.0],s4:[12.0,13.6],s5:[13.6,17.3],s6:[17.3,20.9],s7:[20.9,26.5]};
const K={up:4.9,dn:6.9,strike:11.1};
const CAP=__CAP__, C=__DATA__;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),q=x=>1-Math.pow(1-cl(x),5),pr=(t,a,d)=>cl((t-a)/d),$=id=>document.getElementById(id);
// static background, drawn once
(function(){const c=$('bg'),x=c.getContext('2d');x.fillStyle='#0B0B0D';x.fillRect(0,0,1080,1920);
 let g=x.createRadialGradient(540,1020,0,540,1020,820);g.addColorStop(0,'rgba(245,207,110,.09)');g.addColorStop(1,'rgba(245,207,110,0)');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 g=x.createRadialGradient(540,-100,0,540,-100,760);g.addColorStop(0,'rgba(245,207,110,.07)');g.addColorStop(1,'rgba(245,207,110,0)');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 const im=x.getImageData(0,0,1080,1920),d=im.data;let s=7;for(let i=0;i<d.length;i+=4){s=(s*16807)%2147483647;const n=(s/2147483647-.5)*7;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(im,0,0);
 g=x.createRadialGradient(540,960,500,540,960,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 x.save();x.translate(0,1920);for(const [dx,w,h,a] of [[0,30,300,.9],[58,20,230,.55],[104,12,165,.3]]){x.globalAlpha=a;const gg=x.createLinearGradient(0,-h,0,0);gg.addColorStop(0,'#FBE3A0');gg.addColorStop(.5,'#F5CF6E');gg.addColorStop(1,'#D9A93F');x.fillStyle=gg;x.beginPath();x.moveTo(dx-40,0);x.lineTo(dx-40+w,0);x.lineTo(dx-40+w+h*.7,-h);x.lineTo(dx-40+h*.7,-h);x.fill()}x.restore();})();
// split headline lines into words
document.querySelectorAll('.l1,.l2').forEach(el=>{el.innerHTML=el.textContent.trim().split(' ').map(w=>`<span class="w">${w}</span>`).join(' ')});
// captions: word timings by length
const OFF=0.3,CW=[];CAP.forEach(([a,b,tx],li)=>{const ws=tx.split(' ');const L=ws.reduce((s,w)=>s+w.length+1,0);let t=a;ws.forEach(w=>{const d=(b-a)*(w.length+1)/L;CW.push({w,a:t+OFF,b:t+d+OFF,li});t+=d})});
const GR=[];CAP.forEach((_,li)=>{const ws=CW.filter(o=>o.li==li);for(let i=0;i<ws.length;i+=4)GR.push(ws.slice(i,i+4))});
// chart
const CH={x0:36,x1:770,y0:80,y1:470,pMin:3610,pMax:3870};
function px(i){return CH.x0+(CH.x1-CH.x0)*(i+.5)/C.length}function py(p){return CH.y1-(CH.y1-CH.y0)*(p-CH.pMin)/(CH.pMax-CH.pMin)}
function chartSVG(n){let s='';for(let p=3600;p<=3850;p+=50){s+=`<line x1="${CH.x0}" x2="${CH.x1}" y1="${py(p)}" y2="${py(p)}" stroke="#24242A" stroke-width="1"/><text x="${CH.x1+12}" y="${py(p)+8}" font-family="Sora" font-size="20" fill="#6E6E77">${p.toLocaleString('en')}</text>`}
 const iF=C.findIndex(c=>c.d=='9');s+=`<line x1="${px(iF)}" x2="${px(iF)}" y1="${CH.y0-30}" y2="${CH.y1}" stroke="#F5CF6E" stroke-opacity=".5" stroke-dasharray="6 6"/><rect x="${px(iF)-92}" y="${CH.y0-58}" width="184" height="30" rx="4" fill="#F5CF6E"/><text x="${px(iF)}" y="${CH.y0-36}" text-anchor="middle" font-family="Sora" font-weight="700" font-size="17" fill="#120D02">FOMC · 4.00–4.25%</text>`;
 const full=Math.floor(n),f=n-full;let last=null;
 for(let i=0;i<Math.min(C.length,Math.ceil(n));i++){const k=C[i];let o=k.o,c=k.c,h=k.h,l=k.l;if(i==full){const e=q(f);c=o+(c-o)*e;h=Math.max(o,c)+(k.h-Math.max(k.o,k.c))*e;l=Math.min(o,c)-(Math.min(k.o,k.c)-k.l)*e}
  const up=c>=o,col=up?'#3DDC97':'#FF5D5D',x=px(i),w=30;s+=`<line x1="${x}" x2="${x}" y1="${py(h)}" y2="${py(l)}" stroke="${col}" stroke-width="2.5"/><rect x="${x-w/2}" y="${py(Math.max(o,c))}" width="${w}" height="${Math.max(2,py(Math.min(o,c))-py(Math.max(o,c)))}" rx="2" fill="${col}"/>`;last=c}
 for(let i=0;i<C.length;i++)if(i%2==0||C[i].d=='9')s+=`<text x="${px(i)}" y="${CH.y1+34}" text-anchor="middle" font-family="Sora" font-size="19" fill="#6E6E77">${C[i].d}</text>`;
 if(last!==null){const y=py(last);s+=`<line x1="${CH.x0}" x2="${CH.x1}" y1="${y}" y2="${y}" stroke="#F5CF6E" stroke-opacity=".6" stroke-dasharray="3 5"/><rect x="${CH.x1+4}" y="${y-18}" width="104" height="36" rx="4" fill="#F5CF6E"/><text x="${CH.x1+56}" y="${y+7}" text-anchor="middle" font-family="Sora" font-weight="700" font-size="19" fill="#120D02">${last.toFixed(1)}</text>`}
 return s}
function enter(el,t,a,d=.5,dy=24){const p=q(pr(t,a,d));el.style.opacity=p;el.style.transform=`translateY(${(1-p)*dy}px)`}
window.render=function(t){
 for(const k in S){const [a,b]=S[k],el=$(k);const on=t>=a&&(k=='s7'||t<b);if(!on){el.style.opacity=0;continue}
  const ex=k=='s7'?0:pr(t,b-.25,.25);el.style.opacity=1-ex;el.style.transform=`translateY(${-ex*20}px)`;
  el.querySelectorAll('.l1 .w').forEach((w,i)=>enter(w,t,a+.05+i*.08,.5,28));
  const n1=el.querySelectorAll('.l1 .w').length;el.querySelectorAll('.l2 .w').forEach((w,i)=>enter(w,t,a+.15+(n1+i)*.08,.5,28));
  const dv=el.querySelector('.div');if(dv)dv.style.transform=`skewX(-40deg) scaleX(${q(pr(t,a+.3,.5))})`;
  const cd=el.querySelector('.card');if(cd)enter(cd,t,a+.35,.6,40);}
 // s1 price ticker count
 {const a=S.s1[0];const v=3600+127.8*q(pr(t,a+.5,1.2));$('tick').textContent=v.toLocaleString('en',{minimumFractionDigits:1,maximumFractionDigits:1});}
 // s2 chart
 {const a=S.s2[0];const iF=C.findIndex(c=>c.d=='9');let n;
  if(t<K.up)n=1+(iF-1)*q(pr(t,a+.9,K.up-a-1.0));else if(t<K.dn)n=iF+pr(t,K.up-.2,.6);else n=iF+1+pr(t,K.dn-.2,.6)+(C.length-iF-2)*q(pr(t,K.dn+.5,1.0));
  $('chart').innerHTML=chartSVG(Math.min(C.length,n));
  enter($('bup'),t,K.up,.4,16);enter($('bdn'),t,K.dn,.4,16);}
 // s3
 {const a=S.s3[0];enter($('r31'),t,a+.6,.45);enter($('r32'),t,a+1.4,.45);enter($('r33'),t,a+2.2,.45);$('strk').style.transform=`scaleX(${q(pr(t,K.strike,.35))})`;}
 // s4 checklist fill
 {const a=S.s4[0];['d41','d42','d43'].forEach((id,i)=>{const p=q(pr(t,a+.55+i*.25,.25));const el=$(id);el.style.background=`rgba(245,207,110,${p})`;el.style.borderColor=p>.5?'#F5CF6E':'#3A3A42';el.textContent=p>.5?'✓':''});}
 // s5 rows
 {const a=S.s5[0];const b=S.s5[1];const m=a+(b-a)*.45;$('r51').style.opacity=t<m?1:.35;const p=q(pr(t,m,.4));$('r52').style.background=`rgba(245,207,110,${.12*p})`;$('d52').style.background=`rgba(245,207,110,${p})`;$('d52').textContent=p>.5?'✓':'';}
 // s6 year flip
 {const a=S.s6[0];const fl=q(pr(t,a+.9,.6));$('y26').style.transform=`translateY(${-fl*260}px)`;$('y26').style.opacity=1-fl;$('y27').style.transform=`translateY(${(1-fl)*260}px)`;$('y27').style.opacity=fl;enter($('s6t'),t,a+(S.s6[1]-a)*.5,.5);}
 // s7
 {const a=S.s7[0];enter($('c71'),t,a+1.0,.5);enter($('c72'),t,a+1.6,.5);enter($('c73'),t,a+2.2,.5);const pb=t>a+2.5?1+.035*Math.max(0,Math.sin((t-a-2.5)*Math.PI)):1;$('c71').style.transform+=` scale(${pb})`;}
 // captions
 const g=GR.find(gr=>t>=gr[0].a-.05&&t<gr[gr.length-1].b+.25);const ci=$('capin');
 if(!g){ci.style.opacity=0}else{ci.style.opacity=1;ci.innerHTML=g.map(o=>`<span class="cw ${t>=o.a?(t<o.b?'cur':'on'):''}">${o.w.replace(/(2%|2027|QFX)/,'<span class="num">$1</span>')}</span>`).join(' ')}
};
render(0);
</script></body></html>'''

SC = r'''
<div class="sc" id="s1"><div class="hd"><div class="l1 met">شفت شصار</div><div class="l2">بالسوق هالأسبوع؟</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
  <div style="font-family:Sora;font-weight:700;font-size:30px;letter-spacing:6px;color:#8E8E97">XAU / USD</div>
  <div class="num g" id="tick" style="font-weight:800;font-size:170px;line-height:1.1">3,600.0</div>
  <div style="font-weight:500;font-size:32px;color:#8E8E97">سعر الذهب · 18 ديسمبر</div></div></div>

<div class="sc" id="s2"><div class="hd"><div class="l1 met">الفيدرالي رفع الفائدة</div><div class="l2">والذهب تقلّب</div></div><div class="div"></div>
 <div class="card"><div style="position:absolute;top:30px;right:36px;display:flex;align-items:center;gap:14px"><span style="font-family:Sora;font-weight:700;font-size:26px">XAU/USD</span><span style="font-family:Sora;font-size:22px;color:#6E6E77">· 1D · DEC 2026</span></div>
  <svg id="chart" width="900" height="560" viewBox="0 -10 900 560" style="position:absolute;left:0;top:84px"></svg>
  <div id="fomc"></div><div style="position:absolute;top:22px;left:36px;display:flex;gap:12px" dir="ltr"><div id="bup" style="font-family:Sora;font-weight:800;font-size:30px;color:#3DDC97;background:rgba(61,220,151,.1);border:1px solid rgba(61,220,151,.4);padding:6px 14px;border-radius:8px">+2% <span style="font-weight:600;font-size:20px;color:#8E8E97">DEC 9</span></div><div id="bdn" style="font-family:Sora;font-weight:800;font-size:30px;color:#FF5D5D;background:rgba(255,93,93,.1);border:1px solid rgba(255,93,93,.4);padding:6px 14px;border-radius:8px">−2% <span style="font-weight:600;font-size:20px;color:#8E8E97">DEC 10</span></div></div></div></div>

<div class="sc" id="s3"><div class="hd"><div class="l1 met">ناس ربحت…</div><div class="l2">وناس خسرت</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;justify-content:center;padding:40px 0">
  <div class="row" id="r31" style="height:170px"><div class="dot" style="background:#3DDC97;border-color:#3DDC97">✓</div><div class="rt">ناس ربحت<span class="rs">دخلت بخطة واضحة</span></div></div>
  <div class="row" id="r32" style="height:170px"><div class="dot" style="background:#FF5D5D;border-color:#FF5D5D">✕</div><div class="rt">ناس خسرت<span class="rs">دخلت بدون خطة</span></div></div>
  <div class="row" id="r33" style="height:170px"><div class="dot"></div><div class="rt" style="color:#8E8E97;position:relative;display:inline-block;flex:none">الفرق بالحظ؟<div id="strk" style="position:absolute;left:-8px;right:-8px;top:52%;height:8px;background:#FF5D5D;transform:scaleX(0);transform-origin:right"></div></div></div></div></div>

<div class="sc" id="s4"><div class="hd"><div class="l1 met">الفرق…</div><div class="l2">بالخطة</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;justify-content:center;padding:40px 0">
  <div class="row" style="height:170px"><div class="dot" id="d41"></div><div class="rt">نقطة دخول<span class="rs">مو إحساس… سبب واضح</span></div></div>
  <div class="row" style="height:170px"><div class="dot" id="d42"></div><div class="rt">وقف خسارة<span class="rs">قبل ما تدخل</span></div></div>
  <div class="row" style="height:170px"><div class="dot" id="d43"></div><div class="rt">هدف<span class="rs">تعرف وين تطلع</span></div></div></div></div>

<div class="sc" id="s5"><div class="hd"><div class="l1 met">ما يكافئ الأسرع</div><div class="l2">يكافئ الأهدأ</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;justify-content:center;padding:60px 0">
  <div class="row" id="r51" style="height:200px"><div class="dot" style="border-color:#FF5D5D;color:#FF5D5D">✕</div><div class="rt">صفقات كثيرة وسريعة<span class="rs">ملاحقة كل حركة</span></div></div>
  <div class="row" id="r52" style="height:200px"><div class="dot" id="d52"></div><div class="rt">صفقة مدروسة<span class="rs">صبر · خطة · إدارة مخاطر</span></div></div></div></div>

<div class="sc" id="s6"><div class="hd"><div class="l1 met">باقي أيام على</div><div class="l2">سنة جديدة</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center">
  <div style="position:relative;width:100%;height:260px;overflow:hidden">
   <div class="num met" id="y26" style="position:absolute;left:0;right:0;text-align:center;font-weight:800;font-size:230px;line-height:260px">2026</div>
   <div class="num g" id="y27" style="position:absolute;left:0;right:0;text-align:center;font-weight:800;font-size:230px;line-height:260px">2027</div></div>
  <div id="s6t" style="margin-top:40px;font-weight:700;font-size:60px">خليها <span class="g">بداية صح</span></div></div></div>

<div class="sc" id="s7"><div class="hd"><div class="l1 met">ابدأ ويا QFX</div><div class="l2">وتداول بثقة</div></div><div class="div"></div>
 <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
  <img src="../qfx-logo.png" style="height:150px">
  <div id="c71"><span class="btn">ابدأ الآن ←</span></div>
  <div id="c72" class="num" style="font-weight:600;font-size:36px">@qfx1group</div>
  <div id="c73" style="font-size:24px;color:#8E8E97">محتوى تعليمي وليس توصية استثمارية · التداول ينطوي على مخاطر</div></div></div>
'''

html = html.replace('__SCENES__', SC).replace('__CAP__', json.dumps(CAP, ensure_ascii=False)).replace('__DATA__', json.dumps(C))
open('scene.html', 'w').write(html)
