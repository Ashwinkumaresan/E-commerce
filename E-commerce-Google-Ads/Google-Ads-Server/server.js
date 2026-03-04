// require('dotenv').config();
// const express = require('express');
// const axios = require('axios');
// const cors = require('cors');

// const app = express();
// app.use(express.json());
// app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// // ================= STORE =================
// const userStore = {};
// const DEMO_USER_ID = 'user-1';

// // ================= HELPERS =================
// function adsHeaders(accessToken) {
//   return {
//     Authorization: `Bearer ${accessToken}`,
//     "developer-token": process.env.GOOGLE_DEVELOPER_TOKEN, 
//     "login-customer-id": process.env.MANAGER_ID,           
//     "Content-Type": "application/json",
//   };
// }

// // ================= OAUTH & STATUS (Unchanged) =================
// app.get('/api/me', (req, res) => {
//   res.json({
//     userId: DEMO_USER_ID,
//     connected: !!userStore[DEMO_USER_ID]?.refreshToken,
//     testCustomerId: process.env.TEST_CUSTOMER_ID,
//     managerId: process.env.MANAGER_ID
//   });
// });

// app.get('/auth/google-ads/start', (req, res) => {
//   const params = new URLSearchParams({
//     client_id: process.env.GOOGLE_CLIENT_ID,
//     redirect_uri: process.env.GOOGLE_REDIRECT_URI,
//     response_type: 'code',
//     scope: 'https://www.googleapis.com/auth/adwords',
//     access_type: 'offline',
//     prompt: 'consent'
//   });
//   res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
// });

// app.get('/auth/google-ads/callback', async (req, res) => {
//   try {
//     const code = req.query.code;
//     if (!code) return res.status(400).send("⚠️ Missing OAuth Code");
//     const tokenRes = await axios.post("https://oauth2.googleapis.com/token",
//       new URLSearchParams({
//         code,
//         client_id: process.env.GOOGLE_CLIENT_ID,
//         client_secret: process.env.GOOGLE_CLIENT_SECRET,
//         redirect_uri: process.env.GOOGLE_REDIRECT_URI,
//         grant_type: "authorization_code"
//       }).toString(),
//       { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
//     );
//     userStore[DEMO_USER_ID] = { refreshToken: tokenRes.data.refresh_token };
//     console.log("🔐 OAuth success - Logged in with a26235910@gmail.com");
//     res.redirect("http://localhost:5173/");
//   } catch (err) {
//     res.status(500).json(err.response?.data || err.message);
//   }
// });

// async function getAccessToken(refreshToken) {
//   const res = await axios.post("https://oauth2.googleapis.com/token",
//     new URLSearchParams({
//       client_id: process.env.GOOGLE_CLIENT_ID,
//       client_secret: process.env.GOOGLE_CLIENT_SECRET,
//       refresh_token: refreshToken,
//       grant_type: "refresh_token"
//     }),
//     { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
//   );
//   return res.data.access_token;
// }

// // ================= CREATE TEST CAMPAIGN =================
// app.post('/api/google-ads/create-test-campaign', async (req, res) => {
//   try {
//     const user = userStore[DEMO_USER_ID];
//     if (!user?.refreshToken) return res.status(401).json({ error: "🔐 OAuth login required" });

//     const { campaignName, dailyBudgetMicros } = req.body;
//     const token = await getAccessToken(user.refreshToken);
//     const headers = adsHeaders(token);
    
//     const CID = process.env.TEST_CUSTOMER_ID; 
//     const tempBudgetId = `customers/${CID}/campaignBudgets/-1`; 

//     const mutateOperations = [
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
//             // FIXED: Using the required Enum String instead of boolean
//             containsEuPoliticalAdvertising: "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING" 
//           }
//         }
//       }
//     ];

//     const response = await axios.post(
//       `https://googleads.googleapis.com/v22/customers/${CID}/googleAds:mutate?`,
//       { mutateOperations },
//       { headers }
//     );

//     res.json({ ok: true, googleResponse: response.data });
//   } catch (err) {
//     console.dir(err.response?.data || err, { depth: null });
//     res.status(err.response?.status || 500).json(err.response?.data || err.message);
//   }
// });

// app.listen(4000, () => console.log(`🚀 SERVER RUNNING → http://localhost:4000`));




// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const authRoutes = require('./routes/authRoutes');
// const adsRoutes = require('./routes/adsRoutes');

// const app = express();

// app.use(express.json());
// app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// // Load Modular Routes
// app.use(authRoutes);
// app.use(adsRoutes);

// const PORT = process.env.PORT || 4000;
// app.listen(PORT, () => console.log(`🚀 SERVER RUNNING → http://localhost:${PORT}`));


require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const adsRoutes = require('./routes/adsRoutes');

const app = express();

app.use(express.json());

// --- UPDATED CORS ---
app.use(cors({ 
    origin: ['http://localhost:5173', 'http://localhost:8000', 'http://127.0.0.1:8000'], 
    credentials: true 
}));

// Load Modular Routes
app.use(authRoutes);
app.use(adsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 SERVER RUNNING → http://localhost:${PORT}`));