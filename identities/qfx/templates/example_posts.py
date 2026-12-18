import random
from qfx_slash import *
O={}
# ---------- quiz
random.seed(5);s='';X0,X1=30,880;path=[330,312,322,284,268,246,222,238,212,196,206,190,196,214,200,186,194,210,198,204,212,200,194,120,92,80];R=180;NC=len(path);y=340
for i,c in enumerate(path):
    o=y;x=X0+(X1-X0)*i/(NC-1);h=min(o,c)-random.uniform(4,10);l=max(o,c)+random.uniform(4,10)
    if i<23: h=max(h,R+3)
    up=c<o;col=C['gold'] if up else '#6B6B74'
    if i==23: col=C['green']
    s+=f'<line x1="{x:.0f}" y1="{h:.0f}" x2="{x:.0f}" y2="{l:.0f}" stroke="{col}" stroke-width="2"/><rect x="{x-10:.0f}" y="{min(o,c):.0f}" width="20" height="{max(3,abs(c-o)):.0f}" fill="{col if up else C["surf"]}" stroke="{col}" stroke-width="1.5"/>';y=c
s=f'<line x1="{X0}" y1="{R}" x2="{X1+10}" y2="{R}" stroke="{C["red"]}" stroke-width="2" stroke-dasharray="10 8"/><text x="{X0}" y="{R-12}" text-anchor="end" direction="rtl" font-family="Alexandria" font-weight="600" font-size="24" fill="{C["red"]}">مقاومة</text>'+s
chart=f'<svg width="920" height="380" viewBox="0 -10 920 380">{s}</svg>'
opts=[('A','أدخل شراء فورًا'),('B','أنتظر إعادة اختبار المقاومة'),('C','أبيع عكس الحركة')]
o=''.join(f'<div style="display:flex;align-items:center;gap:26px;padding:24px 28px;{"border-top:1px solid "+C["line"] if i else ""}"><span class="badge" style="width:76px;height:58px;font-size:34px">{k}</span><span style="font-family:Alx,Sora;font-weight:600;font-size:36px">{t}</span></div>' for i,(k,t) in enumerate(opts))
body=f'''<div style="margin-top:70px" class="kick"><span class="sl"></span>اختبر نفسك</div>
<div class="h1" style="font-size:80px;margin-top:18px"><span class="met">السعر كسر المقاومة…</span><br><span class="g">شنو تسوي؟</span></div>
<div class="card" style="margin-top:40px;padding:18px 14px 8px;display:flex;justify-content:center">{chart}</div>
<div class="card" style="margin-top:22px">{o}</div>
<div style="margin-top:30px"><span class="ghost">💬 جاوب بالتعليقات: <span class="num" style="color:{C['gold']}">A · B · C</span></span></div>'''
O['1-Quiz']=page(body,'QUIZ',slashes=False)
# ---------- cashback
steps=[('01','تداول','كالمعتاد على حسابك'),('02','اجمع','حجم تداولاتك يتحسب'),('03','استرد','كاش باك نقدي لحسابك')]
st=''.join(f'<div style="flex:1;padding:28px 26px;{"border-right:1px solid "+C["line"] if i else ""}"><div class="num g" style="font-size:54px;font-weight:800">{n}</div><div style="font-family:Alx,Sora;font-weight:700;font-size:40px;margin-top:8px">{a}</div><div style="font-size:24px;color:{C["muted"]};margin-top:6px">{b}</div></div>' for i,(n,a,b) in enumerate(steps))
body=f'''<div style="margin-top:110px" class="kick"><span class="sl"></span>برنامج الاسترداد النقدي</div>
<div class="h1" style="margin-top:20px;font-size:104px"><span class="met">كل صفقة</span><br><span class="met">ترجع لك</span><br><span class="g">بقيمة إضافية</span></div>
<div class="lead" style="margin-top:28px;max-width:640px">تداول كالعادة… ونرجّع لك جزء من تكلفة تداولاتك كاش باك.</div>
<div class="card" style="margin-top:56px;display:flex">{st}</div>
<div style="margin-top:44px"><span class="btn">راسلنا لتفاصيل البرنامج ←</span></div>'''
bg=photo('laptop','left:-40px;top:120px;width:520px;height:640px')
O['2-Cashback']=page(body,'CASHBACK',bg,foot_note='تُطبق الشروط والأحكام · التداول ينطوي على مخاطر')
# ---------- news / fed
data=[('الموعد','10:00 م','بتوقيت مكة وبغداد'),('التاريخ','الأربعاء','9 ديسمبر'),('التوقع','رفع <span class="num">25bp</span>','احتمال <span class="num">92.6%</span>')]
dt=''.join(f'<div style="flex:1;padding:26px 24px;{"border-right:1px solid "+C["line"] if i else ""}"><div style="font-size:22px;color:{C["muted"]}">{a}</div><div style="font-family:Alx,Sora;font-weight:700;font-size:40px;margin-top:6px;{"color:"+C["gold"] if i==0 else ""}">{b}</div><div style="font-size:22px;color:{C["muted"]};margin-top:2px">{c}</div></div>' for i,(a,b,c) in enumerate(data))
body=f'''<div style="margin-top:560px" class="kick"><span class="sl"></span>قرار الفائدة الأمريكية · FOMC</div>
<div class="h1" style="margin-top:18px;font-size:96px"><span class="met">الفيدرالي يحسم</span><br><span class="g">الليلة</span></div>
<div class="card" style="margin-top:44px;display:flex">{dt}</div>'''
bg=photo('capitol','left:0;top:0;width:1080px;height:760px','polygon(0 0,100% 0,100% 62%,0 100%)')
O['3-News']=page(body,'MARKET NEWS',bg,slashes=False,foot_note='محتوى إخباري وليس توصية استثمارية')
for k,v in O.items(): open(k+'.html','w').write(v)
