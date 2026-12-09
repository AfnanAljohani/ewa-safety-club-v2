# ٠١ · الإعداد والنشر

## أ. نشر الموقع العام (بدون أي خدمة خارجية)

الموقع العام ملفات ثابتة. ارفعي المجلد كاملًا إلى مستودع GitHub **جديد** (مثل `ewa-safety-club-v2`) وفعّلي GitHub Pages من Settings ← Pages ← Branch: `main` / root. سيكون الرابط:

- الموقع العام: `https://<الحساب>.github.io/ewa-safety-club-v2/`
- المنصة الداخلية: `https://<الحساب>.github.io/ewa-safety-club-v2/portal/`

الموقع القديم يبقى كما هو على `ewa-safety-club.github.io` إلى أن تقرري استبداله.

## ب. تفعيل المنصة الداخلية (Supabase)

1. أنشئي مشروعًا مجانيًا على supabase.com (المنطقة الأقرب: Frankfurt أو Mumbai).
2. من **SQL Editor** شغّلي ملفات `supabase/migrations` بالترتيب:
   1. `20261209000001_schema.sql` الجداول
   2. `20261209000002_functions.sql` الدوال والمحفزات والعروض العامة
   3. `20261209000003_rls.sql` صلاحيات الصفوف
   4. `20261209000004_seed.sql` إنجازات النادي الموثقة وقاعدة معرفة المساعد
3. **أوقفي التسجيل العام:** Authentication ← Providers ← Email ← Allow new users to sign up = Off. الحسابات تُنشأ بالدعوة فقط.
4. **عنوان الموقع:** Authentication ← URL Configuration ← Site URL = رابط المنصة الداخلية، وأضيفيه في Redirect URLs (لروابط الدخول بالبريد).
5. من Project Settings ← API انسخي **Project URL** و**anon public key** إلى `assets/js/config.js`، واكتبي `SITE_URL` (يُستخدم في رموز QR للشهادات).
   - مفتاح anon عام بطبيعته، وكل الجداول محمية بـ RLS.
   - لا تضعي أبدًا مفتاح `service_role` أو أي مفتاح ذكاء اصطناعي في ملفات الموقع.
6. ادعي نفسك أولًا: Authentication ← Users ← Invite user. بعد قبول الدعوة شغّلي في SQL Editor:
   ```sql
   update public.profiles set role = 'super_admin', full_name_ar = 'اسمك' where id = (select id from auth.users where email = 'بريدك');
   ```
7. ادعي باقي الأعضاء بنفس الطريقة، ثم عدّلي أدوارهم ولجانهم من صفحة **الأعضاء** في المنصة.

## ج. المساعد الذكي (اختياري)

```bash
npm i -g supabase
supabase login
supabase link --project-ref <ref>
supabase secrets set ANTHROPIC_API_KEY=... ASSISTANT_MODEL=claude-sonnet-5-5
supabase functions deploy assistant
```

بدون هذه الخطوة يعمل المساعد في الموقع العام من محتوى النادي المعتمد فقط (بدون ذكاء اصطناعي)، ويظهر للأعضاء في المنصة أنه غير مفعّل بعد.

## د. التحقق بعد الإعداد

- افتحي `/portal/` وسجلي الدخول ← تظهر لوحة التحكم باسمك.
- افتحي SQL Editor وجربي `select * from public.public_achievements;` ← ٦ إنجازات.
- أضيفي إنجازًا تجريبيًا من حساب عضو، واعتمديه من حساب الرئيس ← يظهر في متحف الإنجازات بالموقع العام تلقائيًا.

## متطلبات لم تُنفّذ لأنها تحتاج صلاحياتك

| المتطلب | لماذا لم يُنفّذ | من ينفذه |
|---|---|---|
| مشروع Supabase حقيقي | يحتاج حسابك | أنتِ (الخطوات أعلاه) |
| رابط منشور للموقع الجديد | طلبتِ عدم تعديل الموقع القديم، ونشر مستودع جديد يحتاج موافقتك | أنتِ أو بطلب مني |
| مفتاح الذكاء الاصطناعي | سرّ يُحفظ في الخادم فقط | أنتِ |
| شعار نادي السلامة الأصلي | لم يُرفق (المرفق شعار الأكاديمية) | استبدال `SC.mark` في `characters.js` |
| موافقة الأكاديمية على نشر البيانات الداخلية | قرار إداري | إدارة النادي |
