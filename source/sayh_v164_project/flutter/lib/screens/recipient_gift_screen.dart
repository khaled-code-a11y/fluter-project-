import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/models.dart';
import '../services/app_data_service.dart';

class RecipientGiftScreen extends StatefulWidget {
  final GiftBooking gift;
  const RecipientGiftScreen({super.key, required this.gift});

  @override
  State<RecipientGiftScreen> createState() => _RecipientGiftScreenState();
}

class _RecipientGiftScreenState extends State<RecipientGiftScreen> {
  bool _transferredFlag = false;

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return ListenableBuilder(
      listenable: appData,
      builder: (context, _) {
        final liveGift = appData.gifts.firstWhere(
          (g) => g.id == widget.gift.id,
          orElse: () => widget.gift,
        );

        final isPending = liveGift.status == 'pending_recipient';
        final isWaitingTransfer = liveGift.status == 'waiting_transfer';
        final isCompleted = liveGift.status == 'completed';

        return Scaffold(
          appBar: AppBar(
            title: const Text('بطاقة الهدية 🎁'),
          ),
          body: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              // Beautiful Gift Card Header
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF831843), Color(0xFF9D174D)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(20),
                  boxShadow: [
                    BoxShadow(color: Colors.pink.withOpacity(0.2), blurRadius: 15, offset: const Offset(0, 6)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('هدية لكِ 🌸', style: TextStyle(color: Colors.white70, fontSize: 13, fontWeight: FontWeight.bold)),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(color: Colors.white24, borderRadius: BorderRadius.circular(12)),
                          child: Text(liveGift.statusArabic, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'هدية خاصة من: ${liveGift.senderName}',
                      style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '«${liveGift.message}»',
                        style: const TextStyle(color: Colors.white, fontSize: 14, fontStyle: FontStyle.italic, height: 1.4),
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 20),

              // Gift Details (Notice: Prices and Bank details strictly hidden from recipient as mandated)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('تفاصيل الخدمات المهداة:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                      const SizedBox(height: 10),
                      ListTile(
                        contentPadding: EdgeInsets.zero,
                        leading: const Icon(Icons.spa, color: AppColors.primary),
                        title: Text(liveGift.salonName, style: const TextStyle(fontWeight: FontWeight.bold)),
                        subtitle: const Text('الخرج • قسم المشاغل النسائية المعتمد'),
                      ),
                      const Divider(height: 16),
                      for (final s in liveGift.serviceNames)
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 4),
                          child: Row(
                            children: [
                              const Icon(Icons.check_circle_outline, size: 16, color: Color(0xFF10B981)),
                              const SizedBox(width: 8),
                              Text(s, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                            ],
                          ),
                        ),
                      const SizedBox(height: 10),
                      const Text(
                        '* الأسعار والبيانات البنكية محجوبة عن المستفيدة لخصوصية المُهدي وفق شروط سيح.',
                        style: TextStyle(fontSize: 11, color: AppColors.textMuted),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 20),

              // Action buttons for Recipient (if pending)
              if (isPending) ...[
                FilledButton.icon(
                  style: FilledButton.styleFrom(backgroundColor: const Color(0xFF10B981)),
                  icon: const Icon(Icons.favorite),
                  label: const Text('أقبل الهدية 💕'),
                  onPressed: () {
                    appData.recipientAcceptGift(liveGift.id);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('تم قبول الهدية بنجاح! سيتم إخطار المشغل والمهدي الآن.')),
                    );
                  },
                ),
                const SizedBox(height: 8),
                OutlinedButton.icon(
                  icon: const Icon(Icons.calendar_month),
                  label: const Text('أطلب تغيير الموعد 📅'),
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('تم إرسال طلب إعادة جدولة الموعد للمشغل.')),
                    );
                  },
                ),
              ],

              // Bank details & transfer status for Sender (revealed ONLY after approval)
              if (isWaitingTransfer || isCompleted) ...[
                Card(
                  color: const Color(0xFFF0FDF4),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: const BorderSide(color: Color(0xFF86EFAC)),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Row(
                          children: [
                            Icon(Icons.account_balance, color: Color(0xFF166534)),
                            SizedBox(width: 8),
                            Text('بيانات التحويل البنكي للمُهدي (تظهر بعد الموافقة):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF166534))),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Text('البنك: ${liveGift.bankName ?? "مصرف الراجحي"}', style: const TextStyle(fontSize: 13)),
                        const SizedBox(height: 4),
                        SelectableText('الآيبان: ${liveGift.iban ?? "SA4480000201608010000001"}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        const SizedBox(height: 4),
                        Text('المبلغ المطلوب تحويله: ${liveGift.totalPriceSAR} ر.س', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary)),
                        const SizedBox(height: 12),
                        if (!_transferredFlag && !isCompleted)
                          FilledButton.icon(
                            style: FilledButton.styleFrom(backgroundColor: const Color(0xFF166534)),
                            icon: const Icon(Icons.check),
                            label: const Text('تم التحويل البنكي (إبلاغ المشغل)'),
                            onPressed: () {
                              setState(() => _transferredFlag = true);
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(content: Text('تم إبلاغ المشغل بالتحويل؛ ستقوم موظفة الاستقبال بالتحقق من وصول المبلغ.')),
                              );
                            },
                          )
                        else if (isCompleted)
                          const Text('✅ تم تحقق المشغل من استلام المبلغ واكتمال الحجز رسمياً.', style: TextStyle(color: Color(0xFF166534), fontWeight: FontWeight.bold))
                        else
                          const Text('⏳ بانتظار تحقق موظفة استقبال المشغل من وصول المبلغ البنكي.', style: TextStyle(color: Color(0xFF92400E), fontSize: 12)),
                      ],
                    ),
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}
