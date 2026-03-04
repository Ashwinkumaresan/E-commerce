
const axios = require('axios');
const { userStore, DEMO_USER_ID } = require('../store');
const { getAccessToken, adsHeaders, searchGoogleAds } = require('../services/googleAdsService');

// @desc    Create a new search campaign (Test Mode)
// @route   POST /api/google-ads/create-test-campaign
exports.createTestCampaign = async (req, res) => {
    try {
        const user = userStore[DEMO_USER_ID];
        if (!user?.refreshToken) {
            return res.status(401).json({ error: "🔐 OAuth login required" });
        }

        const { campaignName, dailyBudgetMicros } = req.body;
        const token = await getAccessToken(user.refreshToken);
        const headers = adsHeaders(token);
        
        const CID = process.env.TEST_CUSTOMER_ID; 
        const tempBudgetId = `customers/${CID}/campaignBudgets/-1`; 

        const mutateOperations = [
            {
                campaignBudgetOperation: {
                    create: {
                        resourceName: tempBudgetId,
                        name: `${campaignName} Budget ${Date.now()}`,
                        amountMicros: dailyBudgetMicros,
                        deliveryMethod: "STANDARD"
                    }
                }
            },
            {
                campaignOperation: {
                    create: {
                        name: campaignName,
                        campaignBudget: tempBudgetId,
                        advertisingChannelType: "SEARCH",
                        status: "PAUSED",
                        manualCpc: {}, 
                        containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING" 
                    }
                }
            }
        ];

        const response = await axios.post(
            `https://googleads.googleapis.com/v22/customers/${CID}/googleAds:mutate`,
            { mutateOperations },
            { headers }
        );

        res.json({ ok: true, googleResponse: response.data });
    } catch (err) {
        console.error("❌ CREATE ERROR:", err.response?.data || err.message);
        res.status(err.response?.status || 500).json(err.response?.data || err.message);
    }
};

// @desc    List all campaigns for the customer
// @route   GET /api/google-ads/list-campaigns
exports.listCampaigns = async (req, res) => {
    try {
        console.log("STRATRT");
        const user = userStore[DEMO_USER_ID];
        if (!user?.refreshToken) {
            return res.status(401).json({ error: "🔐 OAuth login required" });
        }

        const token = await getAccessToken(user.refreshToken);
        const CID = process.env.TEST_CUSTOMER_ID;
        console.log("CHECK!!!!!");
        // GAQL Query
        const query = `
            SELECT 
                campaign.id, 
                campaign.name, 
                campaign.status 
            FROM campaign 
            WHERE campaign.status != 'REMOVED'
        `;

        const data = await searchGoogleAds(CID, query, token);
        
        const campaigns = data.results?.map(row => ({
            id: row.campaign.id,
            name: row.campaign.name,
            status: row.campaign.status
        })) || [];
        console.log("CHAMP:")
        console.log(campaigns);

        res.json({ ok: true, campaigns });
    } catch (err) {
        console.error("❌ LIST ERROR:", err.response?.data || err.message);
        res.status(500).json(err.response?.data || err.message);
    }
};

// @desc    List all ads for the customer
// @route   GET /api/google-ads/list-ads
exports.listAds = async (req, res) => {
    try {
        const user = userStore[DEMO_USER_ID];
        if (!user?.refreshToken) {
            return res.status(401).json({ error: "🔐 OAuth login required" });
        }

        const token = await getAccessToken(user.refreshToken);
        const CID = process.env.TEST_CUSTOMER_ID;

        // GAQL Query targeting the 'ad_group_ad' resource
        // This retrieves the Ad details, its status, and the name of the campaign it belongs to.
        const query = `
            SELECT 
                ad_group_ad.ad.id, 
                ad_group_ad.ad.name, 
                ad_group_ad.status, 
                ad_group_ad.ad.type,
                ad_group.name,
                campaign.name
            FROM ad_group_ad 
            WHERE ad_group_ad.status != 'REMOVED'
        `;

        const data = await searchGoogleAds(CID, query, token);
        
        // Map the results to a clean format
        const ads = data.results?.map(row => ({
            id: row.adGroupAd.ad.id,
            name: row.adGroupAd.ad.name ,
            status: row.adGroupAd.status,
            type: row.adGroupAd.ad.type,
            adGroup: row.adGroup.name,
            campaign: row.campaign.name
        })) || [];

        res.json({ ok: true, ads });
    } catch (err) {
        console.error("❌ LIST ADS ERROR:", err.response?.data || err.message);
        res.status(500).json(err.response?.data || err.message);
    }
};


// @desc    Create a new Ad Group under a specific Campaign
// @route   POST /api/google-ads/create-ad-group
exports.createAdGroup = async (req, res) => {
    try {
        console.log("CREATE START");
        const user = userStore[DEMO_USER_ID];
        const { campaignId, adGroupName, cpcBidMicros } = req.body;
        const CID = req.headers['x-customer-id'] || process.env.TEST_CUSTOMER_ID;
        
        if (!user?.refreshToken) return res.status(401).json({ error: "🔐 OAuth login required" });

        const token = await getAccessToken(user.refreshToken);
        const headers = adsHeaders(token);

        const mutateOperations = [
            {
                adGroupOperation: {
                    create: {
                        // Link to the parent campaign
                        campaign: `customers/${CID}/campaigns/${campaignId}`,
                        name: adGroupName,
                        status: "PAUSED",
                        type: "SEARCH_STANDARD",
                        cpcBidMicros: cpcBidMicros || 1000000 // Default $1.00
                    }
                }
            }
        ];
        console.log("CREATE BEFORE")

        const response = await axios.post(
            `https://googleads.googleapis.com/v22/customers/${CID}/googleAds:mutate`,
            { mutateOperations },
            { headers }
        );
        console.log("CREATE END");

        res.json({ ok: true, data: response.data });
    } catch (err) {
        console.error("❌ AD GROUP CREATE ERROR:", err.response?.data || err.message);
        res.status(500).json(err.response?.data || err.message);
    }
};
// @desc     List all Ad Groups in the account
// @route    GET /api/google-ads/list-ad-groups
exports.listAdGroups = async (req, res) => {
    try {
        console.log("--- Starting Ad Group Fetch ---");

        const user = userStore[DEMO_USER_ID];
        // Ensure CID has no dashes (Google Ads API requirement)
        const rawCID = req.headers['x-customer-id'];
        if (!rawCID) return res.status(400).json({ error: "Missing Customer ID header" });
        const CID = rawCID.replace(/-/g, "");

        if (!user?.refreshToken) {
            return res.status(401).json({ error: "Unauthorized: No refresh token found" });
        }

        const token = await getAccessToken(user.refreshToken);
        const headers = adsHeaders(token);

        // GAQL Query: 
        // 1. Removed trailing comma after ad_group.type
        // 2. Ensuring valid fields for v22
        const query = `
            SELECT 
                ad_group.id, 
                ad_group.name, 
                ad_group.status, 
                campaign.name,
                ad_group.type
            FROM ad_group
        `;

        const response = await axios.post(
            `https://googleads.googleapis.com/v22/customers/${CID}/googleAds:search`,
            { query },
            { headers }
        );

        // Mapping response data
        const adGroups = response.data.results?.map(row => ({
            id: row.adGroup.id,
            name: row.adGroup.name,
            status: row.adGroup.status,
            campaignName: row.campaign.name,
            type: row.adGroup.type
        })) || [];

        console.log(`--- Successfully fetched ${adGroups.length} Ad Groups ---`);

        res.json({ ok: true, adGroups });

    } catch (err) {
        // IMPROVED ERROR LOGGING
        if (err.response) {
            // Google responded with an error (400, 401, 403, etc.)
            console.error("Google API Error Data:", JSON.stringify(err.response.data, null, 2));
            res.status(err.response.status).json({ 
                error: "Google API Error", 
                details: err.response.data 
            });
        } else if (err.request) {
            // Request was made but no response received
            console.error("No response received from Google Ads API. Check network/URL.");
            res.status(503).json({ error: "Service Unavailable: No response from Google" });
        } else {
            // Something went wrong setting up the request
            console.error("Request Setup Error:", err.message);
            res.status(500).json({ error: err.message });
        }
    }
};


// @desc    Create a new Responsive Search Ad under a specific Ad Group
// @route   POST /api/google-ads/create-ad
exports.createAd = async (req, res) => {
    try {
        const user = userStore[DEMO_USER_ID];
        const { 
            adGroupId, 
            finalUrl, 
            headlines,   // Array of strings: ["Headline 1", "Headline 2", ...]
            descriptions, // Array of strings: ["Desc 1", "Desc 2"]
            adName       // Internal name for the ad
        } = req.body;
        
        const CID = req.headers['x-customer-id'] || process.env.TEST_CUSTOMER_ID;
        
        if (!user?.refreshToken) return res.status(401).json({ error: "🔐 OAuth login required" });

        const token = await getAccessToken(user.refreshToken);
        const headers = adsHeaders(token);

        // Format headlines and descriptions for the API
        const formattedHeadlines = headlines.map(text => ({ text }));
        const formattedDescriptions = descriptions.map(text => ({ text }));

        const mutateOperations = [
            {
                adGroupAdOperation: {
                    create: {
                        // Link to the parent Ad Group
                        adGroup: `customers/${CID}/adGroups/${adGroupId}`,
                        status: "PAUSED",
                        ad: {
                            name: adName, // Internal label
                            finalUrls: [finalUrl],
                            responsiveSearchAd: {
                                headlines: formattedHeadlines,
                                descriptions: formattedDescriptions
                            }
                        }
                    }
                }
            }
        ];

        const response = await axios.post(
            `https://googleads.googleapis.com/v22/customers/${CID}/googleAds:mutate`,
            { mutateOperations },
            { headers }
        );

        res.json({ ok: true, data: response.data });
    } catch (err) {
        console.error("❌ AD CREATE ERROR:", err.response?.data || err.message);
        res.status(500).json(err.response?.data || err.message);
    }
};


// const axios = require('axios');
// const { userStore, DEMO_USER_ID } = require('../store');
// const { getAccessToken, adsHeaders, searchGoogleAds } = require('../services/googleAdsService');
// exports.createTestCampaign = async (req, res) => {
//   try {
//     const { campaignName, dailyBudgetMicros, customerId } = req.body;
//     const user = userStore[DEMO_USER_ID];
//     const token = await getAccessToken(user.refreshToken);

//     const CID = customerId.replace(/-/g, "");
    
//     // 1. Define the temporary ID for the budget
//     const tempBudgetId = `customers/${CID}/campaignBudgets/-1`;

//     // 2. Construct the array carefully
//     const operations = [
//       {
//         campaignBudgetOperation: {
//           create: {
//             resourceName: tempBudgetId,
//             name: `${campaignName} Budget ${Date.now()}`,
//             amountMicros: dailyBudgetMicros,
//             deliveryMethod: "STANDARD"
//           }
//         }
//       },
//       {
//         campaignOperation: {
//           create: {
//             name: campaignName,
//             campaignBudget: tempBudgetId,
//             advertisingChannelType: "SEARCH",
//             status: "PAUSED",
//             manualCpc: {}, 
//             containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING" 
//           }
//         }
//       }
//     ];

//     // 3. LOG THE BODY TO BE SURE IT'S NOT EMPTY
//     console.log("📦 Sending operations count:", operations.length);

//     // 4. THE CALL: Use camelCase 'mutateOperations'
//     const response = await axios.post(
//       `https://googleads.googleapis.com/v18/customers/${CID}/googleAds:mutate`,
//       { mutateOperations: operations }, // MUST BE mutateOperations
//       { headers: adsHeaders(token, CID) }
//     );

//     res.json({ ok: true, googleResponse: response.data });

//   } catch (err) {
//     console.error("❌ ERROR DETAILS:", JSON.stringify(err.response?.data || err.message, null, 2));
//     res.status(400).json(err.response?.data || err.message);
//   }
// };

// exports.listCampaigns = async (req, res) => {
//     try {
//         const user = userStore[DEMO_USER_ID];
//         const customerId = req.headers['x-customer-id']; // Get from custom header

//         if (!user?.refreshToken) return res.status(401).json({ error: "🔐 OAuth login required" });
//         if (!customerId) return res.status(400).json({ error: "Customer ID is required" });

//         const token = await getAccessToken(user.refreshToken);
//         const query = `SELECT campaign.id, campaign.name, campaign.status FROM campaign WHERE campaign.status != 'REMOVED'`;

//         const data = await searchGoogleAds(customerId.replace(/-/g, ""), query, token);
        
//         const campaigns = data.results?.map(row => ({
//             id: row.campaign.id,
//             name: row.campaign.name,
//             status: row.campaign.status
//         })) || [];

//         res.json({ ok: true, campaigns });
//     } catch (err) {
//         res.status(500).json(err.response?.data || err.message);
//     }
// };