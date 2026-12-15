# كيت إعلان "Max TV Pro" لـ Claude Code

هذا الكيت يخلي Claude Code يسويلك ريل إعلاني بـ After Effects بنفس ستايل إعلان Max TV Pro:
كاميرا 3D حقيقية على نلاط، كيفريمات متداخلة وناعمة، نصوص كينتك، خيط يربط المشاهد، وزر CTA بالنهاية.
كل شي بالمشروع يطلع كيفريمات تگدر تفتحها وتعدلها بإيدك.

## شنو بداخل الكيت
```
README.md                 ← هذا الملف (طريقة التثبيت)
PROMPT.md                 ← البرومت الجاهز، تلصقه بـ Claude Code
skill/promo-reel-ae/
   SKILL.md               ← المهارة: الستايل، الكاميرا، الحركات، القواعد
   build_template.jsx     ← سكربت البناء الكامل للإعلان الأصلي (القالب)
   lib/moves_lib.jsx      ← مكتبة حركات إضافية
   tools/palette_check.js ← يفحص ألوان الفيديو
   examples/scene_plan_example.md ← خطة مشاهد الإعلان الأصلي كمثال
```

## الأشياء اللي تحتاجها
- Adobe After Effects (2024 أو أحدث) على Windows أو Mac.
- Claude Code (التطبيق أو الطرفية).
- ffmpeg و Node.js (Claude يستخدمهم لتحليل الصوت وتجهيز الصور).
- ملفك: فويس أوفر، نص السكربت، صور المنتج واللوغو، ومؤثرات صوتية (اختياري).

## التثبيت (3 خطوات)
1. **انسخ فولدر المهارة** `skill/promo-reel-ae` إلى فولدر المهارات مال Claude Code:
   - Windows: `C:\Users\<اسمك>\.claude\skills\promo-reel-ae`
   - Mac: `~/.claude/skills/promo-reel-ae`

   (إذا فولدر `skills` مو موجود، سويه.) أو بالـ PowerShell، من داخل فولدر الكيت:
   ```powershell
   Copy-Item -Recurse ".\skill\promo-reel-ae" "$env:USERPROFILE\.claude\skills\promo-reel-ae"
   ```
2. **سكّر Claude Code وافتحه من جديد** حتى يشوف المهارة. اسأله "شنو المهارات اللي عندك؟" وتأكد تطلع `promo-reel-ae`.
3. **افتح `PROMPT.md`**، عبّي معلومات مشروعك بين الأقواس، والصقه بأول رسالة.

## حتى Claude يشغّل السكربت بـ After Effects
- الطريقة البسيطة: Claude يكتب السكربت، وإنت تشغله: After Effects ← File ← Scripts ← Run Script File ← تختار الملف.
- فعّل بـ After Effects: Edit ← Preferences ← Scripting & Expressions ← ✔ Allow Scripts to Write Files and Access Network (السكربت يكتب صور تشييك ولوگ).
- إذا عندك MCP لـ After Effects مربوط بـ Claude Code، يگدر يشغله بنفسه.

## المؤثرات الصوتية
القالب يدور على ملفات بأسماء معينة بفولدر `sfx` داخل مشروعك (مكتوبة بـ SKILL.md، قسم Sound design).
حط أصواتك (مرخصة أو مجانية، مثلاً من Pixabay أو Mixkit) بنفس الأسماء، أو گول لـ Claude يغير الأسماء على ملفاتك.
المؤثرات والصور الأصلية مال الإعلان مو موجودة بالكيت لأن إلها حقوق.

## نصايح
- خلي Claude يكتب **خطة المشاهد** أول وراجعها قبل ما يفتح After Effects. هاي توفر عليك وقت وتوكنز.
- لون واحد مميز بس، والباقي غامق وأبيض.
- إذا سكربت فشل، انطي Claude ملف اللوگ اللي يطلعه السكربت بفولدر المشروع.
- `lib/moves_lib.jsx` بعده ما مجرّب بالكامل؛ إذا حركة وحدة ما اشتغلت گول لـ Claude يصلحها.

بالتوفيق 🎬
