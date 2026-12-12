import 'package:flutter/material.dart';
import '../../core/app_theme.dart';
import '../../models/models.dart';
import '../../services/app_data_service.dart';

class SalonReceptionDashboard extends StatefulWidget {
  const SalonReceptionDashboard({super.key});

  @override
  State<SalonReceptionDashboard> createState() => _SalonReceptionDashboardState();
}

class _SalonReceptionDashboardState extends State<SalonReceptionDashboard> {
  String _selectedServiceId = 'hair_styling';
  Booking? _selectedBooking;

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return Scaffold(
      backgroundColor: const Color(0xFFF1F5F9),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F172A),
        foregroundColor: Colors.white,
        title: const Row(
          children: [
            Icon(Icons.tablet_mac, color: AppColors.primary),
            SizedBox(width: 8),
            Text('لوحة استقبال المشغل (التابلت / الويب)', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Colors.white)),
            SizedBox(width: 12),
            Chip(
              label: Text('مشغل دار الورد • الخرج', style: TextStyle(fontSize: 11, color: Colors.white, fontWeight: FontWeight.bold)),
              backgroundColor: Color(0xFF334155),
            ),
          ],
        ),
        actions: [
          // Switch back to customer view button
          TextButton.icon(
            style: TextButton.styleFrom(foregroundColor: AppColors.primary),
            icon: const Icon(Icons.arrow_back),
            label: const Text('العودة لتطبيق العميلة (موبايل)'),
            onPressed: () => appData.switchRole('customer'),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: ListenableBuilder(
        listenable: appData,
        builder: (context, _) {
          final currentServing = appData.getCurrentServingNumber(_selectedServiceId);

          return Row(
            children: [
              // Left / Center panel: Queue Management and controls
              Expanded(
                flex: 6,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Top Action Bar: Current Queue & Next Number button
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          boxShadow: [
                            BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 10, offset: const Offset(0, 3)),
                          ],
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('الرقم الذي يتم خدمته حالياً:', style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    Text('#$currentServing', style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w900, color: AppColors.primary)),
                                    const SizedBox(width: 12),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                      decoration: BoxDecoration(color: const Color(0xFFDCFCE7), borderRadius: BorderRadius.circular(20)),
                                      child: const Text('مباشر نشط', style: TextStyle(color: Color(0xFF166534), fontSize: 11, fontWeight: FontWeight.bold)),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            // "تمت الخدمة" button -> advances the queue live
                            FilledButton.icon(
                              style: FilledButton.styleFrom(
                                backgroundColor: const Color(0xFF10B981),
                                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
                              ),
                              icon: const Icon(Icons.check_circle_outline),
                              label: const Text('تمت الخدمة (انتقال للرقم التالي)', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                              onPressed: () {
                                appData.advanceQueue(_selectedServiceId);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('تم إنهاء الخدمة والانتقال إلى الرقم #${currentServing + 1} وتحديث شاشات العميلات فوراً!'),
                                  ),
                                );
                              },
                            ),
                          ],
                        ),
                      ),

                      const SizedBox(height: 16),

                      // Tabs for Service Queues
                      Row(
                        children: [
                          _buildServiceTab('hair_styling', 'تصفيف الشعر'),
                          const SizedBox(width: 8),
                          _buildServiceTab('makeup', 'المكياج'),
                          const SizedBox(width: 8),
                          _buildServiceTab('spa_care', 'السبا والعناية'),
                          const SizedBox(width: 8),
                          _buildServiceTab('nails', 'الأظافر'),
                        ],
                      ),

                      const SizedBox(height: 14),

                      // Bookings Queue Table (Numbers only to preserve privacy as mandated)
                      const Text('قائمة الحجوزات بالأرقام (مراعاة لخصوصية العميلات في شاشة الاستقبال):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: AppColors.textSecondary)),
                      const SizedBox(height: 8),

                      Expanded(
                        child: ListView.separated(
                          itemCount: appData.bookings.length,
                          separatorBuilder: (_, __) => const SizedBox(height: 8),
                          itemBuilder: (context, idx) {
                            final b = appData.bookings[idx];
                            final isCurrent = b.number == currentServing;
                            final isSelected = _selectedBooking?.id == b.id;

                            return Card(
                              elevation: isSelected ? 2 : 0.5,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12),
                                side: BorderSide(color: isCurrent ? AppColors.primary : (isSelected ? AppColors.primary : const Color(0xFFE2E8F0)), width: isCurrent ? 2 : 1),
                              ),
                              child: ListTile(
                                onTap: () => setState(() => _selectedBooking = b),
                                leading: CircleAvatar(
                                  backgroundColor: isCurrent ? AppColors.primary : const Color(0xFFF1F5F9),
                                  foregroundColor: isCurrent ? Colors.white : AppColors.textPrimary,
                                  child: Text('#${b.number}', style: const TextStyle(fontWeight: FontWeight.w900)),
                                ),
                                title: Row(
                                  children: [
                                    Text('حجز رقم #${b.number} (${b.kind == "direct" ? "مباشر" : "مسبق"})', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                                    const SizedBox(width: 8),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(color: b.stateColor.withOpacity(0.12), borderRadius: BorderRadius.circular(6)),
                                      child: Text(b.stateArabic, style: TextStyle(color: b.stateColor, fontSize: 10, fontWeight: FontWeight.bold)),
                                    ),
                                  ],
                                ),
                                subtitle: Text('${b.serviceNames.join(", ")} • ${b.totalPriceSAR} ر.س'),
                                trailing: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    if (b.state == BookingState.confirmed)
                                      IconButton(
                                        icon: const Icon(Icons.fast_forward_outlined, color: Color(0xFF8B5CF6)),
                                        tooltip: 'تخطي مؤقت (تأخرت العميلة)',
                                        onPressed: () {
                                          appData.skipBooking(b.id);
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            SnackBar(content: Text('تم تسجيل تخطي مؤقت للرقم #${b.number} دون إلغاء.')),
                                          );
                                        },
                                      ),
                                    if (b.state == BookingState.pending)
                                      TextButton(
                                        onPressed: () => appData.confirmAdvanceBooking(b.id),
                                        child: const Text('تأكيد الموعد'),
                                      ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Right panel: Booking details and Gift approval actions
              Expanded(
                flex: 4,
                child: Container(
                  margin: const EdgeInsets.all(16),
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: BorderSide(color: Colors.grey.shade200),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('تفاصيل الحجز المحدد والاتصال عند الحاجة:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                      const SizedBox(height: 12),
                      if (_selectedBooking != null) ...[
                        _buildDetailRow('رقم الدور', '#${_selectedBooking!.number}'),
                        _buildDetailRow('اسم العميلة', _selectedBooking!.customerName),
                        _buildDetailRow('رقم الجوال', _selectedBooking!.customerPhone),
                        _buildDetailRow('الخدمة', _selectedBooking!.serviceNames.join("، ")),
                        _buildDetailRow('الموظفة المحددة', _selectedBooking!.employeeName ?? 'بدون تفضيل'),
                        _buildDetailRow('الحالة الحالية', _selectedBooking!.stateArabic),
                        _buildDetailRow('إجمالي السعر', '${_selectedBooking!.totalPriceSAR} ر.س'),
                      ] else
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 40),
                          child: Center(child: Text('اضغطي على أي حجز من القائمة لعرض تفاصيل الاتصال الكاملة.', style: TextStyle(color: AppColors.textSecondary))),
                        ),

                      const Divider(height: 32),

                      // Gift Approvals section in Reception
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('طلبات الهدايا والتحويل 🎁', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                          Chip(label: Text('${appData.gifts.length} طلبات', style: const TextStyle(fontSize: 10))),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Expanded(
                        child: ListView.builder(
                          itemCount: appData.gifts.length,
                          itemBuilder: (context, idx) {
                            final g = appData.gifts[idx];
                            return Container(
                              margin: const EdgeInsets.only(bottom: 8),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFDF2F8),
                                borderRadius: BorderRadius.circular(10),
                                border: BorderSide(color: Colors.pink.shade100),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text('هدية من: ${g.senderName}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                                      Text('${g.totalPriceSAR} ر.س', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary)),
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text('للمستفيدة: ${g.recipientName} (${g.statusArabic})', style: const TextStyle(fontSize: 11, color: Color(0xFF831843))),
                                  const SizedBox(height: 8),
                                  if (g.status != 'completed')
                                    FilledButton(
                                      style: FilledButton.styleFrom(
                                        backgroundColor: const Color(0xFF10B981),
                                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                                      ),
                                      onPressed: () {
                                        appData.confirmGiftTransfer(g.id);
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          const SnackBar(content: Text('تم تأكيد وصول التحويل البنكي وتفعيل الهدية بنجاح!')),
                                        );
                                      },
                                      child: const Text('تأكيد استلام الحوالة البنكية', style: TextStyle(fontSize: 11)),
                                    ),
                                ],
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _buildServiceTab(String id, String label) {
    final isSelected = _selectedServiceId == id;
    return ChoiceChip(
      label: Text(label),
      selected: isSelected,
      selectedColor: AppColors.primary.withOpacity(0.15),
      labelStyle: TextStyle(
        fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
        color: isSelected ? AppColors.primary : AppColors.textSecondary,
      ),
      onSelected: (_) => setState(() => _selectedServiceId = id),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: AppColors.textPrimary)),
        ],
      ),
    );
  }
}
