from qfx_slash import *
O={}
# ---------- A: Risk/Reward 1:2
X=lambda v:v
diag=f'''<svg width="936" height="560" viewBox="0 0 936 560">
<rect x="0" y="40" width="936" height="200" fill="{C['green']}" opacity=".10"/><rect x="0" y="240" width="936" height="100" fill="{C['red']}" opacity=".10"/>
<line x1="0" y1="40" x2="936" y2="40" stroke="{C['green']}" stroke-width="3"/><line x1="0" y1="240" x2="936" y2="240" stroke="{C['silver']}" stroke-width="2" stroke-dasharray="10 8"/><line x1="0" y1="340" x2="936" y2="340" stroke="{C['red']}" stroke-width="3"/>
<path d="M40,300 L140,262 L210,290 L300,236 L380,250 L470,190 L540,214 L640,150 L720,166 L820,80 L900,52" fill="none" stroke="{C['gold']}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="300" cy="240" r="10" fill="{C['gold']}"/></svg>'''
lab=lambda t,c,top: f'<div style="position:absolute;left:24px;top:{top}px;display:flex;align-items:center;gap:12px;font-family:Alx,Sora;font-weight:700;font-size:28px;color:{c}">{t}</div>'
body=f'''<div style="margin-top:80px" class="kick"><span class="sl"></span>إدارة المخاطر</div>
<div class="h1" style="margin-top:16px;font-size:84px"><span class="met">اخسر قليل…</span><br><span class="g">واربح ضعفه</span></div>
<div class="card" style="margin-top:36px;position:relative;padding:20px 0 0;overflow:hidden">{diag}
{lab('الهدف <span class="num">+$200</span>',C['green'],74)}{lab('الدخول',C['silver'],262)}{lab('وقف الخسارة <span class="num">-$100</span>',C['red'],362)}
<div style="position:absolute;right:32px;bottom:26px;display:flex;align-items:center;gap:20px"><div style="font-size:26px;color:{C['muted']};text-align:right">نسبة المخاطرة<br>للعائد</div><div class="num g" style="font-size:110px;font-weight:800;line-height:1">1:2</div></div></div>
<div class="lead" style="margin-top:30px;font-size:28px">بنسبة <span class="num" style="color:{C['gold']}">1:2</span> حتى لو خسرت نص صفقاتك… تبقى رابح ✅</div>'''
O['A-RiskReward']=page(body,'TRADING TIPS')
# ---------- B: Glossary
terms=[('Pip','النقطة','أصغر وحدة حركة بسعر الزوج'),('Lot','العقد','حجم الصفقة — اللوت القياسي 100,000 وحدة'),('Spread','السبريد','الفرق بين سعر الشراء والبيع'),('Leverage','الرافعة','تتحكم بصفقة أكبر من رأس مالك… وتكبّر المخاطرة')]
r=''.join(f'<div style="display:flex;align-items:center;gap:28px;padding:30px 32px;{"border-top:1px solid "+C["line"] if i else ""}"><div style="width:250px;flex:none"><div class="num g" style="font-size:44px;font-weight:800">{e}</div><div style="font-family:Alx,Sora;font-weight:700;font-size:30px;margin-top:2px">{a}</div></div><div style="width:1px;align-self:stretch;background:{C["line"]}"></div><div style="font-size:28px;line-height:1.55;color:#C9C9CF">{d}</div></div>' for i,(e,a,d) in enumerate(terms))
body=f'''<div style="margin-top:66px" class="kick"><span class="sl"></span>قاموس المتداول</div>
<div class="h1" style="margin-top:16px;font-size:84px"><span class="met">4 مصطلحات</span><br><span class="g">لازم تعرفها</span></div>
<div class="card" style="margin-top:40px">{r}</div>
<div style="margin-top:30px"><span class="ghost">🔖 احفظ المنشور وارجع له</span></div>'''
O['B-Glossary']=page(body,'BASICS',slashes=False)
# ---------- C: Checklist
ck=['حدّدت اتجاه السوق على الفريم الأكبر','عندك نقطة دخول واضحة — مو إحساس','وقف الخسارة محدد قبل الدخول','المخاطرة أقل من <span class="num">2%</span> من حسابك','ما اكو خبر قوي خلال الساعة الجاية']
r=''.join(f'<div style="display:flex;align-items:center;gap:24px;padding:36px 30px;{"border-top:1px solid "+C["line"] if i else ""}"><span class="badge" style="width:62px;height:50px;font-size:28px">✓</span><span style="font-family:Alx,Sora;font-weight:600;font-size:33px">{t}</span></div>' for i,t in enumerate(ck))
body=f'''<div style="margin-top:90px" class="kick"><span class="sl"></span>قبل أي صفقة</div>
<div class="h1" style="margin-top:16px;font-size:84px"><span class="met">5 أسئلة</span><br><span class="g">تحمي حسابك</span></div>
<div class="card" style="margin-top:40px">{r}</div>
<div class="lead" style="margin-top:28px;font-size:28px">إذا جوابك «لا» على وحدة منها… <span style="color:{C['silver']};font-weight:600">لا تدخل.</span></div>'''
O['C-Checklist']=page(body,'CHECKLIST')
for k,v in O.items(): open('n'+k+'.html','w').write(v)
