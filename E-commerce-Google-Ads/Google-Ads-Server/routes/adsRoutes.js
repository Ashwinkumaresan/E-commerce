// // adsRoutes.js
// const express = require('express');
// const router = express.Router();
// const adsController = require('../controllers/adsController');

// router.post('/api/google-ads/create-test-campaign', adsController.createTestCampaign);

// module.exports = router;
const express = require('express');
const router = express.Router();
const adsController = require('../controllers/adsController');

// Debugging: This will log if the functions are correctly imported
// If these log as 'undefined', the export in adsController is broken
console.log('✅ Loading Create Function:', typeof adsController.createTestCampaign);
console.log('✅ Loading List Function:', typeof adsController.listCampaigns);

// 1. Create Campaign
router.post('/api/google-ads/create-test-campaign', adsController.createTestCampaign);

// 2. List Campaigns
router.get('/api/google-ads/list-campaigns', adsController.listCampaigns);

//3.List the Ads
router.get("/api/google-ads/list-ads",adsController.listAds);

//6.To create the Ads
router.post("/api/google-ads/create-ad",adsController.createAd);

//4.To create the ad group
router.post("/api/google-ads/create-ad-group",adsController.createAdGroup);

//5.To list the Ads groups
router.get("/api/google-ads/list-ad-groups",adsController.listAdGroups);



// console.log(router);
module.exports = router;