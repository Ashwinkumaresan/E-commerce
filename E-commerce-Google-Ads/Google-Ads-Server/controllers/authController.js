const axios = require('axios');
const { userStore, DEMO_USER_ID } = require('../store');

// Use exports.NAME so it matches the router
exports.getMe = (req, res) => {
    res.json({
        userId: DEMO_USER_ID,
        connected: !!userStore[DEMO_USER_ID]?.refreshToken,
    });
};

exports.startAuth = (req, res) => {
    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/adwords',
        access_type: 'offline',
        prompt: 'consent'
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

exports.callback = async (req, res) => {
    try {
        const code = req.query.code;
        if (!code) return res.status(400).send("⚠️ Missing OAuth Code");

        const tokenRes = await axios.post("https://oauth2.googleapis.com/token",
            new URLSearchParams({
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: process.env.GOOGLE_REDIRECT_URI,
                grant_type: "authorization_code"
            }).toString(),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );

        userStore[DEMO_USER_ID] = { refreshToken: tokenRes.data.refresh_token };
        console.log("🔐 OAuth success stored in userStore");
        res.redirect("http://localhost:5173/");
    } catch (err) {
        res.status(500).json(err.response?.data || err.message);
    }
};