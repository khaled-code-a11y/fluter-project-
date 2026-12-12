import 'package:flutter/material.dart';
import '../../core/app_theme.dart';
import '../../models/models.dart';
import '../../services/app_data_service.dart';

class OwnerAdminDashboard extends StatelessWidget {
  const OwnerAdminDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: const Color(0xFF1E1B4B),
        foregroundColor: Colors.white,
        title: const Row(
          children: [
            Icon(Icons.admin_panel_settings, color: Color(0xFFF59E0B)),
            SizedBox(width: 8),
            Text('لوحة مالك منصة سيح ون | SAYH Ⅰ (إدارة النظام والاشتراكات)', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white)),
          ],
        ),
        actions: [
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            ),
            icon: const Icon(Icons.add_circle, size: 18),
            label: const Text('تسجيل مشغل جديد', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
            onPressed: () => _showAddSalonDialog(context),
          ),
          const SizedBox(width: 8),
          TextButton.icon(
            style: TextButton.styleFrom(foregroundColor: const Color(0xFFF59E0B)),
            icon: const Icon(Icons.arrow_back),
            label: const Text('العودة لتطبيق العميلة (موبايل)'),
            onPressed: () => appData.switchRole('customer'),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          // Stat Overview Cards
          Row(
            children: [
              _buildStatCard('المشاغل النشطة بالخرج', '${appData.salons.length}', Icons.storefront, const Color(0xFF3B82F6)),
              const SizedBox(width: 16),
              _buildStatCard('إجمالي الحجوزات اليوم', '${appData.bookings.length}', Icons.event_note, const Color(0xFF10B981)),
              const SizedBox(width: 16),
              _buildStatCard('طلبات الهدايا', '${appData.gifts.length}', Icons.card_giftcard, const Color(0xFFEC4899)),
              const SizedBox(width: 16),
              _buildStatCard('إيراد باقات المنشآت المتوقع', '747 ر.س/شهر', Icons.monetization_on, const Color(0xFFF59E0B)),
            ],
          ),

          const SizedBox(height: 32),

          // Subscription Plans Management Section (As mandated in decisions: Free, Plus, VIP, PRO)
          const Text('باقات سيح لإدارة المشاغل والاشتراكات الشهرية (تحصيل بنكي يدوي):', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 14),

          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildPlanCard('مجانية', '0 ر.س', '10 شهرياً', '0 عروض', '3 صور', 'البداية الأساسية', Colors.grey.shade400, false),
              const SizedBox(width: 14),
              _buildPlanCard('Plus ✦', '149 ر.س', 'غير محدودة', '2 عروض', '6 صور', 'وسّعي حضور مشغلك', const Color(0xFF3B82F6), false),
              const SizedBox(width: 14),
              _buildPlanCard('VIP 💎', '249 ر.س', 'غير محدودة', '4 عروض', '12 صورة', 'اكتشفي قوة مشغلك', const Color(0xFF8B5CF6), true),
              const SizedBox(width: 14),
              _buildPlanCard('PRO 👑', '349 ر.س', 'غير محدودة', '6 عروض', '20 صورة', 'ارتقي بقراراتك', const Color(0xFFF59E0B), false),
            ],
          ),

          const SizedBox(height: 32),

          // Multi-City Management Section
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('إدارة التوسع والمدن المتاحة:', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  ListTile(
                    leading: const CircleAvatar(backgroundColor: Color(0xFFDCFCE7), child: Icon(Icons.location_city, color: Color(0xFF166534))),
                    title: const Text('مدينة الخرج (الإطلاق المعتمد الأول)', style: TextStyle(fontWeight: FontWeight.bold)),
                    subtitle: const Text('القسم النسائي ومراكز السبا نشطة بالكامل مع فهارس واستعلامات معزولة.'),
                    trailing: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: const Color(0xFFDCFCE7), borderRadius: BorderRadius.circular(12)),
                      child: const Text('نشط بالكامل', style: TextStyle(color: Color(0xFF166534), fontWeight: FontWeight.bold, fontSize: 12)),
                    ),
                  ),
                  const Divider(),
                  ListTile(
                    leading: const CircleAvatar(backgroundColor: Color(0xFFF1F5F9), child: Icon(Icons.location_city, color: Color(0xFF64748B))),
                    title: const Text('مدينة الرياض', style: TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF64748B))),
                    subtitle: const Text('معمارية قاعدة البيانات مهيأة عبر معرّف المدينة (cityId) وجاهزة للتفعيل بقرار المالك.'),
                    trailing: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: const Color(0xFFF1F5F9), borderRadius: BorderRadius.circular(12)),
                      child: const Text('جاهز للتفعيل', style: TextStyle(color: Color(0xFF64748B), fontSize: 12)),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 10, offset: const Offset(0, 3)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CircleAvatar(backgroundColor: color.withOpacity(0.12), child: Icon(icon, color: color, size: 20)),
            const SizedBox(height: 14),
            Text(value, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
            const SizedBox(height: 4),
            Text(title, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          ],
        ),
      ),
    );
  }

  Widget _buildPlanCard(String name, String price, String bookings, String offers, String images, String slogan, Color color, bool isFeatured) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: BorderSide(color: isFeatured ? color : const Color(0xFFE2E8F0), width: isFeatured ? 2 : 1),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.03), blurRadius: 8, offset: const Offset(0, 3)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(name, style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: color)),
                if (isFeatured)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(color: color.withOpacity(0.15), borderRadius: BorderRadius.circular(6)),
                    child: Text('الخيار المميز', style: TextStyle(fontSize: 10, color: color, fontWeight: FontWeight.bold)),
                  ),
              ],
            ),
            const SizedBox(height: 6),
            Text(price, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
            const SizedBox(height: 4),
            Text(slogan, style: const TextStyle(fontSize: 11, color: AppColors.textSecondary, fontStyle: FontStyle.italic)),
            const Divider(height: 20),
            _buildPlanFeature('الحجوزات:', bookings),
            _buildPlanFeature('العروض:', offers),
            _buildPlanFeature('الصور:', images),
          ],
        ),
      ),
    );
  }

  Widget _buildPlanFeature(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: AppColors.textSecondary)),
          Text(value, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  void _showAddSalonDialog(BuildContext context) {
    final formKey = GlobalKey<FormState>();
    final nameController = TextEditingController();
    final districtController = TextEditingController();
    final hoursController = TextEditingController(text: '1:00 م - 10:00 م');
    final servicesController = TextEditingController(text: 'تسريح شعر • مكياج سهرة VIP • عناية أظافر');
    String selectedPlan = 'pro';
    final availableCities = AppDataService.instance.availableCities;
    String selectedCity = availableCities.contains('الخرج') ? 'الخرج' : availableCities.first;
    bool isSaving = false;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (dialogContext) {
        return StatefulBuilder(
          builder: (context, setState) {
            return Dialog(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              child: Container(
                width: 520,
                padding: const EdgeInsets.all(24),
                child: SingleChildScrollView(
                  child: Form(
                    key: formKey,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Header
                        Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: BoxDecoration(
                                color: const Color(0xFFFFF7ED),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: const Color(0xFFFFEDD5), width: 1.5),
                              ),
                              child: const Icon(Icons.storefront, color: AppColors.primary, size: 22),
                            ),
                            const SizedBox(width: 12),
                            const Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'تسجيل واعتماد مشغل جديد 🌸',
                                    style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold, color: Color(0xFF0F172A)),
                                  ),
                                  SizedBox(height: 2),
                                  Text(
                                    'إضافة مشغل شريك لمدينة الخرج وإدراجه فورياً بالمنظومة السحابية',
                                    style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.close, color: Colors.grey),
                              onPressed: isSaving ? null : () => Navigator.of(dialogContext).pop(),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        const Divider(height: 1),
                        const SizedBox(height: 16),

                        // Salon Name
                        const Text('اسم المشغل / الصالون *', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: nameController,
                          decoration: InputDecoration(
                            hintText: 'مثال: مركز روز بيوتي النسائي 🌸',
                            filled: true,
                            fillColor: Colors.grey.shade50,
                            border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          ),
                          validator: (val) {
                            if (val == null || val.trim().length < 3) {
                              return 'يرجى إدخال اسم المشغل (3 أحرف على الأقل)';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 14),

                        // City & District Row
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('المدينة المعتمدة *', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                  const SizedBox(height: 6),
                                  DropdownButtonFormField<String>(
                                    value: selectedCity,
                                    decoration: InputDecoration(
                                      filled: true,
                                      fillColor: Colors.grey.shade50,
                                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                                    ),
                                    items: availableCities
                                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                                        .toList(),
                                    onChanged: isSaving
                                        ? null
                                        : (val) {
                                            if (val != null) {
                                              setState(() => selectedCity = val);
                                            }
                                          },
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('الحي بمدينة $selectedCity *', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                  const SizedBox(height: 6),
                                  TextFormField(
                                    controller: districtController,
                                    decoration: InputDecoration(
                                      hintText: 'مثال: حي الزاهر / الخزامى',
                                      filled: true,
                                      fillColor: Colors.grey.shade50,
                                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                                    ),
                                    validator: (val) {
                                      if (val == null || val.trim().isEmpty) {
                                        return 'يرجى إدخال اسم الحي';
                                      }
                                      return null;
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),

                        // Subscription Plan Dropdown
                        const Text('باقة الاشتراك المعتمدة *', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        const SizedBox(height: 6),
                        DropdownButtonFormField<String>(
                          value: selectedPlan,
                          decoration: InputDecoration(
                            filled: true,
                            fillColor: const Color(0xFFFFFBEB),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(10),
                              borderSide: const BorderSide(color: Color(0xFFFDE68A)),
                            ),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          ),
                          items: const [
                            DropdownMenuItem(value: 'pro', child: Text('PRO 👑 (349 ر.س/شهرياً) — أولوية 1')),
                            DropdownMenuItem(value: 'vip', child: Text('VIP 💎 (249 ر.س/شهرياً) — أولوية 2')),
                            DropdownMenuItem(value: 'plus', child: Text('Plus ✦ (149 ر.س/شهرياً) — أولوية 3')),
                          ],
                          onChanged: (val) {
                            if (val != null) setState(() => selectedPlan = val);
                          },
                        ),
                        const SizedBox(height: 14),

                        // Hours
                        const Text('أوقات العمل اليومية', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: hoursController,
                          decoration: InputDecoration(
                            filled: true,
                            fillColor: Colors.grey.shade50,
                            border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          ),
                        ),
                        const SizedBox(height: 14),

                        // Services
                        const Text('الخدمات الرئيسية للمشغل', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        const SizedBox(height: 6),
                        TextFormField(
                          controller: servicesController,
                          decoration: InputDecoration(
                            filled: true,
                            fillColor: Colors.grey.shade50,
                            border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                          ),
                        ),
                        const SizedBox(height: 24),

                        // Action Buttons: Save & Cancel
                        Row(
                          children: [
                            Expanded(
                              flex: 2,
                              child: FilledButton.icon(
                                style: FilledButton.styleFrom(
                                  backgroundColor: AppColors.primary,
                                  padding: const EdgeInsets.symmetric(vertical: 14),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                ),
                                icon: isSaving
                                    ? const SizedBox(
                                        width: 18,
                                        height: 18,
                                        child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                                      )
                                    : const Icon(Icons.save_rounded, size: 20),
                                label: Text(
                                  isSaving ? 'جاري حفظ واعتماد المشغل...' : 'حفظ واعتماد المشغل 🌸',
                                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                ),
                                onPressed: isSaving
                                    ? null
                                    : () async {
                                        if (formKey.currentState?.validate() != true) return;
                                        setState(() => isSaving = true);

                                        final newSalon = Salon(
                                          id: 'salon_${DateTime.now().millisecondsSinceEpoch}',
                                          name: nameController.text.trim(),
                                          city: selectedCity,
                                          neighborhood: districtController.text.trim(),
                                          plan: selectedPlan,
                                          isOpen: true,
                                          services: [
                                            const ServiceItem(
                                              id: 's_main',
                                              name: 'خدمات التزيين والعناية',
                                              category: 'عام',
                                              priceSAR: 150,
                                              durationMinutes: 45,
                                            ),
                                          ],
                                        );

                                        await AppDataService.instance.addSalon(newSalon);

                                        if (dialogContext.mounted) {
                                          Navigator.of(dialogContext).pop();
                                        }

                                        if (context.mounted) {
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            SnackBar(
                                              content: Text('تم تسجيل وقبول ${newSalon.name} بنجاح! تم إدراجه في المشاغل المسجلة 👑'),
                                              backgroundColor: const Color(0xFF10B981),
                                            ),
                                          );
                                        }
                                      },
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: OutlinedButton(
                                style: OutlinedButton.styleFrom(
                                  padding: const EdgeInsets.symmetric(vertical: 14),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                                ),
                                onPressed: isSaving ? null : () => Navigator.of(dialogContext).pop(),
                                child: const Text('إلغاء', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }
}
