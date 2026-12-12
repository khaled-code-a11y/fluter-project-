import 'dart:async';
import 'package:flutter/foundation.dart';
import '../models/models.dart';
import 'firestore_service.dart';

class SubscriptionRequest {
  final int id;
  final String salonName;
  final String city;
  final String plan;
  final int amountSAR;
  final String dateLabel;
  final String transferNote;
  String status; // 'pending' | 'active'

  SubscriptionRequest({
    required this.id,
    required this.salonName,
    required this.city,
    required this.plan,
    required this.amountSAR,
    required this.dateLabel,
    required this.transferNote,
    required this.status,
  });
}

class AppDataService extends ChangeNotifier {
  static final AppDataService instance = AppDataService._internal();

  AppDataService._internal() {
    _initSeedData();
    _connectFirestore();
  }

  final FirestoreService _firestore = FirestoreService.instance;
  StreamSubscription<List<Salon>>? _salonsSub;
  StreamSubscription<List<Booking>>? _bookingsSub;
  StreamSubscription<List<GiftBooking>>? _giftsSub;

  // Active Role: 'customer', 'reception', 'owner'
  String _currentRole = 'customer';
  String get currentRole => _currentRole;
  void switchRole(String role) {
    _currentRole = role;
    notifyListeners();
  }

  String _selectedCity = 'الخرج';
  String get selectedCity => _selectedCity;
  void selectCity(String cityName) {
    _selectedCity = cityName;
    notifyListeners();
  }

  bool _giftsPaused = false;
  bool get giftsPaused => _giftsPaused;
  void toggleGiftsPaused() {
    _giftsPaused = !_giftsPaused;
    notifyListeners();
  }

  DateTime? _cooldownUntil;
  DateTime? get cooldownUntil => _cooldownUntil;
  bool get isCooldownActive => _cooldownUntil != null && DateTime.now().isBefore(_cooldownUntil!);
  void clearCooldownForTesting() {
    _cooldownUntil = null;
    notifyListeners();
  }

  final Set<String> _favoriteSalonIds = {'taj_al_aroos', 'mirat_sharq'};
  Set<String> get favoriteSalonIds => Set.unmodifiable(_favoriteSalonIds);
  void toggleFavorite(String salonId) {
    if (_favoriteSalonIds.contains(salonId)) {
      _favoriteSalonIds.remove(salonId);
    } else {
      _favoriteSalonIds.add(salonId);
    }
    notifyListeners();
  }

  final List<Salon> _salons = [];
  List<Salon> get salons => List.unmodifiable(_salons);

  final List<SubscriptionRequest> _subscriptions = [
    SubscriptionRequest(
      id: 1087,
      salonName: 'مشغل جميلتي',
      city: 'الخرج',
      plan: 'Plus',
      amountSAR: 149,
      dateLabel: '13 نوفمبر 2026 - 02:40 م',
      transferNote: 'أبلغ المشغل عن التحويل',
      status: 'pending',
    ),
    SubscriptionRequest(
      id: 1086,
      salonName: 'مرآة الشرق',
      city: 'الخرج',
      plan: 'VIP',
      amountSAR: 249,
      dateLabel: '13 نوفمبر 2026 - 11:55 ص',
      transferNote: 'أبلغ المشغل عن التحويل',
      status: 'pending',
    ),
    SubscriptionRequest(
      id: 1085,
      salonName: 'قصر الزمرد',
      city: 'الخرج',
      plan: 'PRO',
      amountSAR: 349,
      dateLabel: '12 نوفمبر 2026 - 09:32 م',
      transferNote: 'تحويل مؤكد',
      status: 'active',
    ),
  ];
  List<SubscriptionRequest> get subscriptions => List.unmodifiable(_subscriptions);

  final List<PlatformCity> _expansionCities = [
    const PlatformCity(name: 'الخرج', isActive: true, status: 'active', label: 'نشطة ومفعلة للإطلاق الأول 🌸'),
    const PlatformCity(name: 'الرياض', isActive: false, status: 'ready', label: 'البنية معزولة ومجهزة للإطلاق الفوري 🚀'),
    const PlatformCity(name: 'جدة', isActive: false, status: 'ready', label: 'البنية معزولة ومجهزة للإطلاق الفوري 🚀'),
  ];
  List<PlatformCity> get expansionCities => List.unmodifiable(_expansionCities);

  List<String> get activeOperatingCities {
    final activeList = _expansionCities
        .where((c) => c.isActive || c.status == 'active')
        .map((c) => c.name)
        .toList();
    if (activeList.isEmpty) activeList.add('الخرج');
    return activeList;
  }

  List<String> get availableCities => activeOperatingCities;

  void activateCity(String cityName) {
    final idx = _expansionCities.indexWhere((c) => c.name == cityName);
    if (idx != -1) {
      _expansionCities[idx] = PlatformCity(
        name: cityName,
        isActive: true,
        status: 'active',
        label: 'مفعلة ونشطة حالياً 🌸',
      );
      _lastChimeNotification = '🎉 تم إطلاق تفعيل خدمات سيح ون في مدينة $cityName!';
      notifyListeners();
    }
  }

  final List<Booking> _bookings = [];
  List<Booking> get bookings => List.unmodifiable(_bookings);

  final List<GiftBooking> _gifts = [];
  List<GiftBooking> get gifts => List.unmodifiable(_gifts);

  final Map<String, int> _currentServingNumbers = {
    'haircut': 12,
    'hair_dye': 5,
    'manicure': 14,
    'pedicure': 8,
    'spa': 4,
  };
  int getCurrentServingNumber(String serviceId) => _currentServingNumbers[serviceId] ?? 14;

  String? _lastChimeNotification;
  String? get lastChimeNotification => _lastChimeNotification;
  void clearNotification() {
    _lastChimeNotification = null;
    notifyListeners();
  }

  void _connectFirestore() {
    try {
      _salonsSub = _firestore.streamSalons().listen((cloudSalons) {
        if (cloudSalons.isNotEmpty) {
          _salons.clear();
          _salons.addAll(cloudSalons);
          _sortSalons();
          notifyListeners();
        } else {
          _firestore.seedDefaultSalonsIfEmpty(_salons);
        }
      }, onError: (e) => debugPrint('Firestore salons sync notice: $e'));

      _bookingsSub = _firestore.streamBookings().listen((cloudBookings) {
        if (cloudBookings.isNotEmpty) {
          _bookings.clear();
          _bookings.addAll(cloudBookings);
          notifyListeners();
        }
      }, onError: (e) => debugPrint('Firestore bookings sync notice: $e'));

      _giftsSub = _firestore.streamGifts().listen((cloudGifts) {
        if (cloudGifts.isNotEmpty) {
          _gifts.clear();
          _gifts.addAll(cloudGifts);
          notifyListeners();
        }
      }, onError: (e) => debugPrint('Firestore gifts sync notice: $e'));
    } catch (e) {
      debugPrint('Firestore connection notice: $e');
    }
  }

  void _sortSalons() {
    final priorityOrder = {'pro': 1, 'vip': 2, 'plus': 3, 'free': 4};
    _salons.sort((a, b) => (priorityOrder[a.plan.toLowerCase()] ?? 99).compareTo(priorityOrder[b.plan.toLowerCase()] ?? 99));
  }

  void _initSeedData() {
    const defaultServices = [
      ServiceItem(id: 'haircut', name: 'قص الشعر', category: 'الشعر', priceSAR: 150, durationMinutes: 40),
      ServiceItem(id: 'hair_dye', name: 'صبغ الشعر', category: 'الشعر', priceSAR: 350, durationMinutes: 90),
      ServiceItem(id: 'manicure', name: 'منكير', category: 'الأظافر', priceSAR: 80, durationMinutes: 30),
      ServiceItem(id: 'pedicure', name: 'بديكير', category: 'الأظافر', priceSAR: 100, durationMinutes: 35),
      ServiceItem(id: 'spa', name: 'سبا واسترخاء', category: 'السبا', priceSAR: 250, durationMinutes: 60),
    ];

    const defaultStaff = [
      Employee(id: 'emp_1', name: 'سارة', role: 'أخصائية تجميل', extraFeeSAR: 20),
      Employee(id: 'emp_2', name: 'نادية', role: 'خبيرة شعر', extraFeeSAR: 20),
      Employee(id: 'emp_3', name: 'ريم', role: 'خبيرة مكياج', extraFeeSAR: 30),
    ];

    _salons.addAll([
      const Salon(
        id: 'taj_al_aroos',
        name: 'تاج العروس',
        city: 'الخرج',
        neighborhood: 'حي الخزامى',
        logoUrl: 'assets/images/salon_taj_al_aroos.jpg',
        plan: 'pro',
        isOpen: true,
        iban: 'SA4480000201608010000001',
        bankName: 'مصرف الراجحي',
        accountHolder: 'مؤسسة تاج العروس للتزيين النسائي',
        services: defaultServices,
        employees: defaultStaff,
      ),
      const Salon(
        id: 'qasr_zumurrud',
        name: 'قصر الزمرد',
        city: 'الخرج',
        neighborhood: 'حي الأندلس',
        logoUrl: 'assets/images/salon_qasr_zumurrud.jpg',
        plan: 'vip',
        isOpen: true,
        iban: 'SA5520000104608020000002',
        bankName: 'البنك الأهلي السعودي',
        accountHolder: 'مركز قصر الزمرد النسائي',
        services: defaultServices,
        employees: defaultStaff,
      ),
      const Salon(
        id: 'mirat_sharq',
        name: 'مرآة الشرق',
        city: 'الخرج',
        neighborhood: 'حي اليرموك',
        logoUrl: 'assets/images/salon_mirat_sharq.jpg',
        plan: 'vip',
        isOpen: true,
        iban: 'SA9910000305608030000003',
        bankName: 'بنك الرياض',
        accountHolder: 'مرآة الشرق للجمال',
        services: defaultServices,
        employees: defaultStaff,
      ),
      const Salon(
        id: 'jamilati',
        name: 'جميلتي',
        city: 'الخرج',
        neighborhood: 'حي السلام',
        logoUrl: 'assets/images/salon_jamilati.jpg',
        plan: 'plus',
        isOpen: true,
        iban: 'SA7780000201608040000004',
        bankName: 'مصرف الإنماء',
        accountHolder: 'مشغل جميلتي النسائي',
        services: defaultServices,
        employees: defaultStaff,
      ),
    ]);
    _sortSalons();

    _bookings.addAll([
      Booking(
        id: 'bk_18',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        serviceNames: const ['منكير', 'قص الشعر'],
        employeeName: 'سارة',
        customerUid: 'cust_user_1',
        customerName: 'مريم الصالح',
        customerPhone: '0551234567',
        state: BookingState.confirmed,
        kind: 'direct',
        number: 18,
        totalPriceSAR: 230,
        createdAt: DateTime.now().subtract(const Duration(minutes: 25)),
      ),
      Booking(
        id: 'bk_44',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        serviceNames: const ['قص الشعر'],
        employeeName: 'سارة',
        customerUid: 'cust_user_2',
        customerName: 'هند العبدالله',
        customerPhone: '0559876543',
        state: BookingState.pending,
        kind: 'advance',
        number: 19,
        appointmentTime: DateTime.now().add(const Duration(days: 2, hours: 4)),
        totalPriceSAR: 150,
        createdAt: DateTime.now().subtract(const Duration(minutes: 10)),
      ),
    ]);

    _gifts.addAll([
      GiftBooking(
        id: 'gift_1043',
        salonId: 'taj_al_aroos',
        salonName: 'تاج العروس',
        serviceNames: const ['سبا', 'منكير'],
        senderName: 'الفهدي',
        senderPhone: '0501112233',
        recipientName: 'هند',
        recipientPhone: '0501234567',
        message: 'هدية خاصة بمناسبة التخرج 🌸💖',
        status: 'pending_recipient',
        totalPriceSAR: 330,
        iban: 'SA4480000201608010000001',
        bankName: 'مصرف الراجحي',
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      ),
    ]);
  }

  Booking createBooking({
    required String salonId,
    required String salonName,
    required List<String> serviceNames,
    String? employeeName,
    required String kind,
    DateTime? appointmentTime,
    required int totalPriceSAR,
    required String customerName,
    required String customerPhone,
  }) {
    final nextNumber = (_bookings.isEmpty ? 18 : _bookings.map((b) => b.number).reduce((a, b) => a > b ? a : b)) + 1;
    final booking = Booking(
      id: 'bk_${DateTime.now().millisecondsSinceEpoch}',
      salonId: salonId,
      salonName: salonName,
      serviceNames: serviceNames,
      employeeName: employeeName,
      customerUid: 'cust_user_1',
      customerName: customerName,
      customerPhone: customerPhone,
      state: kind == 'direct' ? BookingState.confirmed : BookingState.pending,
      kind: kind,
      number: nextNumber,
      appointmentTime: appointmentTime,
      totalPriceSAR: totalPriceSAR,
      createdAt: DateTime.now(),
    );

    _bookings.insert(0, booking);
    notifyListeners();
    _firestore.createBooking(booking);
    return booking;
  }

  // V164: Direct Customer Cancellation (إلغاء فوري بدون موافقة المشغل + 15-min Cooldown)
  void cancelBookingDirectly(String bookingId) {
    final index = _bookings.indexWhere((b) => b.id == bookingId);
    if (index != -1) {
      final old = _bookings[index];
      _bookings[index] = Booking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        employeeName: old.employeeName,
        customerUid: old.customerUid,
        customerName: old.customerName,
        customerPhone: old.customerPhone,
        state: BookingState.cancelled,
        kind: old.kind,
        number: old.number,
        appointmentTime: old.appointmentTime,
        totalPriceSAR: old.totalPriceSAR,
        createdAt: old.createdAt,
      );
      _cooldownUntil = DateTime.now().add(const Duration(minutes: 15));
      notifyListeners();
      _firestore.cancelBookingDirectly(bookingId);
    }
  }

  void advanceQueue(String serviceId) {
    final current = _currentServingNumbers[serviceId] ?? 14;
    final newNumber = current + 1;
    _currentServingNumbers[serviceId] = newNumber;

    for (var i = 0; i < _bookings.length; i++) {
      final b = _bookings[i];
      if (b.number == current && b.state == BookingState.confirmed) {
        _bookings[i] = Booking(
          id: b.id,
          salonId: b.salonId,
          salonName: b.salonName,
          serviceNames: b.serviceNames,
          employeeName: b.employeeName,
          customerUid: b.customerUid,
          customerName: b.customerName,
          customerPhone: b.customerPhone,
          state: BookingState.completed,
          kind: b.kind,
          number: b.number,
          appointmentTime: b.appointmentTime,
          totalPriceSAR: b.totalPriceSAR,
          createdAt: b.createdAt,
        );
        _firestore.updateBookingState(b.id, BookingState.completed);
      }
    }

    final myBooking = _bookings.firstWhere(
      (b) => b.kind == 'direct' && b.state == BookingState.confirmed,
      orElse: () => _bookings.first,
    );
    final diff = myBooking.number - newNumber;
    if (diff == 0) {
      _lastChimeNotification = '🔔 نغمة سيح الأصلية: يا قمر، جاء دورك! ننتظرك في ${myBooking.salonName} 🌸💖';
    } else if (diff > 0 && diff <= 5) {
      _lastChimeNotification = '🎵 نغمة سيح: اقترب دورك! متبقي ($diff) عميلات فقط.';
    }

    notifyListeners();
    _firestore.updateServingNumber('taj_al_aroos', serviceId, newNumber);
  }

  void skipBooking(String bookingId) {
    final index = _bookings.indexWhere((b) => b.id == bookingId);
    if (index != -1) {
      final old = _bookings[index];
      _bookings[index] = Booking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        employeeName: old.employeeName,
        customerUid: old.customerUid,
        customerName: old.customerName,
        customerPhone: old.customerPhone,
        state: BookingState.skipped,
        kind: old.kind,
        number: old.number,
        appointmentTime: old.appointmentTime,
        totalPriceSAR: old.totalPriceSAR,
        createdAt: old.createdAt,
      );
      notifyListeners();
      _firestore.updateBookingState(bookingId, BookingState.skipped);
    }
  }

  void confirmAdvanceBooking(String bookingId) {
    final index = _bookings.indexWhere((b) => b.id == bookingId);
    if (index != -1) {
      final old = _bookings[index];
      _bookings[index] = Booking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        employeeName: old.employeeName,
        customerUid: old.customerUid,
        customerName: old.customerName,
        customerPhone: old.customerPhone,
        state: BookingState.confirmed,
        kind: old.kind,
        number: old.number,
        appointmentTime: old.appointmentTime,
        totalPriceSAR: old.totalPriceSAR,
        createdAt: old.createdAt,
      );
      notifyListeners();
      _firestore.updateBookingState(bookingId, BookingState.confirmed);
    }
  }

  GiftBooking createGift({
    required String salonId,
    required String salonName,
    required List<String> serviceNames,
    required String senderName,
    required String senderPhone,
    required String recipientName,
    required String recipientPhone,
    required String message,
    required int totalPriceSAR,
    String? iban,
    String? bankName,
  }) {
    final gift = GiftBooking(
      id: 'gift_${DateTime.now().millisecondsSinceEpoch}',
      salonId: salonId,
      salonName: salonName,
      serviceNames: serviceNames,
      senderName: senderName,
      senderPhone: senderPhone,
      recipientName: recipientName,
      recipientPhone: recipientPhone,
      message: message,
      status: 'pending_recipient',
      totalPriceSAR: totalPriceSAR,
      iban: iban ?? 'SA4480000201608010000001',
      bankName: bankName ?? 'مصرف الراجحي',
      createdAt: DateTime.now(),
    );

    _gifts.insert(0, gift);
    notifyListeners();
    _firestore.createGift(gift);
    return gift;
  }

  void recipientAcceptGift(String giftId) {
    final index = _gifts.indexWhere((g) => g.id == giftId);
    if (index != -1) {
      final old = _gifts[index];
      _gifts[index] = GiftBooking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        senderName: old.senderName,
        senderPhone: old.senderPhone,
        recipientName: old.recipientName,
        recipientPhone: old.recipientPhone,
        message: old.message,
        status: 'waiting_transfer',
        totalPriceSAR: old.totalPriceSAR,
        iban: old.iban,
        bankName: old.bankName,
        createdAt: old.createdAt,
      );
      notifyListeners();
      _firestore.updateGiftStatus(giftId, 'waiting_transfer');
    }
  }

  void recipientDeclineGift(String giftId) {
    final index = _gifts.indexWhere((g) => g.id == giftId);
    if (index != -1) {
      final old = _gifts[index];
      _gifts[index] = GiftBooking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        senderName: old.senderName,
        senderPhone: old.senderPhone,
        recipientName: old.recipientName,
        recipientPhone: old.recipientPhone,
        message: old.message,
        status: 'cancelled',
        totalPriceSAR: old.totalPriceSAR,
        iban: old.iban,
        bankName: old.bankName,
        createdAt: old.createdAt,
      );
      notifyListeners();
      _firestore.updateGiftStatus(giftId, 'cancelled');
    }
  }

  void confirmGiftTransfer(String giftId) {
    final index = _gifts.indexWhere((g) => g.id == giftId);
    if (index != -1) {
      final old = _gifts[index];
      _gifts[index] = GiftBooking(
        id: old.id,
        salonId: old.salonId,
        salonName: old.salonName,
        serviceNames: old.serviceNames,
        senderName: old.senderName,
        senderPhone: old.senderPhone,
        recipientName: old.recipientName,
        recipientPhone: old.recipientPhone,
        message: old.message,
        status: 'completed',
        totalPriceSAR: old.totalPriceSAR,
        iban: old.iban,
        bankName: old.bankName,
        createdAt: DateTime.now(),
      );
      notifyListeners();
      _firestore.updateGiftStatus(giftId, 'completed');
    }
  }

  void activateSubscription(int subId) {
    final idx = _subscriptions.indexWhere((s) => s.id == subId);
    if (idx != -1) {
      _subscriptions[idx].status = 'active';
      _lastChimeNotification = '👑 تم تفعيل اشتراك "${_subscriptions[idx].salonName}" بنجاح!';
      notifyListeners();
    }
  }

  Future<void> addSalon(Salon salon) async {
    _salons.add(salon);
    _sortSalons();
    notifyListeners();
    try {
      await _firestore.saveSalon(salon);
    } catch (e) {
      debugPrint('Firestore addSalon notice: $e');
    }
  }

  @override
  void dispose() {
    _salonsSub?.cancel();
    _bookingsSub?.cancel();
    _giftsSub?.cancel();
    super.dispose();
  }
}
