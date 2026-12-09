# EWA Safety Club · نادي السلامة — الإصدار الثاني

منصة رقمية متكاملة لنادي السلامة بأكاديمية الطاقة والمياه، من جزأين بهوية واحدة وقاعدة بيانات مركزية:

| المنصة | المسار | الجمهور | الهدف |
|---|---|---|---|
| **Safety Club Experience** | `/` | الزوار والإدارة والشركات | قصة النادي وإنجازاته وأثره |
| **Safety Club HQ** | `/portal/` | أعضاء النادي وإدارته | إدارة وتشغيل النادي |

> الموقع القديم (ewa-safety-club.github.io) لم يُعدَّل. هذه نسخة جديدة مستقلة، ونسخة احتياطية من القديم مرفقة في `backup/legacy-v1/`.

## ما في المجلد

```
index.html            الموقع العام (Experience)
achievement.html      صفحة الإنجاز المفردة (#slug)
executive.html        وضع العرض التنفيذي (١٠ شرائح، أسهم لوحة المفاتيح، PDF)
portal/               المنصة الداخلية HQ (تسجيل دخول حقيقي عبر Supabase)
assets/css            site.css · portal.css
assets/js             data.js (المحتوى الموثق) · characters.js (سليم وسلامة) · site.js · assistant.js · portal.js · config.js
assets/img            شعار الأكاديمية
reports/              تقارير التشييك الثلاثة (PDF) من الموقع القديم
supabase/migrations   الجداول والصلاحيات (RLS) والدوال والبيانات الأولية
supabase/functions    دالة المساعد الذكي (مفتاح الذكاء الاصطناعي في الخادم)
supabase/tests        اختبارات الصلاحيات التي شُغّلت على PostgreSQL 16
docs/                 أدلة الاستخدام والإعداد والتقارير
backup/legacy-v1      نسخة احتياطية من الموقع القديم كما هو
```

## التشغيل السريع

1. الموقع العام يعمل فورًا: افتح `index.html` من أي استضافة ثابتة (GitHub Pages، Vercel، Netlify).
2. المنصة الداخلية تحتاج ربطها بـ Supabase: اتبعي `docs/01-setup.md` (حوالي ١٥ دقيقة).
3. المساعد الذكي يعمل محليًا من محتوى النادي المعتمد، ويصبح ذكاءً اصطناعيًا كاملًا بعد نشر الدالة `assistant` (راجعي `docs/05-assistants.md`).

## الأدلة

- `docs/01-setup.md` الإعداد والنشر
- `docs/02-admin-guide.md` دليل الإدارة
- `docs/03-members-guide.md` دليل الأعضاء
- `docs/04-publishing-achievements.md` إضافة الإنجازات ونشرها
- `docs/05-assistants.md` إدارة الشخصيات الذكية
- `docs/06-features-map.md` جدول الخصائص الأصلية وتطويرها، وتقرير الأفكار الأصلية
- `docs/07-test-report.md` تقرير الاختبارات وما يعمل فعليًا
- `docs/08-database.md` قاعدة البيانات ومخطط العلاقات والصلاحيات
- `docs/09-design-system.md` الهوية البصرية ومصادر الإلهام

تصميم وتطوير: أفنان الجهني · Design by Afnan Aljohani
