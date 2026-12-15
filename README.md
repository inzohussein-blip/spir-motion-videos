# SPIR Motion

- `motion/motion-elements-library.html`: مكتبة عناصر الموشن. افتحها في المتصفح.
- `motion/motion-graphics-guide.md`: خارطة/دليل جودة الموشن.
- `motion/style-static-precision.md`: **القاعدة الافتراضية**: خلفية ثابتة، ونظام تخطيط وحركة موحّد.
- `motion/style-glass-cards.md`: أسلوب بطاقات الحسابات الزجاجية (مرجع INZO).
- `motion/style-ui-collage.md`: أسلوب UI Collage (مرفوض كحركة، والواجهات مقبولة مسطّحة).
- `motion/style-editorial-story.md`: أسلوب القصة التحريرية (لوحات فوتوغرافية وضباب) للقصص والتوعية.

## أي أسلوب أستخدم؟
| الأسلوب | الحالة | متى |
| --- | --- | --- |
| الخلفية الثابتة والدقة | **الافتراضي** | كل ريل بتعليق صوتي |
| البطاقات الزجاجية | استثناء معتمد | عرض حسابات أو منتجات على موسيقى بلا تعليق |
| القصة التحريرية | استثناء معتمد | قصة أو حادثة أو توعية بصور فوتوغرافية |
| UI Collage | مرفوض كحركة | أفكار الواجهات فقط، مسطّحة |

عند التعارض: ملف الأسلوب ← `motion-graphics-guide.md` ← ملف الهوية (للألوان والخطوط والشعار).
- `identities/`: هويات البراندات الجديدة.
- `videos/`: الفيديوهات الكاملة النهائية (1080×1920).
- `projects/<slug>/`: مصدر كل فيديو جديد: الخطة، والتوقيت، والصور، والمشهد، والصوت، وسكربتات التصوير والمزج.
- `CLAUDE.md`: خط الإنتاج وبوابات الجودة والقواعد الثابتة لأي محادثة تعمل هنا.

## الهويات
| الملف | البراند | الطابع |
| --- | --- | --- |
| identities/ultima-markets.md | Ultima Markets | كحلي ليلي + ليموني `#C8FF00`، شريط عنوان مائل |
| identities/apc-prime.md | APC PRIME | فاتح: أبيض + أخضر `#4CAF00`، عنصر 3D على قاعدة |
| identities/startrader-v3.md | STARTRADER v3 | كحلي + تركواز `#16E9D7`، سطر أبيض + سطر تركواز |
| identities/qfx-group.md | QFX GROUP | أسود `#07090C` + ذهبي `#D4AF37`، تدرج ذهبي للكلمة المفتاحية |
| identities/vt-markets.md | VT Markets | كحلي `#040A1C` + أزرق `#0A36C7` (من CSS الموقع، بانتظار التأكيد) |

## الفيديوهات
كل فيديو له غلاف بهوك في `videos/covers/<name>.jpg` (ومعاينة قص 4:5 في `<name>-grid.jpg`)، مدمج في الـ mp4 كصورة مصغّرة. الأداة `tools/cover/make_cover.js` والقواعد في `.claude/skills/video-cover/SKILL.md`.

| الملف | الفيديو |
| --- | --- |
| gold-vfx-captions.mp4 | الذهب يهبط · VFX · صوت + ترجمة |
| gold-qfx-captions.mp4 | الذهب يهبط · QFX · صوت + ترجمة |
| 1r-partners-why-oneroyal-vo.mp4 | ليش تتداول مع OneRoyal · 1R Partners · صوت عراقي |
| 1r-partners-oneroyal-cent.mp4 | حساب السنت · 1R Partners × OneRoyal |
| qfx-trading-bot-v2.mp4 | بوت التداول · QFX |
| vantage-low-spread.mp4 | السبريد المنخفض · Vantage |
| ultima-partnership-reel-vo.mp4 | شراكة مستدامة · Ultima Markets · صوت عراقي + ترجمة |
| startrader-risk-reel.mp4 | أكبر خطأ: تكبير الحجم بعد الخسارة · StarTrader Partners · صوت عراقي + ترجمة |
| 1r-partner-program-reel-v2.mp4 | برنامج الشراكة · 1R Partners · أسلوب UI Collage |
| 1r-partner-program-reel-v3.mp4 | برنامج الشراكة · 1R Partners · خلفية ثابتة (المعتمد) |
| apc-prime-accounts.mp4 | حسابات APC Prime · بطاقات زجاجية · موسيقى فقط |
| chf-shock-2015-editorial.mp4 | يوم الفرنك السويسري 2015 · قصة تحريرية · بلا براند (تجربة أسلوب) · صوت عراقي |
| chf-shock-2015-qfx.mp4 | يوم الفرنك السويسري 2015 · قصة تحريرية · هوية QFX GROUP · صوت عراقي |
| vt-weekly-challenge.mp4 | تحدي VT الأسبوعي · VT Markets · خلفية ثابتة · صوت عراقي + ترجمة |
| apc-why-prime.mp4 | ليش APC Prime (v2، 32ث) · أسلوب Max TV Pro (كاميرا 3D + خيط) بهوية APC الفاتحة · صوت عراقي |
| apc-leverage.mp4 | الرافعة المالية مثل العتلة · 3D حقيقي (Three.js) · **مرفوض** (لا 3D حقيقي بعد الآن؛ كاميرا 3D فقط) · صوت لبناني |
