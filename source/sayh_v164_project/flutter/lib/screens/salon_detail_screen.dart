import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/models.dart';
import '../services/app_data_service.dart';
import 'queue_tracker_screen.dart';

class SalonDetailScreen extends StatefulWidget {
  final Salon salon;
  const SalonDetailScreen({super.key, required this.salon});

  @override
  State<SalonDetailScreen> createState() => _SalonDetailScreenState();
}

class _SalonDetailScreenState extends State<SalonDetailScreen> {
  final Set<String> _selectedServiceIds = {};
  String? _selectedEmployeeId;
  String _bookingKind = 'direct'; // 'direct' or 'advance'
  DateTime _advanceDate = DateTime.now().add(const Duration(days: 1));
  TimeOfDay _advanceTime = const TimeOfDay(hour: 16, minute: 30);

  int get _servicesTotal => widget.salon.services
      .where((s) => _selectedServiceIds.contains(s.id))
      .fold(0, (sum, item) => sum + item.priceSAR);

  int get _employeeFee {
    if (_selectedEmployeeId == null) return 0;
    final emp = widget.salon.employees.firstWhere((e) => e.id == _selectedEmployeeId, orElse: () => const Employee(id: '', name: '', role: ''));
    return emp.extraFeeSAR;
  }

  int get _grandTotal => _servicesTotal + _employeeFee;

  @override
  void initState() {
    super.initState();
    if (widget.salon.services.isNotEmpty) {
      _selectedServiceIds.add(widget.salon.services.first.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    final salon = widget.salon;

    return Scaffold(
      appBar: AppBar(
        title: Text(salon.name),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Header Card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(color: AppColors.accentPink, borderRadius: BorderRadius.circular(12)),
                        child: const Icon(Icons.spa, color: AppColors.primary, size: 30),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(salon.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                            const SizedBox(height: 4),
                            Text('${salon.city} • ${salon.neighborhood}', style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'الخدمات والحجز والمتابعة في صفحة واحدة ميسرة دون تعقيد.',
                    style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 16),

          // 1. Choose Services (Multi-service)
          const Text('1. اختاري الخدمات المطلوبة:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
          const SizedBox(height: 8),
          for (final service in salon.services)
            Card(
              child: CheckboxListTile(
                value: _selectedServiceIds.contains(service.id),
                activeColor: AppColors.primary,
                title: Text(service.name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                subtitle: Text('${service.category} • مدة الخدمة تقريباً ${service.durationMinutes} دقيقة'),
                secondary: Text(
                  '${service.priceSAR} ر.س',
                  style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary, fontSize: 15),
                ),
                onChanged: (val) {
                  setState(() {
                    if (val == true) {
                      _selectedServiceIds.add(service.id);
                    } else {
                      if (_selectedServiceIds.length > 1) {
                        _selectedServiceIds.remove(service.id);
                      }
                    }
                  });
                },
              ),
            ),

          const SizedBox(height: 16),

          // 2. Select Employee (Optional, with fee)
          const Text('2. اختيار الموظفة (اختياري برسوم يحددها المشغل):', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          const SizedBox(height: 8),
          Card(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String?>(
                  isExpanded: true,
                  value: _selectedEmployeeId,
                  hint: const Text('بدون تفضيل (الموظفة المتاحة أولاً) — مجاناً'),
                  items: [
                    const DropdownMenuItem<String?>(
                      value: null,
                      child: Text('بدون تفضيل (الموظفة المتاحة أولاً) — مجاناً'),
                    ),
                    ...salon.employees.map((emp) => DropdownMenuItem<String?>(
                          value: emp.id,
                          child: Text('${emp.name} (${emp.role}) — إضافي +${emp.extraFeeSAR} ر.س'),
                        )),
                  ],
                  onChanged: (val) => setState(() => _selectedEmployeeId = val),
                ),
              ),
            ),
          ),

          const SizedBox(height: 16),

          // 3. Choose Booking Kind
          const Text('3. نوع الحجز:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: ChoiceChip(
                  label: const Center(child: Text('حجز دور مباشر (الآن)')),
                  selected: _bookingKind == 'direct',
                  selectedColor: AppColors.primary.withOpacity(0.18),
                  labelStyle: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: _bookingKind == 'direct' ? AppColors.primary : AppColors.textSecondary,
                  ),
                  onSelected: (val) => setState(() => _bookingKind = 'direct'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ChoiceChip(
                  label: const Center(child: Text('حجز مسبق (حتى 14 يوم)')),
                  selected: _bookingKind == 'advance',
                  selectedColor: AppColors.primary.withOpacity(0.18),
                  labelStyle: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: _bookingKind == 'advance' ? AppColors.primary : AppColors.textSecondary,
                  ),
                  onSelected: (val) => setState(() => _bookingKind = 'advance'),
                ),
              ),
            ],
          ),

          // Advance Booking Date/Time pickers
          if (_bookingKind == 'advance') ...[
            const SizedBox(height: 12),
            Card(
              color: const Color(0xFFF8FAFC),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.calendar_today, size: 16, color: AppColors.primary),
                        SizedBox(width: 8),
                        Text('تحديد موعد الحجز المسبق:', style: TextStyle(fontWeight: FontWeight.bold)),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () async {
                              final picked = await showDatePicker(
                                context: context,
                                initialDate: _advanceDate,
                                firstDate: DateTime.now(),
                                lastDate: DateTime.now().add(const Duration(days: 14)),
                              );
                              if (picked != null) setState(() => _advanceDate = picked);
                            },
                            child: Text('${_advanceDate.year}-${_advanceDate.month}-${_advanceDate.day}'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () async {
                              final picked = await showTimePicker(
                                context: context,
                                initialTime: _advanceTime,
                              );
                              if (picked != null) setState(() => _advanceTime = picked);
                            },
                            child: Text('${_advanceTime.hour}:${_advanceTime.minute.toString().padLeft(2, '0')}'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    const Text('تذكير آلي قبل الموعد بساعتين وفق شروط التطبيق.', style: TextStyle(fontSize: 11, color: AppColors.textMuted)),
                  ],
                ),
              ),
            ),
          ],

          const SizedBox(height: 20),

          // Summary & Confirmation
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: BorderSide(color: AppColors.primary.withOpacity(0.3)),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('إجمالي الخدمات المختارة:', style: TextStyle(color: AppColors.textSecondary)),
                    Text('$_servicesTotal ر.س', style: const TextStyle(fontWeight: FontWeight.bold)),
                  ],
                ),
                if (_employeeFee > 0) ...[
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('رسوم تفضيل الموظفة:', style: TextStyle(color: AppColors.textSecondary)),
                      Text('+$_employeeFee ر.س', style: const TextStyle(fontWeight: FontWeight.bold)),
                    ],
                  ),
                ],
                const Divider(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('الإجمالي المستحق:', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900)),
                    Text('$_grandTotal ر.س', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: AppColors.primary)),
                  ],
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 50,
                  child: FilledButton(
                    onPressed: () {
                      final selectedServices = widget.salon.services
                          .where((s) => _selectedServiceIds.contains(s.id))
                          .map((s) => s.name)
                          .toList();

                      final empName = _selectedEmployeeId != null
                          ? widget.salon.employees.firstWhere((e) => e.id == _selectedEmployeeId).name
                          : null;

                      DateTime? appTime;
                      if (_bookingKind == 'advance') {
                        appTime = DateTime(_advanceDate.year, _advanceDate.month, _advanceDate.day, _advanceTime.hour, _advanceTime.minute);
                      }

                      final newBooking = AppDataService.instance.createBooking(
                        salonId: widget.salon.id,
                        salonName: widget.salon.name,
                        serviceNames: selectedServices,
                        employeeName: empName,
                        kind: _bookingKind,
                        appointmentTime: appTime,
                        totalPriceSAR: _grandTotal,
                        customerName: 'مريم الصالح',
                        customerPhone: '0551234567',
                      );

                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('تم تأكيد حجزك برقم #${newBooking.number} بنجاح!')),
                      );

                      Navigator.pushReplacement(
                        context,
                        MaterialPageRoute(builder: (_) => QueueTrackerScreen(booking: newBooking)),
                      );
                    },
                    child: Text(_bookingKind == 'direct' ? 'تأكيد الحجز المباشر واستلام رقم الدور' : 'إرسال طلب الحجز المسبق للمشغل'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
