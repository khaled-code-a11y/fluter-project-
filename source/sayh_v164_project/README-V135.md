# سيح V135 — واجهة معاملات الحجوزات المحمية

أضيف `booking-callable-v135.cjs` كطبقة ربط مستقلة لـ Firebase callable، تعتمد فقط على `request.auth.uid` الذي تتحقق منه منصة Firebase Functions، وترفض تمرير uid من بيانات العميل. تتطلب الحقول الأربعة المحددة، وتستدعي معاملة V134 للتحقق من صلاحيات موظف المشغل وتحديث الحجز والعداد. تدعم اشتراط App Check عند تفعيل الإعداد من الخادم. تُرجع رموز أخطاء محدودة ولا تكشف بيانات الموظفين أو التفاصيل الداخلية.

## دمج الإنتاج المطلوب
في Firebase Functions v2، استخدم `onCall({enforceAppCheck:true}, handler)` مع Firebase Admin Firestore و`makeBookingCallableV135({db:admin.firestore(),requireAppCheck:true})`. حوّل نتيجة `{ok:false,code}` إلى `HttpsError(code,...)` في نقطة النشر، ولا تستخدم callable مباشرة عبر HTTP غير موثّق. لا تثق ببيانات `auth` المرسلة في جسم الطلب؛ السياق الموثّق يأتي من Firebase SDK. تأكد من توافق بنية staff/bookings الفعلية وقواعد Firestore قبل النشر.

## حدود الاختبار
`node --test booking-domain.test.cjs booking-firestore.test.cjs booking-callable-v135.test.cjs`. اختبارات محلية بوهمية DB؛ لا تثبت عمل Firebase Emulator أو النشر أو Flutter أو منع سباقات المعاملات الحقيقية.
