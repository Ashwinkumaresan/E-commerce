const axios = require('axios');

const getAccessToken = async (refreshToken) => {
    const res = await axios.post("https://oauth2.googleapis.com/token",
        new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            refresh_token: refreshToken,
            grant_type: "refresh_token"
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    return res.data.access_token;
};

const adsHeaders = (accessToken) => ({
    Authorization: `Bearer ${accessToken}`,
    "developer-token": process.env.GOOGLE_DEVELOPER_TOKEN,
    "login-customer-id": process.env.MANAGER_ID,
    "Content-Type": "application/json",
});


// ... existing getAccessToken and adsHeaders code ...

const searchGoogleAds = async (customerId, query, accessToken) => {
    const headers = adsHeaders(accessToken);
    const response = await axios.post(
        `https://googleads.googleapis.com/v22/customers/${customerId}/googleAds:search`,
        { query },
        { headers }
    );
    return response.data;
};

module.exports = { getAccessToken, adsHeaders, searchGoogleAds };

