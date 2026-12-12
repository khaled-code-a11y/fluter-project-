import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/foundation.dart';
import '../models/models.dart';

class FirestoreService {
  static final FirestoreService instance = FirestoreService._internal();
  FirestoreService._internal() {
    _initializeFirestore();
  }

  late final FirebaseFirestore _db;
  bool _isInitialized = false;
  bool get isInitialized => _isInitialized;

  void _initializeFirestore() {
    try {
      _db = FirebaseFirestore.instance;
      // Configure offline persistence
      _db.settings = const Settings(
        persistenceEnabled: true,
        cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
      );
      _isInitialized = true;
    } catch (e) {
      debugPrint('Firestore initialization notice: $e');
      _db = FirebaseFirestore.instance;
      _isInitialized = true;
    }
  }

  // --- Collection References ---
  CollectionReference<Map<String, dynamic>> get _salonsRef => _db.collection('salons');
  CollectionReference<Map<String, dynamic>> get _bookingsRef => _db.collection('bookings');
  CollectionReference<Map<String, dynamic>> get _giftsRef => _db.collection('gifts');
  CollectionReference<Map<String, dynamic>> get _countersRef => _db.collection('system_counters');

  // --- Salons CRUD & Realtime Streams ---
  Stream<List<Salon>> streamSalons() {
    return _salonsRef.snapshots().map((snapshot) {
      return snapshot.docs
          .map((doc) => Salon.fromFirestore(doc.data(), doc.id))
          .toList();
    }).handleError((error) {
      debugPrint('Firestore streamSalons error: $error');
      return <Salon>[];
    });
  }

  Future<void> saveSalon(Salon salon) async {
    try {
      await _salonsRef.doc(salon.id).set(salon.toFirestore(), SetOptions(merge: true));
    } catch (e) {
      debugPrint('Firestore saveSalon error: $e');
    }
  }

  // --- Bookings CRUD & Realtime Streams ---
  Stream<List<Booking>> streamBookings({String? salonId}) {
    Query<Map<String, dynamic>> query = _bookingsRef.orderBy('createdAt', descending: true);
    if (salonId != null && salonId.isNotEmpty) {
      query = query.where('salonId', isEqualTo: salonId);
    }
    return query.snapshots().map((snapshot) {
      return snapshot.docs
          .map((doc) => Booking.fromFirestore(doc.data(), doc.id))
          .toList();
    }).handleError((error) {
      debugPrint('Firestore streamBookings error: $error');
      return <Booking>[];
    });
  }

  Future<void> createBooking(Booking booking) async {
    try {
      await _bookingsRef.doc(booking.id).set(booking.toFirestore());
    } catch (e) {
      debugPrint('Firestore createBooking error: $e');
      rethrow;
    }
  }

  Future<void> updateBookingState(String bookingId, BookingState newState) async {
    try {
      await _bookingsRef.doc(bookingId).update({
        'state': newState.name,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      debugPrint('Firestore updateBookingState error: $e');
    }
  }

  // V164: Direct Customer Cancellation without salon permission
  Future<void> cancelBookingDirectly(String bookingId) async {
    try {
      await _bookingsRef.doc(bookingId).update({
        'state': BookingState.cancelled.name,
        'cancelledAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      debugPrint('Firestore cancelBookingDirectly error: $e');
    }
  }

  // --- Gifts CRUD & Realtime Streams («فاجئ من تحب 🎁») ---
  Stream<List<GiftBooking>> streamGifts({String? salonId}) {
    Query<Map<String, dynamic>> query = _giftsRef.orderBy('createdAt', descending: true);
    if (salonId != null && salonId.isNotEmpty) {
      query = query.where('salonId', isEqualTo: salonId);
    }
    return query.snapshots().map((snapshot) {
      return snapshot.docs
          .map((doc) => GiftBooking.fromFirestore(doc.data(), doc.id))
          .toList();
    }).handleError((error) {
      debugPrint('Firestore streamGifts error: $error');
      return <GiftBooking>[];
    });
  }

  Future<void> createGift(GiftBooking gift) async {
    try {
      await _giftsRef.doc(gift.id).set(gift.toFirestore());
    } catch (e) {
      debugPrint('Firestore createGift error: $e');
      rethrow;
    }
  }

  Future<void> updateGiftStatus(String giftId, String status) async {
    try {
      await _giftsRef.doc(giftId).update({
        'status': status,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      debugPrint('Firestore updateGiftStatus error: $e');
    }
  }

  // --- System Counters / Live Queue Serving Numbers ---
  Stream<int> streamServingNumber(String salonId, String serviceId) {
    final docId = '${salonId}_$serviceId';
    return _countersRef.doc(docId).snapshots().map((doc) {
      if (doc.exists && doc.data() != null) {
        return doc.data()!['servingNumber'] as int? ?? 14;
      }
      return 14;
    }).handleError((error) {
      debugPrint('Firestore streamServingNumber error: $error');
      return 14;
    });
  }

  Future<void> updateServingNumber(String salonId, String serviceId, int newNumber) async {
    try {
      final docId = '${salonId}_$serviceId';
      await _countersRef.doc(docId).set({
        'salonId': salonId,
        'serviceId': serviceId,
        'servingNumber': newNumber,
        'updatedAt': FieldValue.serverTimestamp(),
      }, SetOptions(merge: true));
    } catch (e) {
      debugPrint('Firestore updateServingNumber error: $e');
    }
  }

  // --- Cloud Seeding Helper ---
  // Seeds default certified salons into Firestore if empty
  Future<void> seedDefaultSalonsIfEmpty(List<Salon> defaultSalons) async {
    try {
      final snapshot = await _salonsRef.limit(1).get();
      if (snapshot.docs.isEmpty) {
        for (final salon in defaultSalons) {
          await _salonsRef.doc(salon.id).set(salon.toFirestore());
        }
        debugPrint('Seeded ${defaultSalons.length} default salons to Cloud Firestore.');
      }
    } catch (e) {
      debugPrint('Notice during Firestore seed check: $e');
    }
  }
}
