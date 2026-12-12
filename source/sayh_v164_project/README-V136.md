# سيح V136 — ربط معاملات الحجوزات بنقطة Firebase Functions v2

- أضيفت `salonBookingAction` إلى `functions/index.cjs` مع `onCall` و `enforceAppCheck:true` ومنطقة `me-central2`.
- نُسخت تبعيات الحجز الثلاث إلى مجلد `functions` كي تُضمّن عند النشر؛ لا تُرسل بيانات اعتماد Firebase Admin إلى Flutter.
- تعتمد هوية موظف المشغل على سياق Firebase Auth، وتُفحص العضوية داخل معاملة Firestore في كل محاولة.
- رموز الخطأ المسموحة محدودة، ولا تُعرض تفاصيل قاعدة البيانات.
- لم يُجر نشر على Firebase أو اختبار Emulator فعلي؛ يلزم اختبار تكامل مع مشروع Firebase وإعدادات App Check وقواعد Firestore قبل الإنتاج.
- ملاحظة: `retryGiftNotifications` المجدولة موجودة أصلًا في المشروع السابق وقد تكون لها تكلفة Cloud Scheduler؛ لم تُضف V136 جدولة جديدة.

## تشغيل الاختبارات
`node --test booking-domain.test.cjs booking-firestore.test.cjs booking-callable-v135.test.cjs booking-functions-v136.test.cjs`
