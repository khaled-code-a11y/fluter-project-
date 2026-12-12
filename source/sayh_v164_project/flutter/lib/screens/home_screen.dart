import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../services/app_data_service.dart';
import 'salon_list_screen.dart';
import 'queue_tracker_screen.dart';
import 'create_gift_screen.dart';
import 'customer_bookings_screen.dart';
import 'dashboards/salon_reception_dashboard.dart';
import 'dashboards/owner_admin_dashboard.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return ListenableBuilder(
      listenable: appData,
      builder: (context, _) {
        // If current role is reception or owner, route to dashboard view
        if (appData.currentRole == 'reception') {
          return const SalonReceptionDashboard();
        } else if (appData.currentRole == 'owner') {
          return const OwnerAdminDashboard();
        }

        final pages = [
          _buildHomeFeed(context, appData),
          const SalonListScreen(),
          const CreateGiftScreen(),
          const CustomerBookingsScreen(),
        ];

        return Scaffold(
          appBar: AppBar(
            title: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: const Text('الخرج', style: TextStyle(fontSize: 13, color: AppColors.primary, fontWeight: FontWeight.bold)),
                ),
                const SizedBox(width: 8),
                const Text('سيح  Ⅰ  SAYH', style: TextStyle(fontWeight: FontWeight.w900)),
              ],
            ),
            actions: [
              // Role Switcher in AppBar
              PopupMenuButton<String>(
                icon: const Icon(Icons.account_circle_outlined, color: AppColors.primary),
                tooltip: 'تبديل دور المستخدم للتجربة',
                onSelected: (role) => appData.switchRole(role),
                itemBuilder: (context) => const [
                  PopupMenuItem(value: 'customer', child: Text('👤 دور العميلة (تطبيق الموبايل)')),
                  PopupMenuItem(value: 'reception', child: Text('👩‍💼 دور موظفة الاستقبال (تابلت)')),
                  PopupMenuItem(value: 'owner', child: Text('👑 دور مالك التطبيق (لوحة سيح)')),
                ],
              ),
            ],
          ),
          body: pages[_currentIndex],
          bottomNavigationBar: NavigationBar(
            selectedIndex: _currentIndex,
            onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
            destinations: const [
              NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'الرئيسية'),
              NavigationDestination(icon: Icon(Icons.spa_outlined), selectedIcon: Icon(Icons.spa), label: 'المشاغل'),
              NavigationDestination(icon: Icon(Icons.card_giftcard_outlined), selectedIcon: Icon(Icons.card_giftcard), label: 'الهدايا'),
              NavigationDestination(icon: Icon(Icons.event_available_outlined), selectedIcon: Icon(Icons.event_available), label: 'حجوزاتي'),
            ],
          ),
        );
      },
    );
  }

  Widget _buildHomeFeed(BuildContext context, AppDataService appData) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Chime audio notification banner (when queue turn is active)
        if (appData.lastChimeNotification != null)
          Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF3C7),
              borderRadius: BorderRadius.circular(12),
              border: BorderSide(color: Colors.amber.shade600),
            ),
            child: Row(
              children: [
                const Icon(Icons.notifications_active, color: Color(0xFFD97706)),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    appData.lastChimeNotification!,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF92400E)),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  onPressed: () => appData.clearNotification(),
                ),
              ],
            ),
          ),

        // Welcome Hero Banner
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [Color(0xFF1E293B), Color(0xFF0F172A)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(18),
            boxShadow: [
              BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 10, offset: const Offset(0, 4)),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('مرحباً بكِ في سيح 🌸', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(color: AppColors.primary, borderRadius: BorderRadius.circular(20)),
                    child: const Text('الخرج الذكية', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              const Text(
                'احجزي دورك المباشر أو موعدك المسبق في أفضل مشاغل الخرج دون انتظار.',
                style: TextStyle(color: Color(0xFF94A3B8), fontSize: 13, height: 1.4),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                    ),
                    onPressed: () => setState(() => _currentIndex = 1),
                    icon: const Icon(Icons.search, size: 16),
                    label: const Text('استعراض المشاغل', style: TextStyle(fontSize: 13)),
                  ),
                  const SizedBox(width: 10),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Color(0xFF475569)),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    ),
                    onPressed: () => setState(() => _currentIndex = 2),
                    icon: const Icon(Icons.card_giftcard, size: 16, color: Color(0xFFF472B6)),
                    label: const Text('فاجئ من تحب 🎁', style: TextStyle(fontSize: 13)),
                  ),
                ],
              ),
            ],
          ),
        ),

        const SizedBox(height: 24),

        // Live Queue Status Widget for active booking
        _buildActiveQueueCard(context, appData),

        const SizedBox(height: 24),

        // Section 1: المشاغل النسائية النشطة بالخرج (Active Section)
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('المشاغل والصالونات المعتمدة بالخرج', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
            TextButton(
              onPressed: () => setState(() => _currentIndex = 1),
              child: const Text('عرض الكل'),
            ),
          ],
        ),
        const SizedBox(height: 8),
        for (final salon in appData.salons.take(2))
          Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: AppColors.accentPink,
                child: const Icon(Icons.spa, color: AppColors.primary),
              ),
              title: Text(salon.name, style: const TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('${salon.city} • ${salon.neighborhood} • ${salon.services.length} خدمات'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 14),
              onTap: () {
                setState(() => _currentIndex = 1);
              },
            ),
          ),

        const SizedBox(height: 24),

        // Section 2: أقسام قادمة قريباً (Mandated Teaser Card)
        Card(
          color: const Color(0xFFF8FAFC),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: Color(0xFFE2E8F0)),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(color: const Color(0xFFEEF2F6), borderRadius: BorderRadius.circular(12)),
                    child: const Icon(Icons.hourglass_top_outlined, color: Color(0xFF64748B)),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text('أقسام قادمة قريباً في سيح', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                            SizedBox(width: 8),
                            Chip(
                              label: Text('قريباً', style: TextStyle(fontSize: 10, color: Color(0xFF475569))),
                              padding: EdgeInsets.zero,
                              materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                            ),
                          ],
                        ),
                        SizedBox(height: 4),
                        Text(
                          'مراكز العناية الرجالية، العيادات، واستكشاف مدن الرياض وجدة لاحقاً.',
                          style: TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildActiveQueueCard(BuildContext context, AppDataService appData) {
    final directBooking = appData.bookings.firstWhere(
      (b) => b.kind == 'direct' && b.state == BookingState.confirmed,
      orElse: () => appData.bookings.first,
    );

    final currentServing = appData.getCurrentServingNumber('hair_styling');
    final ahead = directBooking.number > currentServing ? directBooking.number - currentServing : 0;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: BorderSide(color: AppColors.primary.withOpacity(0.3), width: 1.5),
        boxShadow: [
          BoxShadow(color: AppColors.primary.withOpacity(0.06), blurRadius: 10, offset: const Offset(0, 3)),
        ],
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    width: 10,
                    height: 10,
                    decoration: const BoxDecoration(shape: BoxShape.circle, color: Color(0xFF10B981)),
                  ),
                  const SizedBox(width: 8),
                  const Text('متابعة دورك اللحظي (مباشر)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                ],
              ),
              Text(directBooking.salonName, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
            ],
          ),
          const Divider(height: 24),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              Column(
                children: [
                  const Text('رقمك الثابت', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                  const SizedBox(height: 4),
                  Text('#${directBooking.number}', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: AppColors.primary)),
                ],
              ),
              Container(width: 1, height: 40, color: const Color(0xFFE2E8F0)),
              Column(
                children: [
                  const Text('الرقم الحالي بالمشغل', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                  const SizedBox(height: 4),
                  Text('#$currentServing', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: Color(0xFF1E293B))),
                ],
              ),
              Container(width: 1, height: 40, color: const Color(0xFFE2E8F0)),
              Column(
                children: [
                  const Text('المتبقي قبلك', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                  const SizedBox(height: 4),
                  Text(
                    ahead == 0 ? 'دورك الآن!' : '$ahead عميلات',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w900,
                      color: ahead == 0 ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => QueueTrackerScreen(booking: directBooking)),
                );
              },
              child: const Text('فتح شاشة تتبع العداد ونبض الدور الكاملة'),
            ),
          ),
        ],
      ),
    );
  }
}
