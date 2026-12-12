import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../services/app_data_service.dart';
import 'recipient_gift_screen.dart';

class CreateGiftScreen extends StatefulWidget {
  const CreateGiftScreen({super.key});

  @override
  State<CreateGiftScreen> createState() => _CreateGiftScreenState();
}

class _CreateGiftScreenState extends State<CreateGiftScreen> {
  final _senderNameController = TextEditingController(text: 'فهد');
  final _recipientNameController = TextEditingController(text: 'سارة');
  final _recipientPhoneController = TextEditingController(text: '0559876543');
  final _messageController = TextEditingController(text: 'هدية متواضعة لأجمل إنسانة بمناسبة الترقية 🌸💕');

  String _selectedSalonId = 'salon_kharj_1';
  final Set<String> _selectedServices = {'تسريح وتصفيف شعر بروتين', 'مكياج سهرة VIP'};

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;
    final salon = appData.salons.firstWhere((s) => s.id == _selectedSalonId, orElse: () => appData.salons.first);

    return Scaffold(
      appBar: AppBar(
        title: const Text('فاجئ من تحب 🎁 (إهداء حجز)'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Banner
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFFDF2F8), Color(0xFFFCE7F3)],
              ),
              borderRadius: BorderRadius.circular(16),
              border: BorderSide(color: Colors.pink.shade200),
            ),
            child: const Row(
              children: [
                Text('🎁', style: TextStyle(fontSize: 32)),
                SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('إهداء خدمة نسائية بكل خصوصية', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: Color(0xFF831843))),
                      SizedBox(height: 4),
                      Text(
                        'أهدي من تحب باقة صالون أو سبا؛ تمر الهدية بموافقة المستفيدة ثم المشغل قبل التحويل.',
                        style: TextStyle(fontSize: 12, color: Color(0xFF9D174D), height: 1.4),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // 1. Sender Name
          const Text('اسمك (كما تحب أن يظهر للمستفيدة):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
          const SizedBox(height: 6),
          TextField(
            controller: _senderNameController,
            decoration: InputDecoration(
              hintText: 'اكتب اسمك أو لقبك هنا...',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFE2E8F0))),
            ),
          ),

          const SizedBox(height: 16),

          // 2. Recipient Info
          const Text('بيانات المستفيدة:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
          const SizedBox(height: 6),
          TextField(
            controller: _recipientNameController,
            decoration: InputDecoration(
              hintText: 'اسم المستفيدة',
              prefixIcon: const Icon(Icons.person_outline),
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
          const SizedBox(height: 8),
          TextField(
            controller: _recipientPhoneController,
            keyboardType: TextInputType.phone,
            decoration: InputDecoration(
              hintText: 'رقم الجوال (05xxxxxxx)',
              prefixIcon: const Icon(Icons.phone_outlined),
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),

          const SizedBox(height: 16),

          // 3. Message up to 150 chars with counter
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('رسالة الإهداء (اختيارية):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
              Text('${_messageController.text.length}/150', style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
            ],
          ),
          const SizedBox(height: 6),
          TextField(
            controller: _messageController,
            maxLength: 150,
            maxLines: 3,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(
              hintText: 'اكتب كلماتك الجميلة… وخلي هديتك تتكلم عنك 🌸',
              filled: true,
              fillColor: Colors.white,
              counterText: '',
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),

          const SizedBox(height: 16),

          // 4. Salon and Services
          const Text('اختيار المشغل والخدمات المهداة:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
          const SizedBox(height: 8),
          Card(
            child: Column(
              children: salon.services.map((s) {
                final isSelected = _selectedServices.contains(s.name);
                return CheckboxListTile(
                  value: isSelected,
                  activeColor: AppColors.primary,
                  title: Text(s.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  subtitle: Text('${s.priceSAR} ر.س'),
                  onChanged: (val) {
                    setState(() {
                      if (val == true) {
                        _selectedServices.add(s.name);
                      } else {
                        if (_selectedServices.length > 1) _selectedServices.remove(s.name);
                      }
                    });
                  },
                );
              }).toList(),
            ),
          ),

          const SizedBox(height: 16),

          // Clarification Box as mandated
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF3C7),
              borderRadius: BorderRadius.circular(12),
              border: BorderSide(color: Colors.amber.shade300),
            ),
            child: const Text(
              '⚠️ هديتك لن تكتمل إلا بعد موافقة المستفيدة والمشغل. لا تحوّل أي مبلغ الآن؛ سنعرض لك بيانات التحويل البنكي بعد اكتمال الموافقات.',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF92400E), height: 1.4),
            ),
          ),

          const SizedBox(height: 20),

          // Submit button
          SizedBox(
            width: double.infinity,
            height: 52,
            child: FilledButton.icon(
              icon: const Icon(Icons.send_rounded),
              label: const Text('إرسال طلب الهدية 🎁', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
              onPressed: () {
                final gift = appData.createGift(
                  salonId: salon.id,
                  salonName: salon.name,
                  serviceNames: _selectedServices.toList(),
                  senderName: _senderNameController.text.trim(),
                  senderPhone: '0501112233',
                  recipientName: _recipientNameController.text.trim(),
                  recipientPhone: _recipientPhoneController.text.trim(),
                  message: _messageController.text.trim(),
                  totalPriceSAR: 430,
                  iban: salon.iban,
                  bankName: salon.bankName,
                );

                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('تم إرسال طلب الهدية للمستفيدة بنجاح!')),
                );

                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => RecipientGiftScreen(gift: gift)),
                );
              },
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }
}
