const cron = require('node-cron');
const applicationService = require('../services/application.service');

/**
 * Cron job to auto-reject applications older than 14 days
 * Runs every day at midnight
 */
const autoRejectApplications = cron.schedule('0 0 * * *', async () => {
  try {
    console.log('[CRON] Running auto-reject job...');
    const rejectedCount = await applicationService.autoRejectOldApplications();
    console.log(`[CRON] Auto-rejected ${rejectedCount} applications`);
  } catch (error) {
    console.error('[CRON] Error in auto-reject job:', error);
  }
});

/**
 * Cron job to send warning notifications
 * Runs every day at 9 AM
 */
const sendWarningNotifications = cron.schedule('0 9 * * *', async () => {
  try {
    console.log('[CRON] Running warning notifications job...');
    const warningsSent = await applicationService.sendWarningNotifications();
    console.log(`[CRON] Sent ${warningsSent} warning notifications`);
  } catch (error) {
    console.error('[CRON] Error in warning notifications job:', error);
  }
});

/**
 * Start all cron jobs
 */
const startCronJobs = () => {
  autoRejectApplications.start();
  sendWarningNotifications.start();
  console.log('[CRON] All cron jobs started');
};

/**
 * Stop all cron jobs
 */
const stopCronJobs = () => {
  autoRejectApplications.stop();
  sendWarningNotifications.stop();
  console.log('[CRON] All cron jobs stopped');
};

module.exports = {
  startCronJobs,
  stopCronJobs
};
