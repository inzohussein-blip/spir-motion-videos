# البرومت (انسخه والصقه بـ Claude Code)

> بدّل اللي بين [أقواس] بمعلومات مشروعك، وبعدين الصقه كله بأول رسالة.

---

استخدم المهارة `promo-reel-ae` واتبعها حرفياً.

أريد ريل إعلاني عمودي 1080x1920، 30 فريم، بـ After Effects، بنفس ستايل إعلان "Max TV Pro":
خلفية غامقة ولون مميز واحد، نصوص كينتك كلمة كلمة، كاميرا 3D حقيقية مربوطة بنلاط (الكاميرا نفسها بلا كيفريمات)، كيفريمات متداخلة بمنحنيات سرعة ناعمة، خيط بلون البراند يربط المشاهد، وبالنهاية زر CTA.

معلومات مشروعي:
- المنتج / التطبيق: [اسم المنتج وشنو يسوي]
- لون البراند: [مثلاً #FF1D2E، أو اكتب "ماكو" حتى تستخدم السيان الافتراضي]
- الفويس أوفر: [مسار ملف الصوت، مثلاً D:/my-ad/audio/voice.mp3]
- نص السكربت بالضبط: [الصق النص هنا]
- الصور واللوغو: [مسار الفولدر]
- المؤثرات الصوتية: [مسار فولدر الـ SFX، أو "ماكو"]
- نص زر النهاية (CTA): [مثلاً "راسلنا للاشتراك"]
- فولدر المشروع: [مثلاً D:/my-ad]

طريقة الشغل:
1. حلل الصوت أول (أوقات الجمل بـ ffmpeg silencedetect) واربطه بالنص.
2. اكتبلي خطة المشاهد بملف، مشهد مشهد، وانتظر موافقتي. لا تفتح After Effects قبل ما أگول "افتح وطبّق".
3. جهز الصور (قص خلفية، تكبير الصغيرة).
4. ابني من `build_template.jsx` وعدل بس قسم المشاهد والألوان والخطوط وأسماء الملفات. لا تكتب سكربت من الصفر.
5. بعد البناء طلعلي صور تشييك (contact sheet) وگلي شنو سويت. بناء وحدة + تصليح وحدة.
6. لا تصدّر الفيديو إلا من أگول "صدّر".

خلي كل الحركات كيفريمات قابلة للتعديل (بلا expressions)، وسمّي الليرات والنلاط بأسماء واضحة حتى أگدر أفتح المشروع وأعدل بإيدي. احچي ويايا بالعربي.

---

## English version

Use the `promo-reel-ae` skill and follow it exactly.

I want a vertical 1080x1920, 30 fps promo reel in After Effects in the "Max TV Pro" style: dark base + one accent colour, word-by-word kinetic type, one real 3D camera parented to nulls (no keys on the camera itself), overlapping keyframes with smooth speed graphs, an accent thread linking the scenes, CTA end card.

My project: product [..], brand colour [..], voice-over [path], exact script [..], images/logo [folder], SFX [folder or none], CTA text [..], project folder [..].

Work order: analyse the voice timing -> write the scene plan and wait for my OK (don't open AE before I say go) -> prep assets -> build from `build_template.jsx` editing only scenes, colours, fonts, file names -> show me a contact sheet -> one fix pass -> render only when I say so. Editable keyframes only, clear layer names.
