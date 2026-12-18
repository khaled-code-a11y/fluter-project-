import 'package:flutter/material.dart';

class ServiceItem {
  final String id;
  final String name;
  final String category;
  final int priceSAR;
  final int durationMinutes;
  final String description;

  const ServiceItem({
    required this.id,
    required this.name,
    required this.category,
    required this.priceSAR,
    required this.durationMinutes,
    this.description = '',
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'category': category,
        'priceSAR': priceSAR,
        'durationMinutes': durationMinutes,
        'description': description,
      };

  factory ServiceItem.fromMap(Map<String, dynamic> map) => ServiceItem(
        id: map['id'] ?? '',
        name: map['name'] ?? '',
        category: map['category'] ?? 'عام',
        priceSAR: map['priceSAR'] ?? (map['priceHalalas'] != null ? (map['priceHalalas'] / 100).round() : 0),
        durationMinutes: map['durationMinutes'] ?? 30,
        description: map['description'] ?? '',
      );
}

class Employee {
  final String id;
  final String name;
  final String role;
  final bool isAvailable;
  final int extraFeeSAR;

  const Employee({
    required this.id,
    required this.name,
    required this.role,
    this.isAvailable = true,
    this.extraFeeSAR = 0,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'role': role,
        'isAvailable': isAvailable,
        'extraFeeSAR': extraFeeSAR,
      };

  factory Employee.fromMap(Map<String, dynamic> map) => Employee(
        id: map['id'] ?? '',
        name: map['name'] ?? '',
        role: map['role'] ?? 'أخصائية',
        isAvailable: map['isAvailable'] ?? true,
        extraFeeSAR: map['extraFeeSAR'] ?? 0,
      );
}

class Salon {
  final String id;
  final String name;
  final String city;
  final String neighborhood;
  final String logoUrl;
  final String plan; // free, plus, vip, pro
  final bool isOpen;
  final String iban;
  final String bankName;
  final String accountHolder;
  final List<ServiceItem> services;
  final List<Employee> employees;

  const Salon({
    required this.id,
    required this.name,
    required this.city,
    required this.neighborhood,
    this.logoUrl = '',
    this.plan = 'free',
    this.isOpen = true,
    this.iban = '',
    this.bankName = '',
    this.accountHolder = '',
    this.services = const [],
    this.employees = const [],
  });

  Map<String, dynamic> toFirestore() => {
        'id': id,
        'name': name,
        'city': city,
        'neighborhood': neighborhood,
        'logoUrl': logoUrl,
        'plan': plan,
        'isOpen': isOpen,
        'iban': iban,
        'bankName': bankName,
        'accountHolder': accountHolder,
        'services': services.map((s) => s.toMap()).toList(),
        'employees': employees.map((e) => e.toMap()).toList(),
      };

  factory Salon.fromFirestore(Map<String, dynamic> data, String docId) {
    return Salon(
      id: docId.isNotEmpty ? docId : (data['id'] ?? ''),
      name: data['name'] ?? '',
      city: data['city'] ?? 'الخرج',
      neighborhood: data['neighborhood'] ?? '',
      logoUrl: data['logoUrl'] ?? '',
      plan: data['plan'] ?? 'free',
      isOpen: data['isOpen'] ?? true,
      iban: data['iban'] ?? '',
      bankName: data['bankName'] ?? '',
      accountHolder: data['accountHolder'] ?? '',
      services: (data['services'] as List<dynamic>?)
              ?.map((s) => ServiceItem.fromMap(Map<String, dynamic>.from(s)))
              .toList() ??
          [],
      employees: (data['employees'] as List<dynamic>?)
              ?.map((e) => Employee.fromMap(Map<String, dynamic>.from(e)))
              .toList() ??
          [],
    );
  }
}

enum BookingState {
  pending,
  confirmed,
  skipped,
  completed,
  rejected,
  cancelled,
}

class Booking {
  final String id;
  final String salonId;
  final String salonName;
  final List<String> serviceNames;
  final String? employeeName;
  final String customerUid;
  final String customerName;
  final String customerPhone;
  final BookingState state;
  final String kind; // 'direct' or 'advance'
  final int number; // queue number
  final DateTime? appointmentTime;
  final int totalPriceSAR;
  final DateTime createdAt;

  const Booking({
    required this.id,
    required this.salonId,
    required this.salonName,
    required this.serviceNames,
    this.employeeName,
    required this.customerUid,
    required this.customerName,
    required this.customerPhone,
    required this.state,
    required this.kind,
    required this.number,
    this.appointmentTime,
    required this.totalPriceSAR,
    required this.createdAt,
  });

  String get stateArabic {
    switch (state) {
      case BookingState.pending:
        return 'بانتظار موافقة المشغل';
      case BookingState.confirmed:
        return 'مؤكد';
      case BookingState.skipped:
        return 'متأخرة — تخطي مؤقت';
      case BookingState.completed:
        return 'تمت الخدمة (مكتمل) ✅';
      case BookingState.rejected:
        return 'مرفوض';
      case BookingState.cancelled:
        return 'ملغى فورياً (V164)';
    }
  }

  Color get stateColor {
    switch (state) {
      case BookingState.confirmed:
        return const Color(0xFF10B981);
      case BookingState.pending:
        return const Color(0xFFF59E0B);
      case BookingState.skipped:
        return const Color(0xFF8B5CF6);
      case BookingState.completed:
        return const Color(0xFF059669);
      case BookingState.rejected:
      case BookingState.cancelled:
        return const Color(0xFFEF4444);
    }
  }

  Map<String, dynamic> toFirestore() => {
        'id': id,
        'salonId': salonId,
        'salonName': salonName,
        'serviceNames': serviceNames,
        'employeeName': employeeName,
        'customerUid': customerUid,
        'customerName': customerName,
        'customerPhone': customerPhone,
        'state': state.name,
        'kind': kind,
        'number': number,
        'appointmentTime': appointmentTime?.toIso8601String(),
        'totalPriceSAR': totalPriceSAR,
        'createdAt': createdAt.toIso8601String(),
      };

  factory Booking.fromFirestore(Map<String, dynamic> data, String docId) {
    BookingState parseState(dynamic val) {
      if (val is String) {
        final norm = val.trim().toLowerCase();
        if (norm == 'pending_approval') return BookingState.pending;
        if (norm == 'in_service') return BookingState.confirmed;
        if (norm == 'cancelled_permanently') return BookingState.cancelled;
        for (final s in BookingState.values) {
          if (s.name.toLowerCase() == norm) return s;
        }
      }
      return BookingState.pending;
    }

    DateTime parseDate(dynamic val) {
      if (val == null) return DateTime.now();
      if (val is String) return DateTime.tryParse(val) ?? DateTime.now();
      // Handle Firestore Timestamp if dynamic
      try {
        final dynamic ts = val;
        return ts.toDate();
      } catch (_) {
        return DateTime.now();
      }
    }

    DateTime? parseNullableDate(dynamic val) {
      if (val == null) return null;
      if (val is String) return DateTime.tryParse(val);
      try {
        final dynamic ts = val;
        return ts.toDate();
      } catch (_) {
        return null;
      }
    }

    return Booking(
      id: docId.isNotEmpty ? docId : (data['id'] ?? ''),
      salonId: data['salonId'] ?? '',
      salonName: data['salonName'] ?? '',
      serviceNames: (data['serviceNames'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? [],
      employeeName: data['employeeName'],
      customerUid: data['customerUid'] ?? 'cust_user_1',
      customerName: data['customerName'] ?? 'عميلة سيح',
      customerPhone: data['customerPhone'] ?? '',
      state: parseState(data['state']),
      kind: data['kind'] ?? 'direct',
      number: data['number'] is int ? data['number'] : int.tryParse(data['number']?.toString() ?? '1') ?? 1,
      appointmentTime: parseNullableDate(data['appointmentTime']),
      totalPriceSAR: data['totalPriceSAR'] is int ? data['totalPriceSAR'] : int.tryParse(data['totalPriceSAR']?.toString() ?? '0') ?? 0,
      createdAt: parseDate(data['createdAt']),
    );
  }
}

class GiftBooking {
  final String id;
  final String salonId;
  final String salonName;
  final List<String> serviceNames;
  final String senderName;
  final String senderPhone;
  final String recipientName;
  final String recipientPhone;
  final String message;
  final String status; // 'pending_recipient', 'pending_salon', 'waiting_transfer', 'completed', 'cancelled'
  final int totalPriceSAR;
  final String? iban;
  final String? bankName;
  final DateTime createdAt;

  const GiftBooking({
    required this.id,
    required this.salonId,
    required this.salonName,
    required this.serviceNames,
    required this.senderName,
    required this.senderPhone,
    required this.recipientName,
    required this.recipientPhone,
    required this.message,
    required this.status,
    required this.totalPriceSAR,
    this.iban,
    this.bankName,
    required this.createdAt,
  });

  String get statusArabic {
    switch (status) {
      case 'pending_recipient':
        return 'بانتظار رد المستفيدة 💕';
      case 'pending_salon':
        return 'بانتظار تأكيد المشغل';
      case 'waiting_transfer':
        return 'بانتظار تحويل المهدي البنكي';
      case 'completed':
        return 'تم قبول واكتمال الهدية ✨';
      case 'cancelled':
        return 'ملغاة';
      default:
        return 'قيد المعالجة';
    }
  }

  Map<String, dynamic> toFirestore() => {
        'id': id,
        'salonId': salonId,
        'salonName': salonName,
        'serviceNames': serviceNames,
        'senderName': senderName,
        'senderPhone': senderPhone,
        'recipientName': recipientName,
        'recipientPhone': recipientPhone,
        'message': message,
        'status': status,
        'totalPriceSAR': totalPriceSAR,
        'iban': iban,
        'bankName': bankName,
        'createdAt': createdAt.toIso8601String(),
      };

  factory GiftBooking.fromFirestore(Map<String, dynamic> data, String docId) {
    DateTime parseDate(dynamic val) {
      if (val == null) return DateTime.now();
      if (val is String) return DateTime.tryParse(val) ?? DateTime.now();
      try {
        final dynamic ts = val;
        return ts.toDate();
      } catch (_) {
        return DateTime.now();
      }
    }

    return GiftBooking(
      id: docId.isNotEmpty ? docId : (data['id'] ?? ''),
      salonId: data['salonId'] ?? '',
      salonName: data['salonName'] ?? '',
      serviceNames: (data['serviceNames'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? [],
      senderName: data['senderName'] ?? '',
      senderPhone: data['senderPhone'] ?? '',
      recipientName: data['recipientName'] ?? '',
      recipientPhone: data['recipientPhone'] ?? '',
      message: data['message'] ?? '',
      status: data['status'] ?? 'pending_recipient',
      totalPriceSAR: data['totalPriceSAR'] is int ? data['totalPriceSAR'] : int.tryParse(data['totalPriceSAR']?.toString() ?? '0') ?? 0,
      iban: data['iban'],
      bankName: data['bankName'],
      createdAt: parseDate(data['createdAt']),
    );
  }
}

class PlatformCity {
  final String name;
  final bool isActive;
  final String status;
  final String label;

  const PlatformCity({
    required this.name,
    required this.isActive,
    required this.status,
    required this.label,
  });

  Map<String, dynamic> toMap() => {
        'name': name,
        'isActive': isActive,
        'status': status,
        'label': label,
      };

  factory PlatformCity.fromMap(Map<String, dynamic> map) => PlatformCity(
        name: map['name'] ?? '',
        isActive: map['isActive'] ?? false,
        status: map['status'] ?? 'ready',
        label: map['label'] ?? '',
      );
}
