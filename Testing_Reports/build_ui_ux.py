# -*- coding: utf-8 -*-
"""
Builder script to generate the pixel-perfect, complete index.html for SAYH (سيح)
based on the 15 UI/UX design references in 'refrances ui ux'.
"""

import os

html_content = r'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>سيح Ⅰ | SAYH Ⅰ — المنصة المتكاملة والتصميم المعتمد</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #FF6B00;
      --primary-dark: #E65100;
      --primary-glow: 0 6px 20px rgba(255, 107, 0, 0.45);
      --primary-gradient: linear-gradient(135deg, #FF8A00 0%, #FF5100 100%);
      --bg-mobile: linear-gradient(180deg, #FDECEF 0%, #FADCE3 50%, #F5CCD6 100%);
      --card-glass: rgba(255, 255, 255, 0.88);
      --card-border-glow: 1.5px solid rgba(255, 185, 160, 0.7);
      --card-shadow: 0 10px 25px rgba(230, 100, 130, 0.12);
      --text-heading: #2D0C1E;
      --text-body: #63394D;
      --text-muted: #936B7C;
      --accent-pink: #D94680;
      --accent-magenta: #C2185B;
      --success: #10B981;
      --warning: #F59E0B;
      --danger: #EF4444;
      --reception-bg: linear-gradient(180deg, #FFF9F5 0%, #FFF3EC 100%);
      --owner-sidebar: #5C0628;
      --owner-bg: #F8F9FC;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Cairo', 'Tajawal', 'Segoe UI', Tahoma, sans-serif; }
    body { background-color: #0F172A; color: var(--text-heading); min-height: 100vh; display: flex; flex-direction: column; overflow-x: hidden; }

    /* Top Control Bar */
    .top-bar {
      background: #1E293B;
      color: white;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #334155;
      flex-wrap: wrap;
      gap: 12px;
      z-index: 100;
    }
    .top-bar .title { font-weight: bold; font-size: 15px; display: flex; align-items: center; gap: 10px; }
    .role-pills { display: flex; gap: 8px; flex-wrap: wrap; }
    .role-btn {
      background: #334155;
      color: white;
      border: 1px solid #475569;
      padding: 8px 16px;
      border-radius: 20px;
      cursor: pointer;
      font-size: 13px;
      font-weight: bold;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .role-btn.active { background: var(--primary-gradient); border-color: var(--primary); box-shadow: var(--primary-glow); }

    /* Workspace */
    .workspace {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 20px;
      gap: 20px;
      flex-wrap: wrap;
    }

    /* Multi-screen sync container */
    .sync-view-container {
      display: flex;
      gap: 20px;
      justify-content: center;
      align-items: flex-start;
      width: 100%;
      flex-wrap: wrap;
    }

    /* Mobile Device Frame */
    .phone-wrapper {
      width: 412px;
      height: 840px;
      background: #1E293B;
      border-radius: 46px;
      padding: 12px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
      border: 4px solid #334155;
      display: flex;
      flex-direction: column;
      position: relative;
      flex-shrink: 0;
    }
    .phone-speaker {
      width: 90px;
      height: 5px;
      background: #475569;
      border-radius: 3px;
      position: absolute;
      top: 22px;
      left: calc(50% - 45px);
      z-index: 50;
    }
    .screen {
      flex: 1;
      background: var(--bg-mobile);
      border-radius: 36px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      position: relative;
      scrollbar-width: thin;
      scrollbar-color: #E2B6C1 transparent;
    }
    .screen::-webkit-scrollbar { width: 5px; }
    .screen::-webkit-scrollbar-thumb { background: #E2B6C1; border-radius: 4px; }

    /* Mobile Header */
    .mobile-header {
      padding: 14px 18px 8px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(253, 236, 239, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid rgba(255, 185, 160, 0.3);
    }
    .btn-location-pill {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(255, 107, 0, 0.4);
      color: #2D0C1E;
      padding: 5px 12px;
      border-radius: 18px;
      font-size: 12px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0,0,0,0.04);
      transition: all 0.2s;
    }
    .btn-location-pill:hover { border-color: var(--primary); }
    .mobile-logo {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }
    .mobile-logo img {
      height: 38px;
      border-radius: 8px;
      object-fit: contain;
    }
    .btn-header-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: white;
      border: 1px solid rgba(255, 185, 160, 0.4);
      color: #2D0C1E;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      box-shadow: 0 2px 6px rgba(0,0,0,0.04);
    }
    .badge-dot {
      width: 9px;
      height: 9px;
      background: #EF4444;
      border-radius: 50%;
      border: 1.5px solid white;
      position: absolute;
      top: 5px;
      right: 5px;
    }

    /* Mobile Cards */
    .glow-card {
      background: var(--card-glass);
      border: var(--card-border-glow);
      border-radius: 22px;
      padding: 16px;
      margin: 10px 14px;
      box-shadow: var(--card-shadow);
      position: relative;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .glow-card:hover {
      box-shadow: 0 12px 30px rgba(255, 107, 0, 0.18);
    }

    /* Glowing Buttons */
    .btn-glow {
      background: var(--primary-gradient);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 22px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: var(--primary-glow);
      transition: all 0.2s ease;
      text-decoration: none;
    }
    .btn-glow:hover { transform: translateY(-1px); box-shadow: 0 8px 25px rgba(255, 107, 0, 0.55); }
    .btn-glow:active { transform: translateY(1px); }

    .btn-glow-outline {
      background: rgba(255, 255, 255, 0.9);
      color: var(--primary);
      border: 1.5px solid var(--primary);
      padding: 9px 18px;
      border-radius: 22px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.2s;
    }
    .btn-glow-outline:hover { background: #FFF7ED; }

    /* Bottom Navigation Bar (5 Tabs) */
    .bottom-nav {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-top: 1px solid rgba(255, 185, 160, 0.5);
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 8px 6px;
      position: sticky;
      bottom: 0;
      z-index: 30;
      border-bottom-left-radius: 34px;
      border-bottom-right-radius: 34px;
    }
    .nav-tab {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--text-muted);
      cursor: pointer;
      gap: 3px;
      flex: 1;
      padding: 4px 0;
      transition: all 0.2s;
    }
    .nav-tab i { font-size: 17px; }
    .nav-tab.active {
      color: white;
      background: var(--primary-gradient);
      border-radius: 16px;
      padding: 6px 10px;
      box-shadow: 0 4px 12px rgba(255, 107, 0, 0.35);
    }
    .nav-tab.active span { color: white; }

    /* Circular Turn Badge (Active Queue) */
    .ticket-circle {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      border: 5px solid #FF8A00;
      box-shadow: 0 0 25px rgba(255, 107, 0, 0.35);
      margin: 10px auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, #FFFFFF 60%, #FFF3EC 100%);
      position: relative;
    }
    .ticket-number {
      font-size: 44px;
      font-weight: 900;
      color: var(--primary);
      line-height: 1;
    }

    /* Stepper Timeline */
    .stepper-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
      margin: 16px 8px;
    }
    .stepper-line {
      position: absolute;
      top: 14px;
      left: 20px;
      right: 20px;
      height: 3px;
      background: #F1D2DB;
      z-index: 1;
    }
    .stepper-line-active {
      position: absolute;
      top: 14px;
      left: 50%;
      right: 20px;
      height: 3px;
      background: var(--primary);
      z-index: 2;
    }
    .step-node {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      position: relative;
      z-index: 3;
    }
    .step-circle {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: white;
      border: 2px solid #CBD5E1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: bold;
      color: #64748B;
    }
    .step-node.done .step-circle {
      background: var(--primary);
      border-color: var(--primary);
      color: white;
    }
    .step-node.active .step-circle {
      background: white;
      border: 3px solid var(--primary);
      color: var(--primary);
      box-shadow: 0 0 10px rgba(255, 107, 0, 0.4);
    }
    .step-title {
      font-size: 10px;
      font-weight: 700;
      color: var(--text-body);
    }

    /* Tablet Dashboard Frame */
    .tablet-wrapper {
      width: 900px;
      height: 840px;
      background: #1E293B;
      border-radius: 36px;
      padding: 12px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
      border: 4px solid #334155;
      display: none;
      flex-direction: column;
      position: relative;
      flex-shrink: 0;
    }
    .tablet-wrapper.active { display: flex; }
    .tablet-screen {
      flex: 1;
      background: var(--reception-bg);
      border-radius: 28px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    /* Owner Dashboard Frame */
    .owner-wrapper {
      width: 1040px;
      height: 840px;
      background: #1E293B;
      border-radius: 36px;
      padding: 12px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
      border: 4px solid #334155;
      display: none;
      flex-direction: column;
      position: relative;
      flex-shrink: 0;
    }
    .owner-wrapper.active { display: flex; }
    .owner-screen {
      flex: 1;
      background: var(--owner-bg);
      border-radius: 28px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    /* Global Modal Overlay */
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 1000;
      opacity: 0;
      pointer-events: none;
      transition: all 0.25s ease;
    }
    .modal-backdrop.show {
      opacity: 1;
      pointer-events: auto;
    }
    .modal-box {
      background: white;
      border-radius: 24px;
      width: 100%;
      max-width: 480px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 25px 50px rgba(0,0,0,0.3);
      padding: 24px;
      text-align: right;
      transform: scale(0.92);
      transition: transform 0.25s ease;
      border: 1px solid rgba(255, 185, 160, 0.5);
    }
    .modal-backdrop.show .modal-box { transform: scale(1); }

    /* In-App Toast */
    .toast-box {
      position: absolute;
      top: 75px;
      left: 16px;
      right: 16px;
      background: #1E293B;
      color: white;
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 700;
      box-shadow: 0 10px 25px rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 100;
      transform: translateY(-20px);
      opacity: 0;
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .toast-box.show {
      transform: translateY(0);
      opacity: 1;
      pointer-events: auto;
    }
    .toast-box.success { background: #065F46; border-right: 5px solid #10B981; }
    .toast-box.warning { background: #92400E; border-right: 5px solid #F59E0B; }
    .toast-box.danger { background: #991B1B; border-right: 5px solid #EF4444; }
    .toast-box.info { background: #1E293B; border-right: 5px solid var(--primary); }

    /* Forms */
    .form-group { margin-bottom: 14px; text-align: right; }
    .form-group label { display: block; font-size: 12.5px; font-weight: 700; color: #334155; margin-bottom: 5px; }
    .form-control {
      width: 100%;
      padding: 10px 14px;
      border: 1.5px solid #CBD5E1;
      border-radius: 12px;
      font-size: 13px;
      font-family: inherit;
      box-sizing: border-box;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .form-control:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(255, 107, 0, 0.15); }
    .form-error { color: #EF4444; font-size: 11px; font-weight: 600; margin-top: 4px; display: none; }

    /* Tables */
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 14px; text-align: right; font-size: 13px; border-bottom: 1px solid #F1F5F9; }
    th { background: #F8FAFC; color: #64748B; font-weight: 700; }
  </style>
</head>
<body>

  <!-- Top Controller Navigation -->
  <div class="top-bar">
    <div class="title">
      <img src="assets/extracted/sayh_3d_logo.jpg" style="height: 32px; border-radius: 6px;">
      <span>منصة سيح Ⅰ (SAYH Ⅰ) — التصميم المعتمد طبقاً لـ refrances ui ux</span>
      <span style="font-size: 11px; background: #065F46; color: #A7F3D0; padding: 3px 8px; border-radius: 12px;">
        <i class="fa-solid fa-check-double"></i> 15 شاشة وداش بورد متزامنة
      </span>
    </div>
    <div class="role-pills">
      <button class="role-btn active" id="btn-view-customer" onclick="setViewMode('customer')">
        <i class="fa-solid fa-mobile-screen"></i> 1. شاشة الموبايل (العميل)
      </button>
      <button class="role-btn" id="btn-view-reception" onclick="setViewMode('reception')">
        <i class="fa-solid fa-tablet-screen-button"></i> 2. داش بورد المشغل (الاستقبال)
        <span id="badge-rec-pending" style="display:none; background:#EF4444; color:white; border-radius:50%; padding:1px 6px; font-size:10px;">1</span>
      </button>
      <button class="role-btn" id="btn-view-owner" onclick="setViewMode('owner')">
        <i class="fa-solid fa-crown"></i> 3. لوحة المالك (سيح)
      </button>
      <button class="role-btn" id="btn-view-all" onclick="setViewMode('all')">
        <i class="fa-solid fa-cubes"></i> 📱💻🖥️ عرض الـ 3 شاشات معاً
      </button>
    </div>
  </div>

  <!-- Audio Element for Realistic Chime Sound -->
  <audio id="audioBookingChime" preload="auto">
    <source src="audio/sayh_booking_chime.wav" type="audio/wav">
  </audio>
  <audio id="audioOffersAlert" preload="auto">
    <source src="audio/sayh_offers_elegant_alert_short_v6.wav" type="audio/wav">
  </audio>

  <!-- Main Workspace -->
  <div class="workspace" id="mainWorkspace">

    <!-- Screen 1: Mobile Device Container -->
    <div class="phone-wrapper" id="phoneContainer">
      <div class="phone-speaker"></div>
      <div class="screen" id="mobileScreen">
        
        <!-- Mobile Top Header -->
        <div class="mobile-header" id="mobileHeader">
          <button class="btn-location-pill" onclick="openCityModal()">
            <i class="fa-solid fa-location-dot" style="color: var(--primary);"></i>
            <span id="currentCityLabel">الخرج</span>
            <i class="fa-solid fa-chevron-down" style="font-size: 10px; color: #94A3B8;"></i>
          </button>
          
          <div class="mobile-logo" onclick="navMobile('home')">
            <img src="assets/extracted/sayh_3d_logo.jpg" alt="SAYH Logo">
          </div>

          <button class="btn-header-icon" onclick="showToast('لديك إشعار جديد: اقترب موعد دورك في تاج العروس 🌸', 'info'); playChimeSound();">
            <i class="fa-regular fa-bell"></i>
            <span class="badge-dot"></span>
          </button>
        </div>

        <!-- In-App Floating Toast Notification -->
        <div id="inAppToast" class="toast-box">
          <i id="toastIcon" class="fa-solid fa-circle-check"></i>
          <span id="toastMsg">تمت العملية بنجاح</span>
        </div>

        <!-- Scrollable Mobile Content Container -->
        <div id="mobileContent" style="flex: 1; overflow-y: auto;">
          <!-- Dynamically populated via renderMobile() -->
        </div>

        <!-- Mobile Bottom Navigation Bar (5 Tabs) -->
        <div class="bottom-nav" id="mobileBottomNav">
          <div class="nav-tab active" id="tab-home" onclick="navMobile('home')">
            <i class="fa-solid fa-house"></i>
            <span>الرئيسية</span>
          </div>
          <div class="nav-tab" id="tab-search" onclick="navMobile('salons')">
            <i class="fa-solid fa-magnifying-glass"></i>
            <span>البحث</span>
          </div>
          <div class="nav-tab" id="tab-fav" onclick="showToast('قائمة المفضلة: مشغل تاج العروس ❤️', 'info')">
            <i class="fa-regular fa-heart"></i>
            <span>المفضلة</span>
          </div>
          <div class="nav-tab" id="tab-gifts" onclick="navMobile('gifts')">
            <i class="fa-solid fa-gift"></i>
            <span>هدايا سيح</span>
          </div>
          <div class="nav-tab" id="tab-more" onclick="navMobile('bookings')">
            <i class="fa-regular fa-calendar-check"></i>
            <span>حجوزاتي</span>
          </div>
        </div>

      </div>
    </div>

    <!-- Screen 2: Salon Reception Dashboard (Tablet View) -->
    <div class="tablet-wrapper" id="tabletContainer">
      <div class="tablet-screen" id="tabletScreen">
        <!-- Dynamically populated via renderReceptionDashboard() -->
      </div>
    </div>

    <!-- Screen 3: Application Owner Dashboard (Desktop View) -->
    <div class="owner-wrapper" id="ownerContainer">
      <div class="owner-screen" id="ownerScreen">
        <!-- Dynamically populated via renderOwnerDashboard() -->
      </div>
    </div>

  </div>

  <!-- MODALS CONTAINER -->

  <!-- Modal 1: Edit Booking Modal -->
  <div id="modalEditBooking" class="modal-backdrop">
    <div class="modal-box">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 12px; margin-bottom: 16px;">
        <h3 style="font-size: 16px; display: flex; align-items: center; gap: 8px; color: var(--text-heading);">
          <i class="fa-solid fa-pen-to-square" style="color: var(--primary);"></i> تعديل الحجز
        </h3>
        <button onclick="closeModal('modalEditBooking')" style="background: none; border: none; font-size: 18px; color: #94A3B8; cursor: pointer;">&times;</button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px;">
        <button class="btn-glow-outline" style="justify-content: space-between; padding: 12px 16px;" onclick="showToast('تم فتح قائمة الخدمات للإضافة ➕', 'info')">
          <span>إضافة خدمة</span>
          <i class="fa-solid fa-circle-plus" style="font-size: 16px;"></i>
        </button>
        <button class="btn-glow-outline" style="justify-content: space-between; padding: 12px 16px; color: #991B1B; border-color: #FCA5A5;" onclick="showToast('تم تحديد الخدمة للحذف 🗑️', 'warning')">
          <span>حذف خدمة</span>
          <i class="fa-regular fa-trash-can" style="font-size: 16px;"></i>
        </button>
        <button class="btn-glow-outline" style="justify-content: space-between; padding: 12px 16px;" onclick="showToast('تم فتح قائمة الموظفات 👩‍💼', 'info')">
          <span>تغيير الموظفة (سارة)</span>
          <i class="fa-regular fa-user" style="font-size: 16px;"></i>
        </button>
        <button class="btn-glow-outline" style="justify-content: space-between; padding: 12px 16px;" onclick="showToast('تم فتح التقويم لتغيير الموعد 📅', 'info')">
          <span>تغيير الموعد</span>
          <i class="fa-regular fa-calendar-days" style="font-size: 16px;"></i>
        </button>
      </div>

      <button class="btn-glow" style="width: 100%;" onclick="submitEditBookingRequest()">
        <span>إرسال التعديل للمشغل</span>
        <i class="fa-solid fa-paper-plane"></i>
      </button>
    </div>
  </div>

  <!-- Modal 2: Edit Request Sent -->
  <div id="modalEditSent" class="modal-backdrop">
    <div class="modal-box" style="text-align: center;">
      <div style="font-size: 40px; color: var(--primary); margin-bottom: 10px;">
        <i class="fa-solid fa-paper-plane"></i>
      </div>
      <h3 style="font-size: 16px; margin-bottom: 8px;">طلب تعديل مرسل</h3>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
        تم إرسال طلب التعديل إلى المشغل بانتظار الموافقة...
      </p>
      <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 12px; padding: 10px; margin-bottom: 16px; font-size: 12px; font-weight: bold; color: #92400E;">
        <i class="fa-regular fa-clock"></i> حالة الطلب: بانتظار الموافقة
      </div>
      <button class="btn-glow" style="width: 100%;" onclick="closeModal('modalEditSent')">إغلاق</button>
    </div>
  </div>

  <!-- Modal 3: Edit Approved Modal -->
  <div id="modalEditApproved" class="modal-backdrop">
    <div class="modal-box" style="text-align: center;">
      <div style="font-size: 44px; color: var(--success); margin-bottom: 10px;">
        <i class="fa-solid fa-circle-check"></i>
      </div>
      <h3 style="font-size: 16px; color: #065F46; margin-bottom: 4px;">تمت الموافقة على التعديل</h3>
      <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">تم تحديث حجزك بنجاح</p>

      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 14px; text-align: right; margin-bottom: 20px; font-size: 12.5px; line-height: 2;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #64748B;">الخدمة:</span>
          <strong>قص الشعر + منكير ✂️💅</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #64748B;">الموعد:</span>
          <strong>الأحد 22 نوفمبر — 4:00 م 📅</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #64748B;">الموظفة:</span>
          <strong>سارة 🌸</strong>
        </div>
      </div>

      <button class="btn-glow" style="width: 100%;" onclick="closeModal('modalEditApproved'); navMobile('bookings');">موافق</button>
    </div>
  </div>

  <!-- Modal 4: Cancel Booking Confirmation -->
  <div id="modalCancelBooking" class="modal-backdrop">
    <div class="modal-box" style="text-align: center;">
      <div style="font-size: 40px; color: var(--danger); margin-bottom: 8px;">
        <i class="fa-regular fa-trash-can"></i>
      </div>
      <h3 style="font-size: 16px; margin-bottom: 8px;">إلغاء الحجز</h3>
      <p style="font-size: 13px; color: var(--text-heading); font-weight: bold; margin-bottom: 4px;">
        هل تريد إرسال طلب إلغاء هذا الحجز؟
      </p>
      <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">
        سيتم إرساله للمشغل للموافقة عليه، وتفعيل فترة التجميد المؤقتة (15 دقيقة).
      </p>

      <div style="display: flex; gap: 10px;">
        <button class="btn-glow" style="flex: 1; background: var(--danger); box-shadow: 0 4px 15px rgba(239,68,68,0.4);" onclick="executeBookingCancel()">
          <i class="fa-solid fa-paper-plane"></i> إرسال الطلب
        </button>
        <button class="btn-glow-outline" style="flex: 1;" onclick="closeModal('modalCancelBooking')">تراجع</button>
      </div>
    </div>
  </div>

  <!-- Modal 5: Dynamic City Selector -->
  <div id="modalCityPicker" class="modal-backdrop">
    <div class="modal-box">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 12px; margin-bottom: 16px;">
        <h3 style="font-size: 16px; display: flex; align-items: center; gap: 8px;">
          <i class="fa-solid fa-location-dot" style="color: var(--primary);"></i> اختر مدينتك
        </h3>
        <button onclick="closeModal('modalCityPicker')" style="background: none; border: none; font-size: 18px; color: #94A3B8; cursor: pointer;">&times;</button>
      </div>

      <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">
        المدن المتاحة والمفعلة للتشغيل حالياً:
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px;" id="cityOptionsContainer">
      </div>
    </div>
  </div>

  <!-- Modal 6: WhatsApp Partner Simulation Modal -->
  <div id="modalWhatsappSim" class="modal-backdrop">
    <div class="modal-box" style="text-align: center; border-top: 5px solid #25D366;">
      <div style="font-size: 42px; color: #25D366; margin-bottom: 8px;">
        <i class="fa-brands fa-whatsapp"></i>
      </div>
      <h3 style="font-size: 16px; margin-bottom: 6px;">توجيه إلى واتساب منصة سيح ون</h3>
      <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">
        تم تجهيز رسالة الانضمام كصالون شريك. سيتم إرسالها مباشرة لفريق إدارة سيح:
      </p>
      
      <div id="whatsappSimMsg" style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 12px; font-size: 12px; text-align: right; color: #166534; line-height: 1.6; margin-bottom: 18px;">
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn-glow" style="flex: 1; background: #25D366; box-shadow: 0 4px 15px rgba(37,211,102,0.4);" onclick="closeModal('modalWhatsappSim'); showToast('تم إرسال طلب الشراكة بنجاح! سيتم التواصل معكم فوراً 🌸', 'success');">
          <i class="fa-solid fa-check"></i> تم الإرسال للواتساب
        </button>
        <button class="btn-glow-outline" style="flex: 1;" onclick="closeModal('modalWhatsappSim')">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- Modal 7: Operator Registration Custom Dialog (Owner Dashboard) -->
  <div id="modalOperatorRegister" class="modal-backdrop">
    <div class="modal-box">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 12px; margin-bottom: 16px;">
        <h3 style="font-size: 16px; display: flex; align-items: center; gap: 8px; color: #5C0628;">
          <i class="fa-solid fa-store" style="color: var(--primary);"></i> تسجيل مشغل جديد (صالون / منشأة)
        </h3>
        <button onclick="closeModal('modalOperatorRegister')" style="background: none; border: none; font-size: 18px; color: #94A3B8; cursor: pointer;">&times;</button>
      </div>

      <form id="operatorRegisterForm" onsubmit="handleOperatorSubmit(event)">
        <div class="form-group">
          <label>اسم المشغل / الصالون *</label>
          <input type="text" id="op_name" class="form-control" placeholder="مثال: مشغل لؤلؤة الشرق النسائي">
          <div id="err_op_name" class="form-error">يرجى كتابة اسم المشغل بشكل صحيح (3 أحرف فأكثر)</div>
        </div>

        <div class="form-group">
          <label>المدينة المتاحة حالياً *</label>
          <select id="op_city" class="form-control">
          </select>
          <div id="err_op_city" class="form-error">يرجى اختيار مدينة مفعّلة</div>
        </div>

        <div class="form-group">
          <label>الحي / الموقع *</label>
          <input type="text" id="op_district" class="form-control" placeholder="مثال: حي الخزامى، شارع الجامعة">
          <div id="err_op_district" class="form-error">يرجى تحديد الحي</div>
        </div>

        <div class="form-group">
          <label>رقم جوال الإدارة / الواتساب *</label>
          <input type="tel" id="op_phone" class="form-control" placeholder="05XXXXXXXX" dir="ltr" style="text-align: right;">
          <div id="err_op_phone" class="form-error">يرجى إدخال رقم جوال سعودي يبدأ بـ 05 ويتكون من 10 أرقام</div>
        </div>

        <div class="form-group">
          <label>الباقة المختارة *</label>
          <select id="op_plan" class="form-control">
            <option value="Plus">باقة بلس (Plus) — 149 ريال/شهرياً</option>
            <option value="VIP" selected>باقة VIP — 249 ريال/شهرياً (الأكثر طلباً)</option>
            <option value="PRO">باقة برو (PRO 👑) — 349 ريال/شهرياً</option>
          </select>
        </div>

        <div style="display: flex; gap: 10px; margin-top: 20px;">
          <button type="submit" id="btn_op_save" class="btn-glow" style="flex: 1;">
            <i class="fa-solid fa-floppy-disk"></i> حفظ واعتماد المشغل
          </button>
          <button type="button" class="btn-glow-outline" style="flex: 1;" onclick="closeModal('modalOperatorRegister')">إلغاء</button>
        </div>
      </form>
    </div>
  </div>

  <!-- SCRIPT CORE ENGINE -->
  <script>
    // --- Application Reactive State Store ---
    const state = {
      viewMode: 'customer',
      mobileScreenName: 'home',
      selectedCity: 'الخرج',
      cities: [
        { name: 'الخرج', status: 'active', label: 'مفعلة ونشطة حالياً 🌸', salonsCount: 4 },
        { name: 'الرياض', status: 'disabled', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 },
        { name: 'جدة', status: 'disabled', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 },
        { name: 'الدمام', status: 'disabled', label: 'مجهزة للتوسع المستقبلي 🚀', salonsCount: 0 }
      ],

      salons: [
        {
          id: 'taj_al_aroos',
          name: 'تاج العروس',
          type: 'صالون نسائي',
          city: 'الخرج',
          district: 'حي الخزامى',
          badge: '👑',
          badgeClass: 'crown',
          image: 'assets/extracted/salon_taj_al_aroos.jpg',
          gallery: 'assets/extracted/salon_gallery_main.jpg',
          rating: 4.9,
          hours: '1:00 م - 10:00 م'
        },
        {
          id: 'qasr_zumurrud',
          name: 'قصر الزمرد',
          type: 'صالون نسائي',
          city: 'الخرج',
          district: 'حي الأندلس',
          badge: '💎',
          badgeClass: 'diamond',
          image: 'assets/extracted/salon_qasr_zumurrud.jpg',
          rating: 4.8,
          hours: '2:00 م - 10:30 م'
        },
        {
          id: 'jamilati',
          name: 'جميلتي',
          type: 'صالون نسائي',
          city: 'الخرج',
          district: 'حي السلام',
          badge: '⭐',
          badgeClass: 'star',
          image: 'assets/extracted/salon_jamilati.jpg',
          rating: 4.7,
          hours: '3:00 م - 9:30 م'
        },
        {
          id: 'mirat_sharq',
          name: 'مرآة الشرق',
          type: 'صالون نسائي',
          city: 'الخرج',
          district: 'حي اليرموك',
          badge: '🎁',
          badgeClass: 'gift',
          image: 'assets/extracted/salon_mirat_sharq.jpg',
          rating: 4.9,
          hours: '1:00 م - 11:00 م'
        }
      ],
      selectedSalonId: 'taj_al_aroos',

      services: [
        { id: 'srv_1', name: 'قص الشعر', price: 150, image: 'assets/extracted/service_haircut.jpg', checked: true, queueTurn: 12, waitingAhead: 3 },
        { id: 'srv_2', name: 'صبغ الشعر', price: 350, image: 'assets/extracted/service_dye.jpg', checked: false, queueTurn: 5, waitingAhead: 2 },
        { id: 'srv_3', name: 'منكير', price: 80, image: 'assets/extracted/service_manicure.jpg', checked: true, queueTurn: 6, waitingAhead: 1 },
        { id: 'srv_4', name: 'بديكير', price: 100, image: 'assets/extracted/service_pedicure.jpg', checked: false, queueTurn: 8, waitingAhead: 2 },
        { id: 'srv_5', name: 'سبا واسترخاء', price: 250, image: 'assets/extracted/service_spa.jpg', checked: false, queueTurn: 4, waitingAhead: 1 }
      ],

      bookingMode: 'live_turn',
      selectedStaff: 'سارة',
      staffAddonPrice: 20,
      selectedAdvanceDate: 'الجمعة 20 نوفمبر',
      selectedTimeSlot: '4:00 عصرًا',
      
      activeBooking: {
        code: '#SAYH4587',
        turnNumber: 18,
        currentServingNumber: 14,
        waitingAhead: 4,
        status: 'confirmed',
        services: ['منكير (80 ريال)', 'قص الشعر (150 ريال)'],
        totalPrice: 230,
        salonName: 'تاج العروس'
      },

      myBookingsList: [
        {
          id: 'bk_live_18',
          kind: 'turn',
          title: 'حجز دور',
          serviceName: 'منكير',
          turnNumber: 18,
          currentServing: 14,
          waitingAhead: 4,
          status: 'confirmed',
          statusLabel: 'مؤكد',
          image: 'assets/extracted/service_manicure.jpg'
        },
        {
          id: 'bk_adv_44',
          kind: 'advance',
          title: 'حجز مسبق',
          serviceName: 'قص الشعر',
          appointment: 'الأحد 22 نوفمبر — 4:00 م',
          status: 'pending',
          statusLabel: 'بانتظار الموافقة',
          image: 'assets/extracted/service_haircut.jpg'
        }
      ],
      pastBookingsList: [
        {
          id: 'bk_past_1',
          serviceName: 'سبا',
          appointment: 'الثلاثاء 18 نوفمبر — 6:30 م',
          status: 'completed',
          statusLabel: 'مكتمل',
          image: 'assets/extracted/service_spa.jpg'
        }
      ],

      giftStep: 0,
      giftData: {
        salon: 'تاج العروس',
        services: ['قص الشعر (150 ريال)'],
        date: 'الأحد 22 نوفمبر',
        time: '4:00 م',
        totalPrice: 150,
        senderName: 'فهد',
        recipientName: 'سارة',
        recipientPhone: '0559876543',
        message: 'هدية لأجمل إنسانة بمناسبة التخرج 🌸💖'
      },

      receptionBookings: [
        { id: 1042, type: 'booking', service: 'قص شعر', time: '10:00 ص', status: 'confirmed', statusLabel: 'مؤكد', isGift: false },
        { id: 1043, type: 'gift', service: 'سبا + منكير', time: '2:00 م', status: 'pending_transfer', statusLabel: 'بانتظار التحقق', isGift: true, servicesCount: 2, sender: 'الفهدي', recipient: 'هند', phone: '0501234567', notes: 'هدية خاصة' },
        { id: 1044, type: 'booking', service: 'صبغة شعر', time: '2:45 م', status: 'pending_approval', statusLabel: 'بانتظار الموافقة', isGift: false },
        { id: 1045, type: 'gift', service: 'عناية بالبشرة', time: '4:00 م', status: 'confirmed', statusLabel: 'مؤكد', isGift: true }
      ],
      selectedReceptionItem: 1043,
      receptionFilter: 'all',

      ownerSubscriptions: [
        { id: 1087, salonName: 'مشغل جميلتي', avatar: 'assets/extracted/salon_jamilati.jpg', plan: 'Plus', planClass: 'plus', amount: 149, date: '13 نوفمبر 2026 - 02:40 م', status: 'pending', statusLabel: 'بانتظار المراجعة' },
        { id: 1086, salonName: 'مرآة الشرق', avatar: 'assets/extracted/salon_mirat_sharq.jpg', plan: 'VIP', planClass: 'vip', amount: 249, date: '13 نوفمبر 2026 - 11:55 ص', status: 'pending', statusLabel: 'بانتظار المراجعة' },
        { id: 1085, salonName: 'قصر الزمرد', avatar: 'assets/extracted/salon_qasr_zumurrud.jpg', plan: 'PRO', planClass: 'pro', amount: 349, date: '12 نوفمبر 2026 - 09:32 م', status: 'active', statusLabel: 'تم التفعيل' },
        { id: 1084, salonName: 'لمسة المخمل', avatar: 'assets/extracted/salon_gallery_main.jpg', plan: 'Plus', planClass: 'plus', amount: 149, date: '12 نوفمبر 2026 - 04:18 م', status: 'pending', statusLabel: 'بانتظار المراجعة' },
        { id: 1083, salonName: 'تاج العروس', avatar: 'assets/extracted/salon_taj_al_aroos.jpg', plan: 'VIP', planClass: 'vip', amount: 249, date: '11 نوفمبر 2026 - 10:27 ص', status: 'active', statusLabel: 'تم التفعيل' }
      ],
      selectedOwnerSub: 1087,

      cancellationQuota: 2,
      cancellationsUsed: 0,
      cooldownUntil: null
    };

    function playChimeSound() {
      const audio = document.getElementById('audioBookingChime');
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(e => console.log('Audio autoplay prevented:', e));
      }
    }

    let toastTimer = null;
    function showToast(msg, type = 'success') {
      const t = document.getElementById('inAppToast');
      const icon = document.getElementById('toastIcon');
      const text = document.getElementById('toastMsg');
      if (!t) return;

      clearTimeout(toastTimer);
      t.className = `toast-box ${type} show`;
      text.innerText = msg;

      if (type === 'success') icon.className = 'fa-solid fa-circle-check';
      else if (type === 'danger') icon.className = 'fa-solid fa-triangle-exclamation';
      else if (type === 'warning') icon.className = 'fa-solid fa-hourglass-half';
      else icon.className = 'fa-solid fa-bell';

      toastTimer = setTimeout(() => {
        t.className = 'toast-box';
      }, 4000);
    }

    function setViewMode(mode) {
      state.viewMode = mode;
      
      const btnCust = document.getElementById('btn-view-customer');
      const btnRec = document.getElementById('btn-view-reception');
      const btnOwn = document.getElementById('btn-view-owner');
      const btnAll = document.getElementById('btn-view-all');

      btnCust.classList.remove('active');
      btnRec.classList.remove('active');
      btnOwn.classList.remove('active');
      btnAll.classList.remove('active');

      const phone = document.getElementById('phoneContainer');
      const tablet = document.getElementById('tabletContainer');
      const owner = document.getElementById('ownerContainer');

      if (mode === 'customer') {
        btnCust.classList.add('active');
        phone.style.display = 'flex';
        tablet.classList.remove('active');
        owner.classList.remove('active');
      } else if (mode === 'reception') {
        btnRec.classList.add('active');
        phone.style.display = 'none';
        tablet.classList.add('active');
        owner.classList.remove('active');
        renderReceptionDashboard();
      } else if (mode === 'owner') {
        btnOwn.classList.add('active');
        phone.style.display = 'none';
        tablet.classList.remove('active');
        owner.classList.add('active');
        renderOwnerDashboard();
      } else if (mode === 'all') {
        btnAll.classList.add('active');
        phone.style.display = 'flex';
        tablet.classList.add('active');
        owner.classList.add('active');
        renderReceptionDashboard();
        renderOwnerDashboard();
      }
    }

    function navMobile(screen) {
      state.mobileScreenName = screen;
      
      const tabs = ['home', 'salons', 'gifts', 'bookings'];
      tabs.forEach(t => {
        const el = document.getElementById(`tab-${t}`);
        if (el) el.classList.remove('active');
      });
      if (screen === 'home') document.getElementById('tab-home')?.classList.add('active');
      if (screen === 'salons') document.getElementById('tab-search')?.classList.add('active');
      if (screen === 'gifts') document.getElementById('tab-gifts')?.classList.add('active');
      if (screen === 'bookings' || screen === 'queue') document.getElementById('tab-more')?.classList.add('active');

      renderMobile();
    }

    function renderMobile() {
      const c = document.getElementById('mobileContent');
      if (!c) return;

      if (state.mobileScreenName === 'splash') {
        c.innerHTML = `
          <div style="position: relative; min-height: 100%; display: flex; flex-direction: column; justify-content: space-between; padding: 24px 20px; text-align: center;">
            <div style="position: absolute; top: 0; left: 0; right: 0; height: 60%; background: url('assets/extracted/splash_sunset_skyline.jpg') center/cover no-repeat; border-top-left-radius: 34px; border-top-right-radius: 34px; opacity: 0.95;">
              <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(253,236,239,0.1) 0%, rgba(253,236,239,0.95) 100%);"></div>
            </div>

            <div style="position: relative; z-index: 5; margin-top: 30px;">
              <img src="assets/extracted/sayh_3d_logo.jpg" style="height: 90px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.15);">
            </div>

            <div style="position: relative; z-index: 5; margin-top: 220px;">
              <h2 style="font-size: 26px; font-weight: 900; color: #2D0C1E; margin-bottom: 6px;">
                مرحبًا بك في <span style="color: var(--primary);">سيح</span>
              </h2>
              <div style="font-size: 13px; color: #64748B; font-weight: 700; margin-bottom: 24px;">
                — منظومة ذكية لخدمات مدينتك —
              </div>

              <div style="display: flex; justify-content: center; gap: 6px; margin-bottom: 28px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #CBD5E1;"></span>
                <span style="width: 20px; height: 8px; border-radius: 4px; background: var(--primary);"></span>
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #CBD5E1;"></span>
              </div>

              <button class="btn-glow" style="width: 100%; font-size: 16px; padding: 14px 20px;" onclick="navMobile('home')">
                <span>ابدأ الآن</span>
                <i class="fa-solid fa-arrow-left"></i>
              </button>
            </div>
          </div>
        `;
        return;
      }

      if (state.mobileScreenName === 'home') {
        c.innerHTML = `
          <div style="text-align: center; padding: 16px 14px 8px 14px;">
            <h3 style="font-size: 17px; font-weight: 900; color: #2D0C1E; line-height: 1.5;">
              وجهتك الذكية<br>
              لخدمات الجمال والترفيه<br>
              <span style="color: var(--primary);">في ${state.selectedCity}</span>
            </h3>
            <div style="width: 120px; height: 3px; background: var(--primary-gradient); border-radius: 2px; margin: 8px auto 0 auto; box-shadow: 0 2px 8px rgba(255,107,0,0.4);"></div>
          </div>

          <div class="glow-card" style="cursor: pointer; overflow: hidden; padding: 0;" onclick="navMobile('salons')">
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 16px;">
              <div style="flex: 1; padding-left: 10px;">
                <h4 style="font-size: 15px; font-weight: 900; color: #2D0C1E;">المشاغل والصالونات</h4>
                <div style="font-size: 13px; font-weight: 700; color: var(--accent-magenta); margin-top: 2px;">
                  النسائية والـ SPA الذكية
                </div>
                <button class="btn-glow" style="margin-top: 12px; padding: 7px 18px; font-size: 12px;">
                  <span>دخول</span>
                  <i class="fa-solid fa-chevron-left" style="font-size: 10px;"></i>
                </button>
              </div>

              <div style="display: flex; align-items: center; gap: 8px;">
                <img src="assets/extracted/home_spa_banner.jpg" style="width: 105px; height: 85px; border-radius: 14px; object-fit: cover; box-shadow: 0 4px 10px rgba(0,0,0,0.08);">
                <img src="assets/extracted/home_woman_vector.jpg" style="width: 48px; height: 75px; object-fit: contain;">
              </div>
            </div>
          </div>

          ${state.activeBooking && state.activeBooking.status === 'confirmed' ? `
            <div class="glow-card" style="background: linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%); border-color: rgba(255,107,0,0.6); cursor: pointer;" onclick="navMobile('queue')">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <span style="font-size: 11px; background: #DCFCE7; color: #15803D; padding: 2px 8px; border-radius: 10px; font-weight: 800;">
                    <i class="fa-solid fa-circle-check"></i> تم تأكيد دورك
                  </span>
                  <div style="font-size: 14px; font-weight: 900; margin-top: 6px;">
                    رقم دورك الحالي: <strong style="color: var(--primary); font-size: 18px;">#${state.activeBooking.turnNumber}</strong>
                  </div>
                  <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                    الدور الحالي #${state.activeBooking.currentServingNumber} • المتبقي أمامك: ${state.activeBooking.waitingAhead} عميلات
                  </div>
                </div>
                <div class="btn-glow" style="padding: 8px 14px; font-size: 12px;">
                  <span>متابعة الدور</span>
                  <i class="fa-solid fa-arrow-left"></i>
                </div>
              </div>
            </div>
          ` : ''}

          <div class="glow-card" style="text-align: center; padding: 22px 16px;">
            <img src="assets/extracted/home_hourglass_3d.jpg" style="width: 65px; height: 65px; object-fit: contain; margin-bottom: 8px;">
            <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.9); border: 1.5px solid rgba(255,185,160,0.7); padding: 8px 22px; border-radius: 20px; font-size: 13px; font-weight: 800; color: #2D0C1E; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
              <span>أقسام قادمة قريباً</span>
              <span style="font-size: 15px;">📣</span>
            </div>
            <p style="font-size: 11px; color: var(--text-muted); margin-top: 8px;">
              مراكز العناية الرجالية والسبا واستكشاف مدن الرياض وجدة لاحقاً.
            </p>
          </div>

          <div class="glow-card" style="background: linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%); border-color: #FBCFE8; margin-bottom: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 26px;">👑</span>
                <div>
                  <div style="font-weight: 900; font-size: 13px; color: #881337;">انضمي كصالون شريك في سيح</div>
                  <div style="font-size: 11px; color: #9D174D; margin-top: 2px;">سجّلي مشغلكِ واحصلي على وصول مباشر للعميلات</div>
                </div>
              </div>
              <button class="btn-glow-outline" style="font-size: 11px; padding: 6px 12px;" onclick="triggerJoinSalonWhatsapp()">
                <i class="fa-brands fa-whatsapp"></i> تقديم طلب
              </button>
            </div>
          </div>
        `;
        return;
      }

      if (state.mobileScreenName === 'salons') {
        c.innerHTML = `
          <div class="glow-card" style="padding: 12px 14px; margin-top: 8px; display: flex; align-items: center; justify-content: space-between;">
            <div>
              <h4 style="font-size: 14px; font-weight: 900; color: #2D0C1E;">المشاغل والصالونات</h4>
              <div style="font-size: 12px; font-weight: 700; color: var(--accent-magenta);">النسائية الذكية</div>
              <div style="font-size: 11px; color: #64748B; margin-top: 2px;">بدون تعقيد... خلي وقتك لك 👀</div>
            </div>
            <img src="assets/extracted/home_spa_banner.jpg" style="width: 85px; height: 60px; border-radius: 12px; object-fit: cover;">
          </div>

          <div style="display: flex; flex-direction: column; gap: 4px;">
            ${state.salons.map(s => `
              <div class="glow-card" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px;">
                <button class="btn-glow" style="padding: 8px 14px; font-size: 12px;" onclick="selectSalontoBook('${s.id}')">
                  <i class="fa-regular fa-calendar-check"></i>
                  <span>حجز</span>
                </button>

                <div style="flex: 1; text-align: right; padding-right: 14px;">
                  <h4 style="font-size: 15px; font-weight: 900; color: #2D0C1E;">${s.name}</h4>
                  <div style="font-size: 11.5px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; justify-content: flex-end; margin-top: 2px;">
                    <span>${s.city}</span>
                    <i class="fa-solid fa-location-dot" style="color: var(--primary); font-size: 11px;"></i>
                  </div>
                </div>

                <div style="position: relative;">
                  <img src="${s.image}" style="width: 80px; height: 70px; border-radius: 14px; object-fit: cover; box-shadow: 0 4px 10px rgba(0,0,0,0.08);">
                  <div style="position: absolute; top: -5px; right: -5px; width: 24px; height: 24px; border-radius: 50%; background: #1E293B; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; border: 1.5px solid white;">
                    ${s.badge}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="text-align: center; margin: 16px 0 24px 0;">
            <button class="btn-glow-outline" style="font-size: 12px; padding: 8px 24px;" onclick="showToast('تم تحميل جميع المشاغل المفعلة في الخرج 🌸', 'info')">
              <span>عرض المزيد</span>
              <i class="fa-solid fa-chevron-down"></i>
            </button>
          </div>
        `;
        return;
      }

      if (state.mobileScreenName === 'detail') {
        const s = state.salons.find(x => x.id === state.selectedSalonId) || state.salons[0];
        const selectedServices = state.services.filter(x => x.checked);
        const totalPrice = selectedServices.reduce((sum, item) => sum + item.price, 0) + (state.selectedStaff ? state.staffAddonPrice : 0);

        c.innerHTML = `
          <div class="glow-card" style="padding: 14px; margin-top: 6px;">
            <div style="display: flex; gap: 12px; align-items: center;">
              <div style="position: relative; width: 140px; height: 100px; border-radius: 16px; overflow: hidden; flex-shrink: 0;">
                <img src="${s.gallery || s.image}" style="width: 100%; height: 100%; object-fit: cover;">
                <div style="position: absolute; top: 6px; left: 6px; width: 26px; height: 26px; border-radius: 50%; background: rgba(0,0,0,0.4); color: white; display: flex; align-items: center; justify-content: center; font-size: 12px;">
                  <i class="fa-regular fa-heart"></i>
                </div>
                <div style="position: absolute; bottom: 6px; left: 0; right: 0; display: flex; justify-content: center; gap: 4px;">
                  <span style="width: 14px; height: 5px; border-radius: 3px; background: var(--primary);"></span>
                  <span style="width: 5px; height: 5px; border-radius: 50%; background: white;"></span>
                  <span style="width: 5px; height: 5px; border-radius: 50%; background: white;"></span>
                </div>
              </div>

              <div style="flex: 1; text-align: right;">
                <div style="display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                  <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E;">${s.name}</h3>
                  <span style="font-size: 16px;">${s.badge}</span>
                </div>
                <div style="font-size: 12px; color: var(--accent-magenta); font-weight: 700;">صالون نسائي</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                  <i class="fa-solid fa-location-dot" style="color: var(--primary);"></i> ${s.city}
                </div>

                <div style="display: flex; gap: 6px; margin-top: 10px; justify-content: flex-end;">
                  <button class="btn-glow-outline" style="padding: 4px 10px; font-size: 11px;" onclick="showToast('جاري الاتصال بـ ${s.name}... 📞', 'info')">
                    <i class="fa-solid fa-phone"></i> اتصال
                  </button>
                  <button class="btn-glow-outline" style="padding: 4px 10px; font-size: 11px;" onclick="showToast('تم فتح الموقع على الخريطة 📍', 'info')">
                    <i class="fa-solid fa-location-dot"></i> الموقع
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-around; margin: 4px 14px; background: rgba(255,255,255,0.7); border-radius: 20px; padding: 4px; border: 1px solid rgba(255,185,160,0.5);">
            <div style="flex: 1; text-align: center; padding: 6px; font-size: 11.5px; font-weight: 800; border-radius: 16px; background: var(--primary-gradient); color: white; box-shadow: 0 2px 8px rgba(255,107,0,0.3);">
              <i class="fa-solid fa-scissors"></i> الخدمات والأسعار
            </div>
            <div style="flex: 1; text-align: center; padding: 6px; font-size: 11.5px; font-weight: 700; color: var(--text-muted); cursor: pointer;" onclick="showToast('معرض الأعمال: صور حصرية لتسريحات ومكياج تاج العروس ✨', 'info')">
              <i class="fa-regular fa-image"></i> معرض الأعمال
            </div>
            <div style="flex: 1; text-align: center; padding: 6px; font-size: 11.5px; font-weight: 700; color: var(--text-muted); cursor: pointer;" onclick="showToast('ساعات العمل: 1:00 م حتى 10:00 م يومياً 🌸', 'info')">
              <i class="fa-solid fa-circle-info"></i> معلومات المشغل
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 4px; margin-top: 8px;">
            ${state.services.map(srv => `
              <div class="glow-card" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; margin: 4px 14px; cursor: pointer;" onclick="toggleServiceCheck('${srv.id}')">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <input type="checkbox" ${srv.checked ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: var(--primary); pointer-events: none;">
                  <span style="font-weight: 900; font-size: 13px; color: #2D0C1E;">${srv.price} ريال</span>
                </div>

                <div style="display: flex; align-items: center; gap: 12px;">
                  <span style="font-weight: 800; font-size: 13.5px; color: #2D0C1E;">${srv.name}</span>
                  <img src="${srv.image}" style="width: 55px; height: 42px; border-radius: 10px; object-fit: cover;">
                </div>
              </div>
            `).join('')}
          </div>

          <div class="glow-card" style="display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; margin-top: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="btn-glow" style="padding: 4px 12px; font-size: 13px;">${totalPrice} ريال</span>
              <span style="font-size: 12px; font-weight: 800;">إجمالي السعر</span>
            </div>
            <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; display: flex; align-items: center; gap: 6px;">
              <span>الخدمات المختارة (${selectedServices.length})</span>
              <i class="fa-solid fa-bag-shopping" style="color: var(--primary);"></i>
            </div>
          </div>

          <div style="text-align: center; margin: 12px 14px 6px 14px;">
            <div style="font-size: 12px; font-weight: 800; color: var(--text-muted); margin-bottom: 8px;">اختر نوع الحجز</div>
            <div style="display: flex; gap: 10px;">
              <button class="${state.bookingMode === 'live_turn' ? 'btn-glow' : 'btn-glow-outline'}" style="flex: 1; padding: 10px;" onclick="setBookingMode('live_turn')">
                <i class="fa-solid fa-users"></i>
                <span>احجزي دورك</span>
                ${state.bookingMode === 'live_turn' ? '<i class="fa-solid fa-circle-check"></i>' : ''}
              </button>
              <button class="${state.bookingMode === 'advance' ? 'btn-glow' : 'btn-glow-outline'}" style="flex: 1; padding: 10px;" onclick="setBookingMode('advance')">
                <i class="fa-regular fa-calendar-days"></i>
                <span>حجز مسبق</span>
                ${state.bookingMode === 'advance' ? '<i class="fa-solid fa-circle-check"></i>' : ''}
              </button>
            </div>
          </div>

          ${state.bookingMode === 'live_turn' ? `
            <div class="glow-card" style="margin-top: 10px;">
              <div style="font-size: 12.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                <span>معلومات الدور الحالي</span>
                <i class="fa-solid fa-users" style="color: var(--primary);"></i>
              </div>

              <div style="display: flex; gap: 10px;">
                <div style="flex: 1; background: white; border: 1px solid #FFE4E6; border-radius: 14px; padding: 8px; text-align: center;">
                  <div style="font-size: 11px; font-weight: 800; color: #2D0C1E;">قص الشعر ✂️</div>
                  <div style="display: flex; justify-content: space-around; margin-top: 6px;">
                    <div>
                      <div style="font-size: 10px; color: var(--text-muted);">الدور الحالي</div>
                      <strong style="color: var(--primary); font-size: 16px;">12</strong>
                    </div>
                    <div>
                      <div style="font-size: 10px; color: var(--text-muted);">أمامك</div>
                      <strong style="color: #10B981; font-size: 16px;">3 👥</strong>
                    </div>
                  </div>
                </div>

                <div style="flex: 1; background: white; border: 1px solid #FFE4E6; border-radius: 14px; padding: 8px; text-align: center;">
                  <div style="font-size: 11px; font-weight: 800; color: #2D0C1E;">منكير 💅</div>
                  <div style="display: flex; justify-content: space-around; margin-top: 6px;">
                    <div>
                      <div style="font-size: 10px; color: var(--text-muted);">الدور الحالي</div>
                      <strong style="color: var(--primary); font-size: 16px;">6</strong>
                    </div>
                    <div>
                      <div style="font-size: 10px; color: var(--text-muted);">أمامك</div>
                      <strong style="color: #10B981; font-size: 16px;">1 👥</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div style="margin-top: 14px; display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.8); border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 14px;">
                <span style="font-size: 12px; font-weight: 800; color: var(--primary);">+ 20 ريال</span>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <select id="staffSelect" class="form-control" style="width: auto; padding: 4px 8px; font-size: 12px; font-weight: 700;" onchange="state.selectedStaff = this.value; renderMobile();">
                    <option value="سارة" ${state.selectedStaff === 'سارة' ? 'selected' : ''}>سارة (أخصائية)</option>
                    <option value="نادية" ${state.selectedStaff === 'نادية' ? 'selected' : ''}>نادية (شعر)</option>
                    <option value="ريم" ${state.selectedStaff === 'ريم' ? 'selected' : ''}>ريم (مكياج)</option>
                  </select>
                  <span style="font-size: 11.5px; font-weight: 700; color: #2D0C1E;">اختر الموظفة (اختياري)</span>
                  <i class="fa-regular fa-user" style="color: var(--primary);"></i>
                </div>
              </div>

              <button class="btn-glow" style="width: 100%; margin-top: 14px; padding: 12px; font-size: 14px;" onclick="submitLiveTurnBooking()">
                <i class="fa-solid fa-paper-plane"></i>
                <span>إرسال طلب الدور</span>
              </button>
              <div style="font-size: 10.5px; color: var(--text-muted); text-align: center; margin-top: 6px;">
                <i class="fa-regular fa-bell"></i> سيتم إشعارك عند اقتراب دورك وعند وصوله
              </div>
            </div>
          ` : ''}

          ${state.bookingMode === 'advance' ? `
            <div class="glow-card" style="margin-top: 10px;">
              <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                <span>اختر التاريخ</span>
                <i class="fa-regular fa-calendar-days" style="color: var(--primary);"></i>
              </div>

              <div style="display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none;">
                ${['الأربعاء 18 نوفمبر', 'الخميس 19 نوفمبر', 'الجمعة 20 نوفمبر', 'السبت 21 نوفمبر', 'الأحد 22 نوفمبر'].map(d => `
                  <button onclick="state.selectedAdvanceDate = '${d}'; renderMobile();" style="padding: 8px 10px; border-radius: 12px; font-size: 11px; font-weight: 800; white-space: nowrap; border: none; cursor: pointer; ${state.selectedAdvanceDate === d ? 'background: var(--primary-gradient); color: white; box-shadow: 0 4px 10px rgba(255,107,0,0.3);' : 'background: white; color: #475569; border: 1px solid #E2E8F0;'}">
                    ${d}
                  </button>
                `).join('')}
              </div>

              <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; margin: 12px 0 6px 0; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
                <span>اختر الوقت المتاح</span>
                <i class="fa-regular fa-clock" style="color: var(--primary);"></i>
              </div>

              <div style="display: flex; gap: 6px; justify-content: center; flex-wrap: wrap;">
                <span style="background: #E2E8F0; color: #94A3B8; padding: 6px 12px; border-radius: 10px; font-size: 11px; font-weight: 700;">
                  <i class="fa-solid fa-lock"></i> 2:00 عصرًا
                </span>
                <span onclick="state.selectedTimeSlot = '3:00 عصرًا'; renderMobile();" style="cursor: pointer; background: #DCFCE7; color: #15803D; padding: 6px 12px; border-radius: 10px; font-size: 11px; font-weight: 700; ${state.selectedTimeSlot === '3:00 عصرًا' ? 'border: 2px solid #10B981;' : ''}">
                  3:00 عصرًا
                </span>
                <span onclick="state.selectedTimeSlot = '4:00 عصرًا'; renderMobile();" style="cursor: pointer; background: #10B981; color: white; padding: 6px 12px; border-radius: 10px; font-size: 11px; font-weight: 800; box-shadow: 0 4px 10px rgba(16,185,129,0.3);">
                  4:00 عصرًا ✔
                </span>
                <span onclick="state.selectedTimeSlot = '12:00 ظهرًا'; renderMobile();" style="cursor: pointer; background: #DCFCE7; color: #15803D; padding: 6px 12px; border-radius: 10px; font-size: 11px; font-weight: 700; ${state.selectedTimeSlot === '12:00 ظهرًا' ? 'border: 2px solid #10B981;' : ''}">
                  12:00 ظهرًا
                </span>
                <span style="background: #E2E8F0; color: #94A3B8; padding: 6px 12px; border-radius: 10px; font-size: 11px; font-weight: 700;">
                  <i class="fa-solid fa-lock"></i> 1:00 ظهرًا
                </span>
              </div>

              <div style="margin-top: 14px; display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.8); border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 14px;">
                <span style="font-size: 12px; font-weight: 800; color: var(--primary);">+ 20 ريال</span>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <select class="form-control" style="width: auto; padding: 4px 8px; font-size: 12px; font-weight: 700;" onchange="state.selectedStaff = this.value; renderMobile();">
                    <option value="سارة" ${state.selectedStaff === 'سارة' ? 'selected' : ''}>سارة (أخصائية)</option>
                    <option value="نادية" ${state.selectedStaff === 'نادية' ? 'selected' : ''}>نادية (شعر)</option>
                  </select>
                  <span style="font-size: 11.5px; font-weight: 700; color: #2D0C1E;">اختر الموظفة (اختياري)</span>
                  <i class="fa-regular fa-user" style="color: var(--primary);"></i>
                </div>
              </div>

              <button class="btn-glow" style="width: 100%; margin-top: 14px; padding: 12px; font-size: 14px;" onclick="submitAdvanceBooking()">
                <i class="fa-solid fa-paper-plane"></i>
                <span>إرسال طلب الحجز</span>
              </button>
              <div style="font-size: 10.5px; color: var(--text-muted); text-align: center; margin-top: 6px;">
                <i class="fa-regular fa-bell"></i> سيتم إشعارك عند موافقة المشغل على الحجز
              </div>
            </div>
          ` : ''}
          <div style="height: 30px;"></div>
        `;
        return;
      }

      if (state.mobileScreenName === 'queue') {
        const b = state.activeBooking;
        c.innerHTML = `
          <div class="glow-card" style="margin-top: 8px; text-align: center;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FCE7F3; padding-bottom: 8px; margin-bottom: 12px;">
              <span style="background: #DCFCE7; color: #15803D; padding: 3px 10px; border-radius: 12px; font-size: 11px; font-weight: 800;">
                <i class="fa-solid fa-circle-check"></i> تم تأكيد دورك
              </span>
              <div style="font-size: 15px; font-weight: 900; color: #2D0C1E;">
                <span>حجزي الحالي</span>
                <i class="fa-solid fa-circle-check" style="color: var(--primary);"></i>
              </div>
            </div>

            <div class="ticket-circle">
              <span style="font-size: 13px; font-weight: 800; color: #64748B;">رقم دورك</span>
              <span class="ticket-number">${b.turnNumber}</span>
              <span style="font-size: 18px; margin-top: 2px;">🎟️</span>
            </div>

            <div style="font-size: 12px; color: #64748B; margin-top: 4px;">
              رقم الحجز: <strong style="color: #2D0C1E;">${b.code}</strong>
              <button onclick="navigator.clipboard?.writeText('${b.code}'); showToast('تم نسخ رقم الحجز 📋', 'info');" style="background: none; border: none; color: var(--primary); cursor: pointer; padding: 2px 6px;">
                <i class="fa-regular fa-copy"></i>
              </button>
            </div>

            <div style="display: flex; justify-content: space-around; background: rgba(255,255,255,0.9); border: 1px solid #FFE4E6; border-radius: 16px; padding: 12px; margin-top: 14px;">
              <div>
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700;">المتبقي أمامك</div>
                <div style="font-size: 22px; font-weight: 900; color: #10B981; margin-top: 2px;">
                  ${b.waitingAhead} <i class="fa-solid fa-users" style="font-size: 16px;"></i>
                </div>
              </div>
              <div style="width: 1px; background: #FCE7F3;"></div>
              <div>
                <div style="font-size: 11px; color: var(--text-muted); font-weight: 700;">الدور الحالي</div>
                <div style="font-size: 22px; font-weight: 900; color: var(--primary); margin-top: 2px;">
                  ${b.currentServingNumber} <i class="fa-solid fa-users" style="font-size: 16px;"></i>
                </div>
              </div>
            </div>

            <div style="font-size: 11px; color: #94A3B8; margin-top: 8px;">
              <i class="fa-solid fa-rotate"></i> يتم تحديث الدور تلقائيًا
            </div>

            <div class="stepper-row" style="margin-top: 20px;">
              <div class="stepper-line"></div>
              <div class="stepper-line-active"></div>

              <div class="step-node done">
                <div class="step-circle"><i class="fa-solid fa-check"></i></div>
                <span class="step-title">تم الإرسال</span>
              </div>
              <div class="step-node done">
                <div class="step-circle"><i class="fa-solid fa-check"></i></div>
                <span class="step-title">تمت الموافقة</span>
              </div>
              <div class="step-node active">
                <div class="step-circle">3</div>
                <span class="step-title" style="color: var(--primary);">في الإنتظار</span>
              </div>
              <div class="step-node">
                <div class="step-circle">4</div>
                <span class="step-title">جاء دورك</span>
              </div>
            </div>
          </div>

          <div class="glow-card" style="padding: 12px 16px;">
            <div style="font-size: 12.5px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px; display: flex; align-items: center; justify-content: flex-end; gap: 6px;">
              <span>خدماتك في الدور</span>
              <i class="fa-solid fa-scissors" style="color: var(--primary);"></i>
            </div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 12px; border: 1px solid #FFE4E6;">
                <span style="font-weight: 800; color: var(--primary); font-size: 12.5px;">80 ريال</span>
                <span style="font-weight: 800; font-size: 13px;">منكير 💅</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 12px; border: 1px solid #FFE4E6;">
                <span style="font-weight: 800; color: var(--primary); font-size: 12.5px;">150 ريال</span>
                <span style="font-weight: 800; font-size: 13px;">قص الشعر ✂️</span>
              </div>
            </div>
          </div>

          <div class="glow-card" style="background: linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%); border-color: #FBCFE8; padding: 12px 14px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 50%; background: #FFE4E6; color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;">
                <i class="fa-solid fa-bell"></i>
              </div>
              <div style="font-size: 11px; line-height: 1.6; color: #881337; font-weight: 700;">
                سنخبرك عند اقتراب دورك (باقي 5 وأقل) ثم نرسل لكِ:<br>
                <strong>"يا قمر، جاء دورك! ننتظرك 🌸💖"</strong>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; margin: 10px 14px 24px 14px;">
            <button class="btn-glow-outline" style="flex: 1; padding: 8px; font-size: 11px;" onclick="showToast('تفاصيل الحجز: صالون تاج العروس، الموظفة: سارة 🌸', 'info')">
              <i class="fa-solid fa-list-check"></i> تفاصيل الحجز
            </button>
            <button class="btn-glow-outline" style="flex: 1; padding: 8px; font-size: 11px;" onclick="openModal('modalEditBooking')">
              <i class="fa-solid fa-pen"></i> تعديل الطلب
            </button>
            <button class="btn-glow-outline" style="flex: 1; padding: 8px; font-size: 11px; color: var(--danger); border-color: #FCA5A5;" onclick="openModal('modalCancelBooking')">
              <i class="fa-solid fa-xmark"></i> إلغاء الطلب
            </button>
          </div>
        `;
        return;
      }

      if (state.mobileScreenName === 'bookings') {
        c.innerHTML = `
          <div style="display: flex; justify-content: space-around; margin: 10px 14px; background: rgba(255,255,255,0.7); border-radius: 20px; padding: 4px; border: 1px solid rgba(255,185,160,0.5);">
            <div style="flex: 1; text-align: center; padding: 6px; font-size: 12px; font-weight: 700; color: var(--text-muted); cursor: pointer;" onclick="navMobile('salons')">
              <i class="fa-solid fa-scissors"></i> الخدمات
            </div>
            <div style="flex: 1; text-align: center; padding: 6px; font-size: 12px; font-weight: 800; border-radius: 16px; background: var(--primary-gradient); color: white; box-shadow: 0 2px 8px rgba(255,107,0,0.3);">
              <i class="fa-regular fa-calendar-check"></i> حجوزاتي
            </div>
          </div>

          <div style="padding: 0 14px; margin-top: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <span style="background: var(--primary); color: white; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900;">2</span>
              <h3 style="font-size: 15px; font-weight: 900; color: #2D0C1E;">حجوزاتي الحالية</h3>
            </div>

            <div class="glow-card" style="margin: 6px 0 12px 0; padding: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FFE4E6; padding-bottom: 8px; margin-bottom: 10px;">
                <span style="background: #DCFCE7; color: #15803D; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 800;">
                  <i class="fa-solid fa-circle-check"></i> مؤكد
                </span>
                <span style="font-weight: 800; font-size: 13px; color: #2D0C1E;">
                  حجز دور <i class="fa-solid fa-users" style="color: var(--primary);"></i>
                </span>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between;">
                <div style="width: 75px; height: 75px; border-radius: 50%; border: 3px solid var(--primary); display: flex; flex-direction: column; align-items: center; justify-content: center; background: white;">
                  <span style="font-size: 9px; color: #64748B;">رقم دورك</span>
                  <strong style="color: var(--primary); font-size: 22px; font-weight: 900; line-height: 1;">18</strong>
                  <span style="font-size: 10px;">🎟️</span>
                </div>

                <div style="flex: 1; text-align: right; padding-right: 12px;">
                  <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
                    <strong style="font-size: 13.5px;">منكير</strong>
                    <img src="assets/extracted/service_manicure.jpg" style="width: 40px; height: 32px; border-radius: 8px; object-fit: cover;">
                  </div>
                  <div style="display: flex; justify-content: space-around; margin-top: 8px; background: #FFF1F2; border-radius: 10px; padding: 4px;">
                    <div><span style="font-size: 9px; color: #64748B;">أمامك: </span><strong style="color:#10B981;">4 👥</strong></div>
                    <div><span style="font-size: 9px; color: #64748B;">الدور: </span><strong style="color:var(--primary);">14</strong></div>
                  </div>
                </div>
              </div>

              <div style="display: flex; gap: 8px; margin-top: 12px; border-top: 1px dashed #FFE4E6; padding-top: 8px;">
                <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 6px;" onclick="openModal('modalEditBooking')">
                  <i class="fa-solid fa-pen"></i> تعديل الحجز
                </button>
                <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 6px; color: var(--danger); border-color: #FCA5A5;" onclick="openModal('modalCancelBooking')">
                  <i class="fa-solid fa-xmark"></i> إلغاء الحجز
                </button>
              </div>
            </div>

            <div class="glow-card" style="margin: 6px 0 12px 0; padding: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #FFE4E6; padding-bottom: 8px; margin-bottom: 10px;">
                <span style="background: #FEF3C7; color: #B45309; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 800;">
                  <i class="fa-regular fa-clock"></i> بانتظار الموافقة
                </span>
                <span style="font-weight: 800; font-size: 13px; color: #2D0C1E;">
                  حجز مسبق <i class="fa-regular fa-calendar-days" style="color: var(--primary);"></i>
                </span>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between;">
                <div style="flex: 1; text-align: right;">
                  <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
                    <strong style="font-size: 13.5px;">قص الشعر</strong>
                    <img src="assets/extracted/service_haircut.jpg" style="width: 40px; height: 32px; border-radius: 8px; object-fit: cover;">
                  </div>
                  <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">
                    <i class="fa-regular fa-calendar"></i> الأحد 22 نوفمبر — 4:00 م
                  </div>
                </div>
              </div>

              <div style="display: flex; gap: 8px; margin-top: 12px; border-top: 1px dashed #FFE4E6; padding-top: 8px;">
                <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 6px;" onclick="openModal('modalEditBooking')">
                  <i class="fa-solid fa-pen"></i> تعديل الطلب
                </button>
                <button class="btn-glow-outline" style="flex: 1; font-size: 11px; padding: 6px; color: var(--danger); border-color: #FCA5A5;" onclick="openModal('modalCancelBooking')">
                  <i class="fa-solid fa-xmark"></i> إلغاء الطلب
                </button>
              </div>
            </div>
          </div>

          <div style="padding: 0 14px; margin-top: 14px; margin-bottom: 24px;">
            <div style="display: flex; align-items: center; justify-content: flex-end; gap: 6px; margin-bottom: 8px;">
              <h3 style="font-size: 14px; font-weight: 900; color: #2D0C1E;">حجوزاتي السابقة</h3>
              <i class="fa-solid fa-clock-rotate-left" style="color: var(--primary);"></i>
            </div>

            <div class="glow-card" style="margin: 0; padding: 12px 14px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="background: #DCFCE7; color: #15803D; padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 800;">
                  <i class="fa-solid fa-circle-check"></i> مكتمل
                </span>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div>
                    <strong style="font-size: 13px;">سبا واسترخاء</strong>
                    <div style="font-size: 11px; color: var(--text-muted);">الثلاثاء 18 نوفمبر — 6:30 م</div>
                  </div>
                  <img src="assets/extracted/service_spa.jpg" style="width: 45px; height: 35px; border-radius: 8px; object-fit: cover;">
                </div>
              </div>
            </div>
          </div>
        `;
        return;
      }

      if (state.mobileScreenName === 'gifts') {
        if (state.giftStep === 0) {
          c.innerHTML = `
            <div style="text-align: center; padding: 16px 14px 24px 14px;">
              <img src="assets/extracted/gift_box_landing.jpg" style="width: 220px; height: 160px; object-fit: contain; margin: 10px auto; filter: drop-shadow(0 10px 20px rgba(255,107,0,0.25));">
              
              <h2 style="font-size: 26px; font-weight: 900; color: #2D0C1E; margin-top: 10px;">
                فاجئ من تحب 🎁
              </h2>
              <p style="font-size: 14px; color: var(--accent-magenta); font-weight: 700; margin-top: 6px;">
                أهدي خدمة مميزة لشخص تهتم به
              </p>
              <div style="width: 60px; height: 2px; background: var(--primary); margin: 14px auto;"></div>

              <div class="glow-card" style="text-align: right; padding: 16px; margin: 14px 0 20px 0;">
                <div style="display: flex; gap: 10px; align-items: flex-start;">
                  <span style="font-size: 22px;">🌸</span>
                  <div style="font-size: 12px; color: var(--text-body); line-height: 1.7;">
                    اختاري صالونكِ المفضل والخدمات التي تحبين إهداءها، ونحن نتكفل بإرسال دعوة فاخرة معتمدة للمستفيدة مباشرة عبر النظام!
                  </div>
                </div>
              </div>

              <button class="btn-glow" style="width: 100%; font-size: 15px; padding: 13px;" onclick="state.giftStep = 1; renderMobile();">
                <span>فاجئ من تحب الآن</span>
                <i class="fa-solid fa-gift"></i>
              </button>
            </div>
          `;
          return;
        }

        const stepHeader = `
          <div style="padding: 10px 14px 4px 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <button onclick="${state.giftStep > 1 ? `state.giftStep--; renderMobile();` : `state.giftStep = 0; renderMobile();`}" style="background: none; border: none; font-size: 16px; color: #64748B; cursor: pointer;">
                <i class="fa-solid fa-chevron-right"></i>
              </button>
              <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E;">فاجئ من تحب 🎁</h3>
              <div style="width: 20px;"></div>
            </div>

            <div style="display: flex; justify-content: space-around; margin: 12px 10px 4px 10px;">
              <div style="text-align: center; font-size: 11px; font-weight: 800; color: ${state.giftStep >= 1 ? 'var(--primary)' : '#94A3B8'};">
                <span style="width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; ${state.giftStep >= 1 ? 'background: var(--primary); color: white;' : 'background: #E2E8F0;'}">1</span>
                <div>الخدمة</div>
              </div>
              <div style="text-align: center; font-size: 11px; font-weight: 800; color: ${state.giftStep >= 2 ? 'var(--primary)' : '#94A3B8'};">
                <span style="width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; ${state.giftStep >= 2 ? 'background: var(--primary); color: white;' : 'background: #E2E8F0;'}">2</span>
                <div>المستفيدة</div>
              </div>
              <div style="text-align: center; font-size: 11px; font-weight: 800; color: ${state.giftStep >= 3 ? 'var(--primary)' : '#94A3B8'};">
                <span style="width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; ${state.giftStep >= 3 ? 'background: var(--primary); color: white;' : 'background: #E2E8F0;'}">3</span>
                <div>المراجعة</div>
              </div>
            </div>
          </div>
        `;

        if (state.giftStep === 1) {
          c.innerHTML = `
            ${stepHeader}
            <div style="padding: 0 14px;">
              <div class="glow-card" style="margin: 6px 0; padding: 12px;">
                <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px;">اختر المشغل 🎁</div>
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <i class="fa-solid fa-chevron-left" style="color: #94A3B8;"></i>
                  <div style="text-align: right;">
                    <div style="font-weight: 900; font-size: 13.5px;">تاج العروس 👑</div>
                    <div style="font-size: 11px; color: var(--text-muted);">صالون نسائي • الخرج</div>
                  </div>
                  <img src="assets/extracted/salon_taj_al_aroos.jpg" style="width: 50px; height: 40px; border-radius: 8px; object-fit: cover;">
                </div>
              </div>

              <div class="glow-card" style="margin: 6px 0; padding: 12px;">
                <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px;">اختر الخدمات 🎁</div>
                <div style="display: flex; flex-direction: column; gap: 6px;">
                  <label style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 10px; cursor: pointer;">
                    <input type="checkbox" checked style="accent-color: var(--primary);">
                    <span style="font-size: 12px; font-weight: 800; color: var(--primary);">150 ريال</span>
                    <span style="font-size: 13px; font-weight: 700;">قص الشعر ✂️</span>
                  </label>
                  <label style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 10px; cursor: pointer;">
                    <input type="checkbox" style="accent-color: var(--primary);">
                    <span style="font-size: 12px; font-weight: 800; color: var(--primary);">80 ريال</span>
                    <span style="font-size: 13px; font-weight: 700;">منكير 💅</span>
                  </label>
                  <label style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 10px; cursor: pointer;">
                    <input type="checkbox" style="accent-color: var(--primary);">
                    <span style="font-size: 12px; font-weight: 800; color: var(--primary);">300 ريال</span>
                    <span style="font-size: 13px; font-weight: 700;">سبا 🌸</span>
                  </label>
                </div>
              </div>

              <div class="glow-card" style="margin: 6px 0; padding: 12px;">
                <div style="font-size: 12px; font-weight: 800; color: #2D0C1E; margin-bottom: 8px;">تحديد الموعد 🎁</div>
                <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 10px; margin-bottom: 6px;">
                  <i class="fa-solid fa-chevron-left" style="color: #94A3B8;"></i>
                  <span style="font-weight: 800; font-size: 12.5px;">الأحد 22 نوفمبر</span>
                  <i class="fa-regular fa-calendar" style="color: var(--primary);"></i>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; background: white; padding: 8px 12px; border-radius: 10px;">
                  <i class="fa-solid fa-chevron-left" style="color: #94A3B8;"></i>
                  <span style="font-weight: 800; font-size: 12.5px;">4:00 م</span>
                  <i class="fa-regular fa-clock" style="color: var(--primary);"></i>
                </div>
              </div>

              <button class="btn-glow" style="width: 100%; margin: 14px 0 24px 0; padding: 12px;" onclick="state.giftStep = 2; renderMobile();">
                <span>التالي</span>
                <i class="fa-solid fa-arrow-left"></i>
              </button>
            </div>
          `;
          return;
        }

        if (state.giftStep === 2) {
          c.innerHTML = `
            ${stepHeader}
            <div style="padding: 0 14px;">
              <div class="glow-card" style="padding: 16px;">
                <div style="font-size: 13px; font-weight: 900; color: #2D0C1E; margin-bottom: 12px;">بيانات الهدية 🎁</div>

                <div class="form-group">
                  <label>اسم مرسل الهدية *</label>
                  <input type="text" class="form-control" id="gift_sender" value="${state.giftData.senderName}" placeholder="اكتب اسمك كما تحب أن يظهر للمستفيدة">
                </div>

                <div class="form-group">
                  <label>اسم المستفيدة *</label>
                  <input type="text" class="form-control" id="gift_recipient" value="${state.giftData.recipientName}" placeholder="أدخل اسم المستفيدة">
                </div>

                <div class="form-group">
                  <label>رقم جوال المستفيدة *</label>
                  <input type="tel" class="form-control" id="gift_phone" value="${state.giftData.recipientPhone}" placeholder="05XXXXXXXX" dir="ltr" style="text-align: right;">
                </div>

                <div class="form-group">
                  <label>رسالتك للمستفيدة (اختيارية) 💌</label>
                  <textarea class="form-control" id="gift_msg" rows="3" placeholder="اكتب كلماتك الجميلة... وخلي هديتك تتكلم عنك 🌸💖">${state.giftData.message}</textarea>
                  <div style="font-size: 10px; color: #94A3B8; text-align: left; margin-top: 3px;">150 / حرفاً</div>
                </div>
              </div>

              <button class="btn-glow" style="width: 100%; margin: 14px 0 24px 0; padding: 12px;" onclick="
                state.giftData.senderName = document.getElementById('gift_sender').value || 'فهد';
                state.giftData.recipientName = document.getElementById('gift_recipient').value || 'سارة';
                state.giftData.recipientPhone = document.getElementById('gift_phone').value || '0559876543';
                state.giftData.message = document.getElementById('gift_msg').value || 'هدية خاصة';
                state.giftStep = 3;
                renderMobile();
              ">
                <span>التالي</span>
                <i class="fa-solid fa-arrow-left"></i>
              </button>
            </div>
          `;
          return;
        }

        if (state.giftStep === 3) {
          c.innerHTML = `
            ${stepHeader}
            <div style="padding: 0 14px;">
              <div class="glow-card" style="padding: 16px;">
                <div style="font-size: 13px; font-weight: 900; color: #2D0C1E; margin-bottom: 12px;">مراجعة تفاصيل الهدية 🎁</div>

                <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #FFE4E6; padding-bottom: 10px; margin-bottom: 10px;">
                  <div style="text-align: right;">
                    <strong style="font-size: 13.5px;">${state.giftData.salon} 👑</strong>
                    <div style="font-size: 11px; color: var(--text-muted);">صالون نسائي • الخرج</div>
                  </div>
                  <img src="assets/extracted/salon_taj_al_aroos.jpg" style="width: 50px; height: 40px; border-radius: 8px; object-fit: cover;">
                </div>

                <div style="font-size: 12.5px; line-height: 2;">
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #64748B;">الخدمات:</span>
                    <strong>${state.giftData.services.join('، ')} ✂️</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #64748B;">الموعد:</span>
                    <strong>${state.giftData.date} — ${state.giftData.time} 📅</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; border-top: 1px dashed #FFE4E6; padding-top: 6px; margin-top: 6px;">
                    <span style="color: #64748B;">المبلغ الإجمالي:</span>
                    <strong style="color: var(--primary); font-size: 15px;">${state.giftData.totalPrice} ريال</strong>
                  </div>
                </div>
              </div>

              <div class="glow-card" style="background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%); border-color: #FCD34D; padding: 14px;">
                <div style="font-size: 12px; font-weight: 900; color: #92400E; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
                  <i class="fa-solid fa-circle-info"></i>
                  <span>معلومة مهمة قبل إرسال هديتك 🎁</span>
                </div>
                <p style="font-size: 11.5px; color: #78350F; line-height: 1.6;">
                  هديتك لن تكتمل إلا بعد موافقة المستفيدة والمشغل. لا تحوّل أي مبلغ الآن؛ سنعرض لك بيانات التحويل البنكي بعد اكتمال الموافقات. 🌸💖
                </p>
              </div>

              <button class="btn-glow" style="width: 100%; margin: 14px 0 24px 0; padding: 13px; font-size: 14px;" onclick="submitGiftFinalRequest()">
                <i class="fa-solid fa-paper-plane"></i>
                <span>إرسال طلب الهدية 🎁</span>
              </button>
            </div>
          `;
          return;
        }
      }
    }

    function selectSalontoBook(salonId) {
      state.selectedSalonId = salonId;
      navMobile('detail');
    }

    function toggleServiceCheck(srvId) {
      const s = state.services.find(x => x.id === srvId);
      if (s) {
        s.checked = !s.checked;
        renderMobile();
      }
    }

    function setBookingMode(mode) {
      state.bookingMode = mode;
      renderMobile();
    }

    function submitLiveTurnBooking() {
      state.activeBooking.status = 'confirmed';
      state.activeBooking.turnNumber = 18;
      state.activeBooking.currentServingNumber = 14;
      state.activeBooking.waitingAhead = 4;
      showToast('تم اعتماد دورك المباشر بنجاح! رقمك #18 🌸', 'success');
      playChimeSound();
      navMobile('queue');
    }

    function submitAdvanceBooking() {
      showToast('تم إرسال طلب الحجز المسبق بنجاح بانتظار موافقة الصالون 📅', 'success');
      navMobile('bookings');
    }

    function submitGiftFinalRequest() {
      state.receptionBookings.unshift({
        id: 1046,
        type: 'gift',
        service: state.giftData.services.join(' + '),
        time: state.giftData.time,
        status: 'pending_transfer',
        statusLabel: 'بانتظار التحقق',
        isGift: true,
        servicesCount: 1,
        sender: state.giftData.senderName,
        recipient: state.giftData.recipientName,
        phone: state.giftData.recipientPhone,
        notes: state.giftData.message
      });
      showToast('تم إرسال طلب الهدية بنجاح وحفظ الدعوة 🎁🌸', 'success');
      playChimeSound();
      state.giftStep = 0;
      navMobile('home');
      renderReceptionDashboard();
    }

    function submitEditBookingRequest() {
      closeModal('modalEditBooking');
      openModal('modalEditSent');
      setTimeout(() => {
        closeModal('modalEditSent');
        openModal('modalEditApproved');
        playChimeSound();
      }, 1500);
    }

    function executeBookingCancel() {
      closeModal('modalCancelBooking');
      state.activeBooking.status = 'cancelled';
      showToast('تم إلغاء الحجز بنجاح وتفعيل فترة التجميد المؤقتة (15 دقيقة) 🛡️', 'warning');
      navMobile('bookings');
    }

    function triggerJoinSalonWhatsapp() {
      const msg = `السلام عليكم ورحمة الله، أود تسجيل مشغلي النسائي في منصة سيح ون الذكية بمدينة ${state.selectedCity} والاستفادة من عرض الـ 3 أشهر مجاناً. اسم المشغل: مشغل روز بيوتي.`;
      document.getElementById('whatsappSimMsg').innerText = msg;
      openModal('modalWhatsappSim');
    }

    // =========================================================================
    // SCREEN 2: SALON RECEPTION TABLET DASHBOARD
    // =========================================================================
    function renderReceptionDashboard() {
      const t = document.getElementById('tabletScreen');
      if (!t) return;

      const selectedItem = state.receptionBookings.find(x => x.id === state.selectedReceptionItem) || state.receptionBookings[1];
      const filteredList = state.receptionBookings.filter(b => {
        if (state.receptionFilter === 'bookings') return !b.isGift;
        if (state.receptionFilter === 'gifts') return b.isGift;
        return true;
      });

      t.innerHTML = `
        <div style="display: flex; height: 100%; position: relative;">
          
          <div style="width: 200px; background: white; border-left: 1px solid #FFE4E6; display: flex; flex-direction: column; justify-content: space-between; padding: 20px 14px;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 24px; padding-bottom: 14px; border-bottom: 1px solid #F1F5F9;">
                <img src="assets/extracted/sayh_3d_logo.jpg" style="height: 34px; border-radius: 6px;">
                <div>
                  <strong style="font-size: 13.5px; color: #2D0C1E; display: block;">SAYH Ⅰ | سيح</strong>
                  <span style="font-size: 10.5px; color: var(--text-muted);">تابلت الاستقبال الذكي</span>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: var(--primary-gradient); color: white; font-weight: 800; font-size: 13px; box-shadow: 0 4px 12px rgba(255,107,0,0.3); cursor: pointer;">
                  <i class="fa-regular fa-calendar-check"></i>
                  <span>الحجوزات</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; color: #64748B; font-weight: 700; font-size: 13px; cursor: pointer;" onclick="showToast('شاشة إدارة الأدوار وتوزيع العملاء 👥', 'info')">
                  <i class="fa-solid fa-layer-group"></i>
                  <span>إدارة الأدوار</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; color: #64748B; font-weight: 700; font-size: 13px; cursor: pointer;" onclick="showToast('جدول موظفات المشغل: سارة، نادية، ريم 🌸', 'info')">
                  <i class="fa-regular fa-user"></i>
                  <span>الموظفات</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; color: #64748B; font-weight: 700; font-size: 13px; cursor: pointer;" onclick="showToast('قائمة أسعار الخدمات المعتمدة ✂️', 'info')">
                  <i class="fa-solid fa-spa"></i>
                  <span>الخدمات والأسعار</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; color: #64748B; font-weight: 700; font-size: 13px; cursor: pointer;" onclick="showToast('إعدادات صالون تاج العروس ⚙️', 'info')">
                  <i class="fa-solid fa-gear"></i>
                  <span>الإعدادات</span>
                </div>
              </div>
            </div>

            <div>
              <img src="assets/extracted/decor_spa_flowers.jpg" style="width: 100%; border-radius: 14px; object-fit: cover; opacity: 0.9;">
            </div>
          </div>

          <div style="flex: 1; padding: 20px; overflow-y: auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <div>
                <h2 style="font-size: 18px; font-weight: 900; color: #2D0C1E;">لوحة الاستقبال</h2>
                <div style="font-size: 12px; color: var(--text-muted);">إدارة الحجوزات والأدوار المباشرة</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <button class="btn-glow-outline" style="padding: 6px 14px; font-size: 12px;">
                  <i class="fa-solid fa-store"></i> مشغل تاج العروس 👑
                </button>
              </div>
            </div>

            <div class="glow-card" style="margin: 0; padding: 20px; background: white; text-align: center;">
              <img src="assets/extracted/gift_box_reception.jpg" style="width: 130px; height: 100px; object-fit: contain; margin: 0 auto 10px auto;">
              
              <div style="font-size: 13px; font-weight: 800; color: #64748B;">
                ${selectedItem.isGift ? 'هدية رقم' : 'حجز رقم'}
              </div>
              <h3 style="font-size: 26px; font-weight: 900; color: #2D0C1E; margin: 2px 0;">
                #${selectedItem.id} ${selectedItem.isGift ? '🎁' : '🎟️'}
              </h3>
              
              <div style="display: inline-block; background: #FFFBEB; border: 1px solid #FDE68A; color: #B45309; padding: 3px 14px; border-radius: 12px; font-size: 12px; font-weight: 800; margin-bottom: 16px;">
                <i class="fa-regular fa-clock"></i> ${selectedItem.statusLabel}
              </div>

              <div style="display: flex; justify-content: space-around; background: #FFF7ED; border-radius: 14px; padding: 12px; margin-bottom: 16px; text-align: right;">
                <div>
                  <div style="font-size: 11px; color: #9A3412; font-weight: 700;">الموعد</div>
                  <strong style="font-size: 14px; color: #2D0C1E;">اليوم 2:00 م 📅</strong>
                </div>
                <div>
                  <div style="font-size: 11px; color: #9A3412; font-weight: 700;">الخدمات</div>
                  <strong style="font-size: 14px; color: #2D0C1E;">${selectedItem.service}</strong>
                </div>
              </div>

              <div style="display: flex; justify-content: space-around; background: white; border: 1px solid #FED7AA; border-radius: 14px; padding: 12px; margin-bottom: 16px;">
                <div style="text-align: center;">
                  <div style="font-size: 11px; color: #64748B;">المشغل</div>
                  <strong style="color: #10B981; font-size: 12.5px;"><i class="fa-solid fa-circle-check"></i> تمت الموافقة</strong>
                </div>
                <div style="width: 1px; background: #FED7AA;"></div>
                <div style="text-align: center;">
                  <div style="font-size: 11px; color: #64748B;">المستفيدة</div>
                  <strong style="color: #10B981; font-size: 12.5px;"><i class="fa-solid fa-circle-check"></i> تمت الموافقة</strong>
                </div>
                <div style="width: 1px; background: #FED7AA;"></div>
                <div style="text-align: center;">
                  <div style="font-size: 11px; color: #64748B;">الدفع والتحويل</div>
                  <strong style="color: var(--primary); font-size: 12.5px;"><i class="fa-solid fa-building-columns"></i> بانتظار التحقق</strong>
                </div>
              </div>

              <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 12px; text-align: right; font-size: 12px; margin-bottom: 18px; line-height: 1.8;">
                <div style="display: flex; justify-content: space-between;">
                  <span>ملاحظات:</span>
                  <strong>هدية خاصة بمناسبة التخرج 🌸</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>المستفيدة:</span>
                  <strong>هند الدوسري</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>المهدي:</span>
                  <strong>الفهدي</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>رقم الجوال:</span>
                  <strong dir="ltr">0501234567</strong>
                </div>
              </div>

              <div style="display: flex; gap: 10px;">
                <button class="btn-glow-outline" style="flex: 1; padding: 10px;" onclick="showToast('الاتصال بالعميل: 0501234567 📞', 'info')">
                  <i class="fa-solid fa-phone"></i> اتصال
                </button>
                <button class="btn-glow" style="flex: 2; padding: 10px; font-size: 13.5px;" onclick="confirmPaymentInReception(${selectedItem.id})">
                  <i class="fa-solid fa-circle-check"></i> تأكيد استلام المبلغ واعتماد الدور
                </button>
              </div>
            </div>
          </div>

          <div style="width: 290px; background: white; border-right: 1px solid #FFE4E6; display: flex; flex-direction: column; justify-content: space-between; padding: 16px;">
            <div>
              <div style="font-size: 15px; font-weight: 900; color: #2D0C1E; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
                <span>الحجوزات</span>
                <i class="fa-regular fa-calendar" style="color: var(--primary);"></i>
              </div>

              <div style="display: flex; gap: 4px; margin-bottom: 12px;">
                <button onclick="state.receptionFilter = 'all'; renderReceptionDashboard();" style="flex: 1; padding: 5px 8px; border-radius: 10px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter === 'all' ? 'background: var(--primary-gradient); color: white;' : 'background: #F1F5F9; color: #64748B;'}">
                  الكل
                </button>
                <button onclick="state.receptionFilter = 'bookings'; renderReceptionDashboard();" style="flex: 1; padding: 5px 8px; border-radius: 10px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter === 'bookings' ? 'background: var(--primary-gradient); color: white;' : 'background: #F1F5F9; color: #64748B;'}">
                  الحجوزات
                </button>
                <button onclick="state.receptionFilter = 'gifts'; renderReceptionDashboard();" style="flex: 1; padding: 5px 8px; border-radius: 10px; font-size: 11px; font-weight: 800; border: none; cursor: pointer; ${state.receptionFilter === 'gifts' ? 'background: var(--primary-gradient); color: white;' : 'background: #F1F5F9; color: #64748B;'}">
                  الهدايا 🎁
                </button>
              </div>

              <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 6px 10px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 800; margin-bottom: 12px;">
                <i class="fa-solid fa-chevron-left" style="color: #94A3B8; cursor: pointer;"></i>
                <span>الثلاثاء 15 نوفمبر 📅</span>
                <i class="fa-solid fa-chevron-right" style="color: #94A3B8; cursor: pointer;"></i>
              </div>

              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${filteredList.map(item => `
                  <div onclick="state.selectedReceptionItem = ${item.id}; renderReceptionDashboard();" style="display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 12px; cursor: pointer; transition: all 0.2s; ${state.selectedReceptionItem === item.id ? 'background: #FFF7ED; border: 1.5px solid var(--primary); box-shadow: 0 4px 10px rgba(255,107,0,0.15);' : 'background: white; border: 1px solid #E2E8F0;'}">
                    <span style="font-size: 10px; font-weight: 800; ${item.status === 'confirmed' ? 'color: #10B981;' : 'color: #F59E0B;'}">
                      ${item.status === 'confirmed' ? '<i class="fa-solid fa-circle-check"></i> مؤكد' : '<i class="fa-regular fa-clock"></i> بانتظار'}
                    </span>
                    <div style="text-align: right;">
                      <div style="font-size: 11.5px; font-weight: 800; color: #2D0C1E;">
                        ${item.isGift ? '🎁' : '🎟️'} #${item.id} — ${item.service}
                      </div>
                      <div style="font-size: 10px; color: var(--text-muted);">${item.time}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 14px; padding: 10px; display: flex; justify-content: space-around; text-align: center;">
              <div>
                <div style="font-size: 10.5px; color: #64748B;">إجمالي اليوم 📅</div>
                <strong style="font-size: 18px; color: #2D0C1E;">24</strong>
              </div>
              <div style="width: 1px; background: #E2E8F0;"></div>
              <div>
                <div style="font-size: 10.5px; color: #64748B;">الهدايا 🎁</div>
                <strong style="font-size: 18px; color: var(--primary);">8</strong>
              </div>
            </div>
          </div>

        </div>
      `;
    }

    function confirmPaymentInReception(id) {
      const item = state.receptionBookings.find(x => x.id === id);
      if (item) {
        item.status = 'confirmed';
        item.statusLabel = 'مؤكد ومكتمل';
      }
      showToast(`تم تأكيد التحويل واعتماد الطلب #${id} بنجاح! 🌸`, 'success');
      playChimeSound();
      renderReceptionDashboard();
    }

    // =========================================================================
    // SCREEN 3: APPLICATION OWNER DASHBOARD
    // =========================================================================
    function renderOwnerDashboard() {
      const o = document.getElementById('ownerScreen');
      if (!o) return;

      const selectedSub = state.ownerSubscriptions.find(x => x.id === state.selectedOwnerSub) || state.ownerSubscriptions[0];

      o.innerHTML = `
        <div style="display: flex; height: 100%; position: relative;">

          <div style="flex: 1; padding: 20px; overflow-y: auto;">
            
            <div style="background: url('assets/extracted/owner_skyline_header.jpg') center/cover no-repeat; height: 100px; border-radius: 18px; position: relative; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); display: flex; align-items: center; justify-content: space-between; padding: 0 24px;">
              <div style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(92,6,40,0.6) 0%, rgba(15,23,42,0.4) 100%); border-radius: 18px;"></div>
              
              <div style="position: relative; z-index: 5; display: flex; align-items: center; gap: 14px;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background: white; color: var(--owner-sidebar); display: flex; align-items: center; justify-content: center; font-size: 20px;">
                  <i class="fa-solid fa-user"></i>
                </div>
                <div style="color: white;">
                  <div style="font-size: 11px; opacity: 0.9;">لوحة مالك التطبيق</div>
                  <strong style="font-size: 15px;">مرحباً بك: محمد عبدالله</strong>
                </div>
              </div>

              <div style="position: relative; z-index: 5; text-align: center;">
                <img src="assets/extracted/sayh_3d_logo.jpg" style="height: 48px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
              </div>

              <div style="position: relative; z-index: 5;">
                <button class="btn-glow" style="padding: 8px 16px; font-size: 12px;" onclick="openOperatorRegisterModal()">
                  <i class="fa-solid fa-plus-circle"></i> تسجيل مشغل جديد
                </button>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
              <div style="display: flex; gap: 10px;">
                <div class="glow-card" style="margin: 0; padding: 10px 16px; text-align: center; min-width: 105px;">
                  <div style="font-size: 10.5px; color: #64748B;">النشطة</div>
                  <strong style="font-size: 20px; color: #10B981;">42 ✔</strong>
                </div>
                <div class="glow-card" style="margin: 0; padding: 10px 16px; text-align: center; min-width: 105px; border-color: rgba(255,107,0,0.7); background: #FFF7ED;">
                  <div style="font-size: 10.5px; color: #9A3412;">بانتظار المراجعة</div>
                  <strong style="font-size: 20px; color: var(--primary);">7 ⏳</strong>
                </div>
                <div class="glow-card" style="margin: 0; padding: 10px 16px; text-align: center; min-width: 105px;">
                  <div style="font-size: 10.5px; color: #64748B;">المنتهية</div>
                  <strong style="font-size: 20px; color: #EF4444;">6 ❌</strong>
                </div>
                <div class="glow-card" style="margin: 0; padding: 10px 16px; text-align: center; min-width: 105px;">
                  <div style="font-size: 10.5px; color: #64748B;">إجمالي المشاغل</div>
                  <strong style="font-size: 20px; color: #2D0C1E;">56 🏪</strong>
                </div>
              </div>

              <div style="text-align: right;">
                <h3 style="font-size: 16px; font-weight: 900; color: #2D0C1E; display: flex; align-items: center; gap: 8px;">
                  <span>مراجعة التحويلات وتفعيل الاشتراكات</span>
                  <i class="fa-solid fa-layer-group" style="color: var(--primary);"></i>
                </h3>
              </div>
            </div>

            <div style="background: white; border-radius: 14px; padding: 10px 14px; border: 1px solid #E2E8F0; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 10px;">
              <div style="display: flex; gap: 8px;">
                <select class="form-control" style="width: auto; padding: 6px 10px; font-size: 12px;">
                  <option>آخر 30 يوماً 📅</option>
                  <option>هذا الأسبوع</option>
                  <option>اليوم</option>
                </select>
                <select class="form-control" style="width: auto; padding: 6px 10px; font-size: 12px;">
                  <option>جميع الحالات</option>
                  <option>بانتظار المراجعة</option>
                  <option>تم التفعيل</option>
                </select>
                <select class="form-control" style="width: auto; padding: 6px 10px; font-size: 12px;">
                  <option>جميع الباقات</option>
                  <option>باقة Plus</option>
                  <option>باقة VIP</option>
                  <option>باقة PRO</option>
                </select>
              </div>

              <div style="flex: 1; max-width: 280px; position: relative;">
                <input type="text" class="form-control" placeholder="ابحث باسم المشغل أو الرقم..." style="padding-right: 32px; font-size: 12px;">
                <i class="fa-solid fa-magnifying-glass" style="position: absolute; right: 10px; top: 10px; color: #94A3B8;"></i>
              </div>
            </div>

            <div style="display: flex; gap: 16px;">
              
              <div style="flex: 1; background: white; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>اسم المشغل</th>
                      <th>الباقة</th>
                      <th>المبلغ</th>
                      <th>تاريخ الطلب</th>
                      <th>حالة الطلب</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.ownerSubscriptions.map(sub => `
                      <tr onclick="state.selectedOwnerSub = ${sub.id}; renderOwnerDashboard();" style="cursor: pointer; ${state.selectedOwnerSub === sub.id ? 'background: #FFF7ED; font-weight: bold;' : ''}">
                        <td style="color: #64748B;">${sub.id}</td>
                        <td style="display: flex; align-items: center; gap: 8px;">
                          <img src="${sub.avatar}" style="width: 32px; height: 32px; border-radius: 8px; object-fit: cover;">
                          <span>${sub.salonName}</span>
                        </td>
                        <td>
                          <span style="padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 800; ${sub.plan === 'PRO' ? 'background: #FEF3C7; color: #D97706;' : (sub.plan === 'VIP' ? 'background: #FCE7F3; color: #BE185D;' : 'background: #E0E7FF; color: #4338CA;')}">
                            ${sub.plan}
                          </span>
                        </td>
                        <td style="color: var(--primary); font-weight: 900;">${sub.amount} ريال</td>
                        <td style="font-size: 11px; color: #64748B;">${sub.date}</td>
                        <td>
                          <span style="padding: 3px 8px; border-radius: 8px; font-size: 11px; font-weight: 800; ${sub.status === 'active' ? 'background: #DCFCE7; color: #15803D;' : 'background: #FEF3C7; color: #B45309;'}">
                            ${sub.status === 'active' ? '<i class="fa-solid fa-circle-check"></i> تم التفعيل' : '<i class="fa-regular fa-clock"></i> بانتظار'}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>

                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1px solid #F1F5F9; font-size: 12px; color: #64748B;">
                  <span>عرض 5 من 7 طلبات</span>
                  <div style="display: flex; gap: 6px;">
                    <span style="background: var(--owner-sidebar); color: white; padding: 3px 8px; border-radius: 6px; font-weight: bold;">1</span>
                    <span style="background: #F1F5F9; color: #64748B; padding: 3px 8px; border-radius: 6px; cursor: pointer;">2</span>
                    <span style="background: #F1F5F9; color: #64748B; padding: 3px 8px; border-radius: 6px; cursor: pointer;">3</span>
                  </div>
                </div>
              </div>

              <div style="width: 320px; background: white; border-radius: 16px; border: 1px solid #E2E8F0; padding: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); text-align: right;">
                <div style="border-bottom: 1px solid #F1F5F9; padding-bottom: 10px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
                  <strong style="font-size: 14px; color: #2D0C1E;">تفاصيل طلب الاشتراك 📋</strong>
                  <span style="font-size: 11px; color: #94A3B8;">رقم #${selectedSub.id}</span>
                </div>

                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
                  <img src="${selectedSub.avatar}" style="width: 44px; height: 44px; border-radius: 10px; object-fit: cover;">
                  <div>
                    <h4 style="font-size: 14px; font-weight: 900; color: #2D0C1E;">${selectedSub.salonName}</h4>
                    <div style="font-size: 11px; color: var(--text-muted);">رقم المنشأة: ${selectedSub.id}</div>
                  </div>
                </div>

                <div style="font-size: 12px; line-height: 2; margin-bottom: 14px;">
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #64748B;">الباقة المطلوبة:</span>
                    <strong style="color: var(--primary);">${selectedSub.plan}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #64748B;">قيمة الاشتراك:</span>
                    <strong style="color: #2D0C1E; font-size: 14px;">${selectedSub.amount} ريال</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: #64748B;">تاريخ الطلب:</span>
                    <span style="font-size: 11px;">${selectedSub.date}</span>
                  </div>
                </div>

                <div style="background: #F8FAFC; border: 1.5px dashed #CBD5E1; border-radius: 12px; padding: 10px; text-align: center; margin-bottom: 16px;">
                  <div style="font-size: 11px; font-weight: 800; color: #334155; margin-bottom: 6px;">
                    <i class="fa-solid fa-receipt"></i> إثبات التحويل البنكي (SNB الأهلي)
                  </div>
                  <img src="assets/extracted/bank_receipt_snb.jpg" style="width: 100%; height: 95px; border-radius: 8px; object-fit: cover; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
                  <div style="font-size: 10.5px; color: #15803D; font-weight: 700; margin-top: 4px;">
                    <i class="fa-solid fa-circle-check"></i> تحويل محلي معتمد لمؤسسة سيح (149.00 ر.س)
                  </div>
                </div>

                <button class="btn-glow" style="width: 100%; padding: 12px; font-size: 13.5px;" onclick="activateSalonSubscription(${selectedSub.id})">
                  <i class="fa-solid fa-check-circle"></i> تفعيل الاشتراك واعتماد المشغل
                </button>
              </div>

            </div>

          </div>

          <div style="width: 220px; background: var(--owner-sidebar); color: white; display: flex; flex-direction: column; justify-content: space-between; padding: 20px 14px;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 24px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.15);">
                <span style="font-size: 24px;">👑</span>
                <div>
                  <strong style="font-size: 14px; display: block;">لوحة إدارة سيح</strong>
                  <span style="font-size: 10.5px; opacity: 0.8;">مالك التطبيق</span>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 6px;">
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; opacity: 0.8; font-size: 13px; cursor: pointer;" onclick="showToast('الرئيسية: إحصائيات عامة 📊', 'info')">
                  <i class="fa-solid fa-house"></i>
                  <span>الرئيسية</span>
                </div>
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,0.15); font-weight: 800; font-size: 13px; cursor: pointer;">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-layer-group"></i>
                    <span>طلبات الاشتراك</span>
                  </div>
                  <span style="background: #EF4444; color: white; font-size: 10px; border-radius: 50%; padding: 1px 6px;">7</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; opacity: 0.8; font-size: 13px; cursor: pointer;" onclick="showToast('قائمة 56 مشغلاً مسجلاً في سيح 🏪', 'info')">
                  <i class="fa-solid fa-store"></i>
                  <span>المشاغل والمنشآت</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; opacity: 0.8; font-size: 13px; cursor: pointer;" onclick="showToast('إدارة الباقات: Plus (149) - VIP (249) - PRO (349) 💎', 'info')">
                  <i class="fa-solid fa-gem"></i>
                  <span>إدارة الباقات</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; opacity: 0.8; font-size: 13px; cursor: pointer;" onclick="showToast('التقارير والإحصائيات الشهرية 📈', 'info')">
                  <i class="fa-solid fa-chart-line"></i>
                  <span>التقارير والإحصائيات</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 12px; opacity: 0.8; font-size: 13px; cursor: pointer;" onclick="showToast('إعدادات منصة سيح العامة ⚙️', 'info')">
                  <i class="fa-solid fa-gear"></i>
                  <span>إعدادات التطبيق</span>
                </div>
              </div>
            </div>

            <div style="border-top: 1px solid rgba(255,255,255,0.15); padding-top: 12px; display: flex; align-items: center; gap: 8px; opacity: 0.8; font-size: 12.5px; cursor: pointer;" onclick="showToast('تم تسجيل الخروج بنجاح 🔒', 'info')">
              <i class="fa-solid fa-arrow-right-from-bracket"></i>
              <span>تسجيل الخروج</span>
            </div>
          </div>

        </div>
      `;
    }

    function activateSalonSubscription(id) {
      const sub = state.ownerSubscriptions.find(x => x.id === id);
      if (sub) {
        sub.status = 'active';
        sub.statusLabel = 'تم التفعيل';
      }
      showToast(`تم تفعيل اشتراك ${sub ? sub.salonName : 'المشغل'} واعتماده رسمياً في سيح! 👑🌸`, 'success');
      playChimeSound();
      renderOwnerDashboard();
    }

    // Modal Utilities
    function openModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('show');
    }
    function closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('show');
    }

    function openCityModal() {
      const cont = document.getElementById('cityOptionsContainer');
      if (!cont) return;

      cont.innerHTML = state.cities.map(c => `
        <div onclick="${c.status === 'active' ? `selectActiveCity('${c.name}')` : `showToast('مدينة ${c.name} مخصصة للتوسع المستقبلي ولم يتم إطلاقها بعد 🚀', 'warning')`}" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-radius: 14px; cursor: pointer; border: 1px solid ${c.status === 'active' ? 'var(--primary)' : '#E2E8F0'}; background: ${c.status === 'active' ? '#FFF7ED' : '#F8FAFC'}; opacity: ${c.status === 'active' ? '1' : '0.6'};">
          <span style="font-size: 11px; font-weight: 800; ${c.status === 'active' ? 'color: #10B981;' : 'color: #94A3B8;'}">
            ${c.label}
          </span>
          <div style="font-weight: 900; font-size: 14px; color: #2D0C1E;">
            ${c.name} ${c.status === 'active' ? '<i class="fa-solid fa-circle-check" style="color: var(--primary);"></i>' : '<i class="fa-solid fa-lock" style="color: #94A3B8;"></i>'}
          </div>
        </div>
      `).join('');

      openModal('modalCityPicker');
    }

    function selectActiveCity(cityName) {
      state.selectedCity = cityName;
      document.getElementById('currentCityLabel').innerText = cityName;
      closeModal('modalCityPicker');
      showToast(`تم اختيار مدينة ${cityName} 🌸`, 'success');
      renderMobile();
    }

    function openOperatorRegisterModal() {
      const select = document.getElementById('op_city');
      if (select) {
        const activeCities = state.cities.filter(c => c.status === 'active');
        select.innerHTML = activeCities.map(c => `<option value="${c.name}">${c.name} (${c.label})</option>`).join('');
      }
      openModal('modalOperatorRegister');
    }

    function handleOperatorSubmit(e) {
      e.preventDefault();
      const name = document.getElementById('op_name').value.trim();
      const city = document.getElementById('op_city').value;
      const district = document.getElementById('op_district').value.trim();
      const phone = document.getElementById('op_phone').value.trim();
      const plan = document.getElementById('op_plan').value;

      let valid = true;

      if (name.length < 3) {
        document.getElementById('err_op_name').style.display = 'block';
        valid = false;
      } else {
        document.getElementById('err_op_name').style.display = 'none';
      }

      if (district.length < 2) {
        document.getElementById('err_op_district').style.display = 'block';
        valid = false;
      } else {
        document.getElementById('err_op_district').style.display = 'none';
      }

      if (!/^05\d{8}$/.test(phone)) {
        document.getElementById('err_op_phone').style.display = 'block';
        valid = false;
      } else {
        document.getElementById('err_op_phone').style.display = 'none';
      }

      if (!valid) return;

      const btn = document.getElementById('btn_op_save');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري حفظ المشغل والتحقق...';

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;

        const newId = 1088;
        state.ownerSubscriptions.unshift({
          id: newId,
          salonName: name,
          avatar: 'assets/extracted/salon_taj_al_aroos.jpg',
          plan: plan,
          amount: plan === 'PRO' ? 349 : (plan === 'VIP' ? 249 : 149),
          date: 'الآن',
          status: 'active',
          statusLabel: 'تم التفعيل'
        });

        state.salons.push({
          id: `salon_${Date.now()}`,
          name: name,
          type: 'صالون نسائي',
          city: city,
          district: district,
          badge: '👑',
          image: 'assets/extracted/salon_taj_al_aroos.jpg'
        });

        closeModal('modalOperatorRegister');
        showToast(`تم تسجيل مشغل "${name}" واعتماده بنجاح في ${city}! 👑🌸`, 'success');
        playChimeSound();
        renderOwnerDashboard();
        renderMobile();
      }, 1000);
    }

    window.addEventListener('DOMContentLoaded', () => {
      renderMobile();
    });
  </script>
</body>
</html>
'''

target_path = 'source/sayh_v164_project/web_runner/index.html'
with open(target_path, 'w', encoding='utf-8') as f:
    f.write(html_content)

print(f'Successfully generated {target_path} ({len(html_content)} bytes)')
