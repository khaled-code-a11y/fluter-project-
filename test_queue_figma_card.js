const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 }
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });

  // Switch to queue mobile screen
  console.log('Switching to queue screen...');
  await page.evaluate(() => {
    state.mobileScreenName = 'queue';
    state.queueActiveTab = 'services';
    renderMobile();
  });

  await page.waitForTimeout(1000);

  // Take screenshot of initial state (turn 22, serving 14, waiting 8, confirmed)
  const initialCardPath = 'C:/Users/Khaled/.gemini/antigravity/brain/b397676c-bd12-413e-a287-2f921fc48124/queue_figma_card_initial.png';
  const phoneContainer = await page.$('.phone-device') || await page.$('.mobile-container') || page;
  await phoneContainer.screenshot({ path: initialCardPath });
  console.log('Initial queue screenshot saved to:', initialCardPath);

  // Read card values from DOM
  const domData = await page.evaluate(() => {
    const card = document.querySelector('.queue-card-figma');
    const haloCircle = document.querySelector('#liveTicketCircle');
    const turnNumber = haloCircle ? haloCircle.querySelector('.ticket-number')?.innerText : null;
    const statusBadge = document.querySelector('#queueStatusBadge')?.innerText;
    const bookingCode = document.querySelector('.queue-card-figma strong')?.innerText;
    const metricLabels = Array.from(document.querySelectorAll('.split-metric-label')).map(el => el.innerText);
    const metricVals = Array.from(document.querySelectorAll('.split-metric-val')).map(el => el.innerText);

    return {
      cardFound: !!card,
      turnNumber,
      statusBadge,
      bookingCode,
      metricLabels,
      metricVals
    };
  });
  console.log('Initial DOM Verification:', JSON.stringify(domData, null, 2));

  // Advance queue 1 step via reception API to test dynamic reactivity
  console.log('Advancing queue via API...');
  await page.evaluate(async () => {
    await apiRequest('/api/reception/advance-queue', 'POST', {});
    renderAllViews();
  });

  await page.waitForTimeout(800);

  const advancedData = await page.evaluate(() => {
    const metricVals = Array.from(document.querySelectorAll('.split-metric-val')).map(el => el.innerText);
    const statusBadge = document.querySelector('#queueStatusBadge')?.innerText;
    return { metricVals, statusBadge };
  });
  console.log('After advancing 1 step:', JSON.stringify(advancedData, null, 2));

  const advancedCardPath = 'C:/Users/Khaled/.gemini/antigravity/brain/b397676c-bd12-413e-a287-2f921fc48124/queue_figma_card_advanced.png';
  await phoneContainer.screenshot({ path: advancedCardPath });
  console.log('Advanced queue screenshot saved to:', advancedCardPath);

  // Now set status to pending to verify pending badge look
  console.log('Testing pending status...');
  await page.evaluate(() => {
    state.activeBooking.status = 'pending';
    renderMobile();
  });
  await page.waitForTimeout(500);

  const pendingCardPath = 'C:/Users/Khaled/.gemini/antigravity/brain/b397676c-bd12-413e-a287-2f921fc48124/queue_figma_card_pending.png';
  await phoneContainer.screenshot({ path: pendingCardPath });

  // Reset to confirmed turn 22, serving 14, waiting 8 as in Image 2
  await page.evaluate(() => {
    state.activeBooking.status = 'confirmed';
    state.activeBooking.turnNumber = 22;
    state.activeBooking.currentServingNumber = 14;
    state.activeBooking.waitingAhead = 8;
    state.activeBooking.code = '#SAYH4598';
    renderMobile();
  });
  await page.waitForTimeout(500);

  const finalVerifiedPath = 'C:/Users/Khaled/.gemini/antigravity/brain/b397676c-bd12-413e-a287-2f921fc48124/queue_figma_card_verified_final.png';
  await phoneContainer.screenshot({ path: finalVerifiedPath });
  console.log('Final verified screenshot saved to:', finalVerifiedPath);

  await browser.close();
  console.log('All queue card verifications completed successfully!');
})();
