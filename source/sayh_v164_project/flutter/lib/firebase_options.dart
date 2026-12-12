// File generated for SAYH Ⅰ Platform (sayh-test-e2314 & sayh-18e07)
// ignore_for_file: type=lint
import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

/// Default [FirebaseOptions] for use with your Firebase apps.
///
/// Example:
/// ```dart
/// import 'firebase_options.dart';
/// // ...
/// await Firebase.initializeApp(
///   options: DefaultFirebaseOptions.currentPlatform,
/// );
/// ```
class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) {
      return web;
    }
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      case TargetPlatform.iOS:
        return ios;
      default:
        return web;
    }
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'AIzaSyDqjPRxFEER6bnMOuExPWX2IWVPnJAav6M',
    appId: '1:444274140831:web:sayhwebapp164',
    messagingSenderId: '444274140831',
    projectId: 'sayh-test-e2314',
    authDomain: 'sayh-test-e2314.firebaseapp.com',
    storageBucket: 'sayh-test-e2314.firebasestorage.app',
  );

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyDqjPRxFEER6bnMOuExPWX2IWVPnJAav6M',
    appId: '1:444274140831:android:9eddfa6f8c295a1fe2e4aa',
    messagingSenderId: '444274140831',
    projectId: 'sayh-test-e2314',
    storageBucket: 'sayh-test-e2314.firebasestorage.app',
  );

  static const FirebaseOptions ios = FirebaseOptions(
    apiKey: 'AIzaSyAytTKlDsSWirIM2Un7xM4hg94GegPMyFg',
    appId: '1:444274140831:ios:7953b3ec2730f7e5e2e4aa',
    messagingSenderId: '444274140831',
    projectId: 'sayh-test-e2314',
    storageBucket: 'sayh-test-e2314.firebasestorage.app',
    iosBundleId: 'com.sayh.app',
  );
}
