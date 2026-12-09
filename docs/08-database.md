# ٠٨ · قاعدة البيانات ومخطط العلاقات

PostgreSQL على Supabase. كل الجداول في `public` مفعّل عليها Row Level Security. الدوال المساعدة للصلاحيات في المخطط `private` غير المكشوف عبر الـ API.

## مخطط العلاقات

```mermaid
erDiagram
  auth_users ||--|| profiles : "حساب"
  committees ||--o{ profiles : "تضم"
  profiles ||--o{ committees : "يقود"
  profiles ||--o{ tasks : "مسند إليه"
  tasks ||--o{ task_comments : "تعليقات"
  initiatives ||--o{ tasks : "تحتوي"
  meetings ||--o{ meeting_attendance : "حضور"
  meetings ||--o{ meeting_decisions : "قرارات"
  meeting_decisions ||--o| tasks : "تتحول إلى"
  profiles ||--o{ ideas : "صاحب الفكرة"
  ideas ||--o{ idea_contributors : "مساهمون"
  ideas ||--o{ idea_versions : "إصدارات"
  ideas ||--o{ idea_owner_changes : "تغيير مالك موثق"
  ideas ||--o{ initiatives : "تنتج"
  ideas ||--o{ achievements : "تنتج"
  initiatives ||--o{ achievements : "تنتج"
  profiles ||--o{ documents : "يرفع"
  profiles ||--o{ events : "يقترح"
  profiles ||--o{ announcements : "ينشر"
  audit_log }o--|| profiles : "المنفّذ"
```

## الجداول

| الجدول | الغرض |
|---|---|
| `profiles` | بيانات العضو، الدور، اللجنة، المهارات، الساعات، موافقة الظهور العام |
| `committees` | اللجان وقادتها |
| `tasks`, `task_comments` | المهام والتعليقات والمرفقات |
| `meetings`, `meeting_attendance`, `meeting_decisions` | الاجتماعات والحضور والمحاضر والقرارات |
| `initiatives` | دورة المبادرة من الفكرة إلى النشر |
| `ideas`, `idea_contributors`, `idea_versions`, `idea_owner_changes` | بنك الأفكار وحفظ الحقوق |
| `achievements` | الإنجازات ومسار الاعتماد والنشر |
| `documents` | المكتبة الرقمية مع بحث نصي |
| `events` | الفعاليات، والعامة منها بعد الاعتماد |
| `announcements` | إعلانات لوحة التحكم |
| `kb_chunks` | معرفة المساعد المعتمدة حسب مستوى الاطلاع |
| `audit_log` | سجل كل العمليات |

## ما يصل للعامة (بدون تسجيل دخول)

| السطح | المحتوى |
|---|---|
| `public_achievements` | الإنجازات المنشورة بموافقة أصحاب الأسماء، أعمدة آمنة فقط |
| `public_events` | الفعاليات المعتمدة القادمة |
| `public_metrics` | أعداد مجمعة: الأعضاء، الإنجازات، المبادرات المكتملة، الساعات، المستفيدون |
| `verify_idea(token)` | رقم الفكرة وعنوانها وصاحبها وتاريخها وحالتها فقط |

الدور `anon` ممنوع من كل الجداول الأخرى (تم التحقق: `permission denied for table profiles`).

## قواعد محمية داخل قاعدة البيانات

- لا أحد يغيّر دوره بنفسه؛ مشرف النظام فقط يغيّر الأدوار.
- الساعات واللجنة وحالة النشاط تعدّلها القيادة فقط.
- الرقم المرجعي للفكرة ووقت تقديمها ونسختها الأصلية لا تتغير أبدًا.
- صاحب الفكرة لا يتغير إلا عبر `change_idea_owner` بسبب مكتوب ومن الرئيس أو مشرف النظام.
- الأفكار لا تُحذف (لا توجد سياسة حذف)، تُؤرشف فقط.
- الإنجاز لا يُنشر بدون اعتماد الرئيس وموافقة الأسماء.
- سجل العمليات وسجل الإصدارات للقراءة فقط.
