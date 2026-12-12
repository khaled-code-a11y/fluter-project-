import 'package:flutter/material.dart';

class AppColors {
  // Core Brand & Reference Palette (Sampled from Figma AI Design & Approved Handover Guide)
  static const Color primary = Color(0xFFFF4900); // البرتقالي المتوهج المعتمد
  static const Color primaryOrangeAlt = Color(0xFFFFAC13);
  static const Color primaryDark = Color(0xFFC94B00);
  static const Color background = Color(0xFFFDEAF0); // خلفية وردية بودرية ناعمة
  static const Color backgroundMid = Color(0xFFF8D2DF);
  static const Color backgroundDeep = Color(0xFFEAB7CB);
  static const Color headerPlum = Color(0xFF3A1C35);
  static const Color headerPlumMid = Color(0xFF5E3356);
  static const Color headerPlumLight = Color(0xFF7C4A6B);
  static const Color dockPlum = Color(0xFF33182B);
  static const Color ticketBurgundy = Color(0xFF3E1224);

  // Gold & Peach Accents from Figma AI
  static const Color goldAccent = Color(0xFFF5B041);
  static const Color cardPeach = Color(0xFFFADEC9);
  static const Color peachBorder = Color(0xFFF5B97A);

  static const Color card = Colors.white;
  static const Color textPrimary = Color(0xFF491023); // نص العناوين المعتمد من الدليل
  static const Color textSecondary = Color(0xFF63394D);
  static const Color textMuted = Color(0xFF7D5670);
  static const Color accentPink = Color(0xFFE91E63);
  static const Color accentMagenta = Color(0xFFD81B60);
  static const Color accentPurple = Color(0xFF9A728F);
  static const Color border = Color(0xFFF9D5DF);
  static const Color borderSubtle = Color(0xFFFFF0F4);
  static const Color success = Color(0xFF2E7D32);
  static const Color warning = Color(0xFFE65100);
  static const Color error = Color(0xFFC62828);

  // Time Slots (Screen 11)
  static const Color slotBooked = Color(0xFFE4DCE3);
  static const Color slotAvailable = Color(0xFFF1F4E9);
  static const Color slotSelected = Color(0xFF35A51A);

  // Dashboards Themes (Screen 17 Owner & Screen 16 Reception)
  static const Color receptionBg = Color(0xFFFFF9F5);
  static const Color ownerSidebarWine = Color(0xFF640526);
  static const Color ownerTableHeader = Color(0xFF72082B);
  static const Color ownerSidebarActiveTab = Color(0xFFFFE8F1);
  static const Color ownerBg = Color(0xFFF9EFF4);

  // Plans (Screen 17 Badges)
  static const Color planPlus = Color(0xFFD81B60);
  static const Color planVip = Color(0xFF72082B);
  static const Color planPro = Color(0xFFFF6400);

  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFFFFAC13), Color(0xFFFF4900)],
    begin: Alignment.topRight,
    end: Alignment.bottomLeft,
  );

  static const LinearGradient mobileCanvasGradient = LinearGradient(
    colors: [Color(0xFFFDEAF0), Color(0xFFF8D2DF), Color(0xFFEAB7CB)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );
}

class AppTheme {
  static ThemeData get lightTheme => ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: AppColors.background,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.primary,
          primary: AppColors.primary,
          surface: AppColors.card,
        ),
        fontFamily: 'Cairo',
        appBarTheme: const AppBarTheme(
          backgroundColor: AppColors.headerPlum,
          elevation: 0,
          centerTitle: true,
          titleTextStyle: TextStyle(
            color: Colors.white,
            fontSize: 17,
            fontWeight: FontWeight.w900,
          ),
          iconTheme: IconThemeData(color: Colors.white),
        ),
        cardTheme: CardThemeData(
          color: AppColors.card,
          elevation: 1,
          margin: const EdgeInsets.symmetric(vertical: 6, horizontal: 0),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
            side: const BorderSide(color: Color(0xFFF4B69F), width: 1.2),
          ),
        ),
        filledButtonTheme: FilledButtonThemeData(
          style: FilledButton.styleFrom(
            backgroundColor: AppColors.primary,
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(22),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            textStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
          ),
        ),
      );
}
