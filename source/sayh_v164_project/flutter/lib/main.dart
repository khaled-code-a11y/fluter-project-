import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';
import 'core/app_theme.dart';
import 'screens/welcome_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  } catch (e) {
    debugPrint('Firebase initialization fallback / notice: $e');
  }
  runApp(const SayhApp());
}

class SayhApp extends StatelessWidget {
  const SayhApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'سيح ون | SAYH Ⅰ',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      builder: (context, child) {
        return Directionality(
          textDirection: TextDirection.rtl,
          child: child ?? const SizedBox(),
        );
      },
      home: const WelcomeScreen(),
    );
  }
}
