



// import { useEffect, useState } from 'react';
// import axios from 'axios';

// const API_BASE = 'http://localhost:4000';

// function App() {
//   const [view, setView] = useState('create'); // 'create', 'list', or 'settings'
//   const [connected, setConnected] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [campaigns, setCampaigns] = useState([]);

//   // Manual Customer ID (Persistent via localStorage)
//   const [manualCid, setManualCid] = useState(localStorage.getItem('googleAdsCid') || '');

//   // Campaign Form State
//   const [campaignName, setCampaignName] = useState('');
//   const [dailyBudget, setDailyBudget] = useState(100);
//   const [finalUrl, setFinalUrl] = useState('https://example.com');
//   const [headline1, setHeadline1] = useState('Shop Now');
//   const [headline2, setHeadline2] = useState('Best Products');
//   const [description1, setDescription1] = useState('Great offers available today');

//   useEffect(() => {
//     fetchStatus();
//   }, []);

//   // Sync Customer ID to LocalStorage whenever it changes
//   useEffect(() => {
//     localStorage.setItem('googleAdsCid', manualCid);
//   }, [manualCid]);

//   // Fetch Campaign List when clicking the list tab
//   useEffect(() => {
//     if (view === 'list' && connected && manualCid) {
//       fetchCampaigns();
//     }
//   }, [view, connected]);

//   const fetchStatus = async () => {
//     try {
//       const res = await axios.get(`${API_BASE}/api/me`);
//       setConnected(res.data.connected);
//     } catch (err) {
//       console.error("Failed to fetch connection status");
//     }
//   };

//   const fetchCampaigns = async () => {
//     if (!manualCid) return;
//     setIsLoading(true);
//     try {
//       const res = await axios.get(`${API_BASE}/api/google-ads/list-campaigns`, {
//         headers: { 'x-customer-id': manualCid }
//       });
//       setCampaigns(res.data.campaigns || []);
//     } catch (err) {
//       alert("Error fetching campaigns. Check your Customer ID.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const connectGoogleAds = () => {
//     window.location.href = `${API_BASE}/auth/google-ads/start`;
//   };

//   const createCampaign = async () => {
//     if (!connected) return alert('❌ Please connect your account in Settings.');
//     if (!manualCid) return alert('❌ Please enter a Customer ID in Settings.');

//     setIsLoading(true);
//     try {
//       await axios.post(`${API_BASE}/api/google-ads/create-test-campaign`, {
//         campaignName,
//         dailyBudgetMicros: Number(dailyBudget) * 1_000_000,
//         customerId: manualCid,
//         finalUrl, headline1, headline2, description1,
//       });
//       alert('🎉 Campaign created successfully!');
//       setView('list');
//     } catch (err) {
//       alert('❌ Creation failed. Check your API settings and Customer ID.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // --- Styles ---
//   const styles = {
//     layout: { display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: '"Inter", sans-serif' },
//     sidebar: { width: '260px', backgroundColor: '#fff', borderRight: '1px solid #eee', display: 'flex', flexDirection: 'column', padding: '30px 0', position: 'fixed', height: '100vh' },
//     main: { flex: 1, marginLeft: '260px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
//     navItem: (active) => ({
//       padding: '14px 24px',
//       cursor: 'pointer',
//       fontSize: '15px',
//       fontWeight: '600',
//       color: active ? '#000' : '#555',
//       backgroundColor: active ? '#fff5f5' : 'transparent',
//       borderLeft: active ? '4px solid #000' : '4px solid transparent',
//       transition: '0.2s',
//       marginBottom: '5px'
//     }),
//     card: { backgroundColor: '#fff', width: '100%', maxWidth: '800px', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderTop: '6px solid #000' },
//     inputGroup: { marginBottom: '20px' },
//     label: { display: 'block', fontSize: '13px', color: '#666', fontWeight: '700', marginBottom: '8px' },
//     input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e0e0e0', fontSize: '14px', boxSizing: 'border-box' },
//     btnPrimary: { backgroundColor: '#000', color: '#fff', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', width: '100%', marginTop: '10px' },
//     table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px' },
//     th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #eee', color: '#888', fontSize: '12px', textTransform: 'uppercase' },
//     td: { padding: '12px', borderBottom: '1px solid #eee', fontSize: '14px' },
//     badge: (isOk) => ({ padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isOk ? '#e8f5e9' : '#ffebee', color: isOk ? '#2e7d32' : '#c62828' })
//   };

//   return (
//     <div style={styles.layout}>
//       {/* SIDEBAR NAVIGATION */}
//       <aside style={styles.sidebar}>
//         <div style={{ padding: '0 24px', marginBottom: '40px' }}>
//           <h1 style={{ color: '#000', margin: 0, fontSize: '24px', fontWeight: '900' }}>RED CONSOLE</h1>
//           <p style={{ fontSize: '10px', color: '#aaa', letterSpacing: '1px' }}>ADS MANAGER v1.0</p>
//         </div>

//         <div style={styles.navItem(view === 'create')} onClick={() => setView('create')}>➕ Create Campaign</div>
//         <div style={styles.navItem(view === 'list')} onClick={() => setView('list')}>📊 Campaign List</div>
//         <div style={styles.navItem(view === 'settings')} onClick={() => setView('settings')}>⚙️ Settings</div>
//       </aside>

//       {/* MAIN CONTENT AREA */}
//       <main style={styles.main}>

//         {/* CREATE VIEW */}
//         {view === 'create' && (
//           <div style={styles.card}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
//               <h2 style={{ margin: 0 }}>Create New Campaign</h2>
//               <span style={styles.badge(connected && manualCid)}>{connected && manualCid ? 'System Ready' : 'Setup Required'}</span>
//             </div>

//             <div style={{ opacity: connected && manualCid ? 1 : 0.4, pointerEvents: connected && manualCid ? 'auto' : 'none' }}>
//               <div style={styles.inputGroup}>
//                 <label style={styles.label}>Campaign Name</label>
//                 <input style={styles.input} value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="Summer 2025 Search Ads" />
//               </div>

//               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>Daily Budget ($)</label>
//                   <input style={styles.input} type="number" value={dailyBudget} onChange={e => setDailyBudget(e.target.value)} />
//                 </div>
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>Final URL</label>
//                   <input style={styles.input} value={finalUrl} onChange={e => setFinalUrl(e.target.value)} />
//                 </div>
//               </div>

//               <div style={styles.inputGroup}>
//                 <label style={styles.label}>Headlines</label>
//                 <input style={{ ...styles.input, marginBottom: '10px' }} value={headline1} onChange={e => setHeadline1(e.target.value)} placeholder="Headline 1" />
//                 <input style={styles.input} value={headline2} onChange={e => setHeadline2(e.target.value)} placeholder="Headline 2" />
//               </div>

//               <div style={styles.inputGroup}>
//                 <label style={styles.label}>Description</label>
//                 <textarea style={{ ...styles.input, height: '100px', resize: 'none' }} value={description1} onChange={e => setDescription1(e.target.value)} />
//               </div>

//               <button style={styles.btnPrimary} onClick={createCampaign} disabled={isLoading}>
//                 {isLoading ? 'Creating Campaign...' : '🚀 Launch Campaign'}
//               </button>
//             </div>

//             {(!connected || !manualCid) && (
//               <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff9db', borderRadius: '8px', border: '1px solid #ffe066', color: '#856404', fontSize: '14px' }}>
//                 ⚠️ <strong>Almost there!</strong> Please go to <strong>Settings</strong> to { !connected ? 'connect Google Ads' : 'enter your Customer ID' }.
//               </div>
//             )}
//           </div>
//         )}

//         {/* LIST VIEW */}
//         {view === 'list' && (
//           <div style={styles.card}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
//               <h2 style={{ margin: 0 }}>Active Campaigns</h2>
//               <button onClick={fetchCampaigns} style={{ backgroundColor: '#f8f9fa', border: '1px solid #ddd', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>🔄 Refresh</button>
//             </div>

//             {isLoading ? (
//               <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>Fetching campaigns...</div>
//             ) : campaigns.length > 0 ? (
//               <table style={styles.table}>
//                 <thead>
//                   <tr>
//                     <th style={styles.th}>ID</th>
//                     <th style={styles.th}>Name</th>
//                     <th style={styles.th}>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {campaigns.map((c) => (
//                     <tr key={c.id}>
//                       <td style={styles.td}>{c.id}</td>
//                       <td style={styles.td}><strong>{c.name}</strong></td>
//                       <td style={styles.td}><span style={styles.badge(c.status === 'ENABLED')}>{c.status}</span></td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             ) : (
//               <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
//                 {connected ? "No campaigns found for this ID." : "Connect in settings to view campaigns."}
//               </div>
//             )}
//           </div>
//         )}

//         {/* SETTINGS VIEW */}
//         {view === 'settings' && (
//           <div style={styles.card}>
//             <h2 style={{ marginBottom: '30px' }}>Configuration</h2>

//             <div style={{ padding: '20px', backgroundColor: '#fdfdfd', borderRadius: '12px', border: '1px solid #eee', marginBottom: '30px' }}>
//               <label style={styles.label}>1. Authentication</label>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '10px' }}>
//                 <span style={styles.badge(connected)}>{connected ? '● AUTHENTICATED' : '● DISCONNECTED'}</span>
//                 {!connected && (
//                   <button 
//                     style={{ ...styles.btnPrimary, width: 'auto', padding: '10px 20px', margin: 0, fontSize: '13px' }} 
//                     onClick={connectGoogleAds}
//                   >
//                     Connect Google Ads
//                   </button>
//                 )}
//               </div>
//             </div>

//             <div style={{ padding: '20px', backgroundColor: '#fdfdfd', borderRadius: '12px', border: '1px solid #eee' }}>
//               <label style={styles.label}>2. Target Account ID</label>
//               <input 
//                 style={{ ...styles.input, marginTop: '10px', fontSize: '18px', fontWeight: 'bold', color: '#000' }} 
//                 placeholder="000-000-0000" 
//                 value={manualCid} 
//                 onChange={(e) => setManualCid(e.target.value)} 
//               />
//               <p style={{ fontSize: '11px', color: '#999', marginTop: '10px' }}>
//                 Enter your Google Ads 10-digit Customer ID. This value is saved locally in your browser.
//               </p>
//             </div>
//           </div>
//         )}

//       </main>
//     </div>
//   );
// }

// export default App;
import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:4000';

function App() {
  // --- Navigation & Global State ---
  const [view, setView] = useState('create');
  const [connected, setConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [manualCid, setManualCid] = useState(localStorage.getItem('googleAdsCid') || '');

  // --- Data Lists ---
  const [campaigns, setCampaigns] = useState([]);
  const [adGroups, setAdGroups] = useState([]);
  const [ads, setAds] = useState([]);

  // --- Form States: Campaigns ---
  const [campaignName, setCampaignName] = useState('');
  const [dailyBudget, setDailyBudget] = useState(100);
  const [finalUrl, setFinalUrl] = useState('https://example.com');
  const [headline1, setHeadline1] = useState('Shop Now');
  const [headline2, setHeadline2] = useState('Best Products');
  const [description1, setDescription1] = useState('Great offers available today');

  // --- Form States: Ad Groups ---
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [adGroupName, setAdGroupName] = useState('');

  // --- Form States: Individual Ads ---
  const [selectedAdGroupId, setSelectedAdGroupId] = useState('');
  const [adName, setAdName] = useState('');
  const [adHeadlines, setAdHeadlines] = useState(['', '', '']);
  const [adDescriptions, setAdDescriptions] = useState(['', '']);

  // --- AI Chat State ---
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [sessionId] = useState(() => {
    let id = localStorage.getItem('aiSessionId');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('aiSessionId', id);
    }
    return id;
  });

  // --- Lifecycle Effects ---
  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    localStorage.setItem('googleAdsCid', manualCid);
  }, [manualCid]);

  useEffect(() => {
    if (connected && manualCid) {
      if (view === 'list' || view === 'create-group') fetchCampaigns();
      if (view === 'ad-groups-list' || view === 'create-ad') fetchAdGroups();
      if (view === 'ads-list') fetchAds();
    }
  }, [view, connected, manualCid]);

  // --- API Functions ---
  const fetchStatus = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/me`);
      setConnected(res.data.connected);
    } catch (err) { console.error("Status fetch failed"); }
  };

  const fetchCampaigns = async () => {
    if (!manualCid) return;
    setIsLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/google-ads/list-campaigns`, {
        headers: { 'x-customer-id': manualCid }
      });
      setCampaigns(res.data.campaigns || []);
    } catch (err) { console.error("Fetch Campaigns Error"); }
    finally { setIsLoading(false); }
  };

  const fetchAdGroups = async () => {
    if (!manualCid) return;
    setIsLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/google-ads/list-ad-groups`, {
        headers: { 'x-customer-id': manualCid }
      });
      setAdGroups(res.data.adGroups || []);
    } catch (err) { console.error("Fetch Ad Groups Error"); }
    finally { setIsLoading(false); }
  };

  const fetchAds = async () => {
    if (!manualCid) return;
    setIsLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/google-ads/list-ads`, {
        headers: { 'x-customer-id': manualCid }
      });
      setAds(res.data.ads || []);
    } catch (err) { console.error("Fetch Ads Error"); }
    finally { setIsLoading(false); }
  };

  const createCampaign = async () => {
    if (!connected || !manualCid) return alert('❌ Error: Complete Settings First (OAuth + CID)');
    setIsLoading(true);
    try {
      await axios.post(`${API_BASE}/api/google-ads/create-test-campaign`, {
        campaignName,
        dailyBudgetMicros: Number(dailyBudget) * 1_000_000,
        finalUrl, headline1, headline2, description1
      }, { headers: { 'x-customer-id': manualCid } });
      alert('🎉 Campaign created successfully!');
      setView('list');
    } catch (err) { alert('❌ Creation failed.'); }
    finally { setIsLoading(false); }
  };

  const createAdGroup = async () => {
    if (!selectedCampaignId) return alert("Select a campaign first");
    setIsLoading(true);
    try {
      await axios.post(`${API_BASE}/api/google-ads/create-ad-group`,
        { campaignId: selectedCampaignId, adGroupName },
        { headers: { 'x-customer-id': manualCid } }
      );
      alert('🎉 Ad Group created!');
      setView('ad-groups-list');
    } catch (err) { alert('❌ Failed to create Ad Group'); }
    finally { setIsLoading(false); }
  };

  const createAd = async () => {
    if (!selectedAdGroupId) return alert("Select an Ad Group first");
    setIsLoading(true);
    try {
      await axios.post(`${API_BASE}/api/google-ads/create-ad`, {
        adGroupId: selectedAdGroupId,
        adName,
        finalUrl,
        headlines: adHeadlines,
        descriptions: adDescriptions
      }, { headers: { 'x-customer-id': manualCid } });
      alert('🎯 Ad created successfully!');
      setView('ads-list');
    } catch (err) { alert('❌ Failed to create Ad'); }
    finally { setIsLoading(false); }
  };

  const connectGoogleAds = () => window.location.href = `${API_BASE}/auth/google-ads/start`;

  const sendMessage = async () => {
    if (!chatInput.trim() || !manualCid) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMessage]);
    setChatLoading(true);

    try {
      const res = await axios.post('http://localhost:8000/chat', {
        session_id: sessionId,
        message: chatInput,
        customer_id: manualCid
      });

      const aiMessage = {
        role: 'assistant',
        content: res.data.message || '',
        data: res.data
      };

      setChatMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Error connecting to AI service'
      }]);
    }

    setChatInput('');
    setChatLoading(false);
  };

  // --- Styles ---
  const styles = {
    layout: { display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: '"Inter", sans-serif' },
    sidebar: { width: '260px', backgroundColor: '#fff', borderRight: '1px solid #eee', display: 'flex', flexDirection: 'column', padding: '30px 0', position: 'fixed', height: '100vh' },
    main: { flex: 1, marginLeft: '260px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    navItem: (active) => ({
      padding: '14px 24px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
      color: active ? '#000' : '#555', backgroundColor: active ? '#fff5f5' : 'transparent',
      borderLeft: active ? '4px solid #000' : '4px solid transparent', transition: '0.2s', marginBottom: '5px'
    }),
    card: { backgroundColor: '#fff', width: '100%', maxWidth: '800px', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderTop: '6px solid #000' },
    inputGroup: { marginBottom: '20px' },
    label: { display: 'block', fontSize: '13px', color: '#666', fontWeight: '700', marginBottom: '8px' },
    input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e0e0e0', fontSize: '14px', boxSizing: 'border-box' },
    btnPrimary: { backgroundColor: '#000', color: '#fff', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', width: '100%', marginTop: '10px' },
    disabledBtn: { backgroundColor: '#ccc', cursor: 'not-allowed' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px' },
    th: { textAlign: 'left', padding: '12px', borderBottom: '2px solid #eee', color: '#888', fontSize: '11px', textTransform: 'uppercase' },
    td: { padding: '12px', borderBottom: '1px solid #eee', fontSize: '13px' },
    badge: (isOk) => ({ padding: '4px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: 'bold', backgroundColor: isOk ? '#e8f5e9' : '#ffebee', color: isOk ? '#2e7d32' : '#c62828' })
  };

  const isConfigured = connected && manualCid;

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={{ padding: '0 24px', marginBottom: '40px' }}>
          <h1 style={{ color: '#000', margin: 0, fontSize: '24px', fontWeight: '900' }}>ADs Console</h1>
          <p style={{ fontSize: '10px', color: '#aaa', letterSpacing: '1px' }}>ADS MANAGER v1.0</p>
        </div>
        <div style={styles.navItem(view === 'create')} onClick={() => setView('create')}>➕ Create Campaign</div>
        <div style={styles.navItem(view === 'create-group')} onClick={() => setView('create-group')}>📁 Create Ad Group</div>
        <div style={styles.navItem(view === 'create-ad')} onClick={() => setView('create-ad')}>🎯 Create Ad</div>
        <div style={styles.navItem(view === 'list')} onClick={() => setView('list')}>📊 Campaigns</div>
        <div style={styles.navItem(view === 'ad-groups-list')} onClick={() => setView('ad-groups-list')}>📁 Ad Groups</div>
        <div style={styles.navItem(view === 'ads-list')} onClick={() => setView('ads-list')}>🎯 Ads List</div>
        <div style={styles.navItem(view === 'settings')} onClick={() => setView('settings')}>⚙️ Settings</div>
        <div style={styles.navItem(view === 'AI Chat')} onClick={() => setView('ai')}>🤖 AI Chat</div>
      </aside>

      <main style={styles.main}>

        {/* VIEW: CREATE CAMPAIGN */}
        {view === 'create' && (
          <div style={styles.card}>
            <h2>Create New Campaign</h2>
            {!isConfigured && <p style={{ color: 'red', fontSize: '12px' }}>⚠️ Please complete OAuth and enter Customer ID in Settings to enable creation.</p>}
            <div style={{ opacity: isConfigured ? 1 : 0.4, pointerEvents: isConfigured ? 'auto' : 'none' }}>
              <div style={styles.inputGroup}><label style={styles.label}>Campaign Name</label><input style={styles.input} value={campaignName} onChange={e => setCampaignName(e.target.value)} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={styles.inputGroup}><label style={styles.label}>Budget ($)</label><input style={styles.input} type="number" value={dailyBudget} onChange={e => setDailyBudget(e.target.value)} /></div>
                <div style={styles.inputGroup}><label style={styles.label}>Final URL</label><input style={styles.input} value={finalUrl} onChange={e => setFinalUrl(e.target.value)} /></div>
              </div>
              <button style={{ ...styles.btnPrimary, ...(isConfigured ? {} : styles.disabledBtn) }} onClick={createCampaign} disabled={isLoading || !isConfigured}>
                {isLoading ? 'Launching...' : '🚀 Launch Campaign'}
              </button>
            </div>
          </div>
        )}

        {/* VIEW: CREATE AD GROUP */}
        {view === 'create-group' && (
          <div style={styles.card}>
            <h2>Create Ad Group</h2>
            <div style={{ opacity: isConfigured ? 1 : 0.4, pointerEvents: isConfigured ? 'auto' : 'none' }}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>1. Select Parent Campaign</label>
                <select style={styles.input} value={selectedCampaignId} onChange={(e) => setSelectedCampaignId(e.target.value)}>
                  <option value="">-- Choose Campaign --</option>
                  {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={styles.inputGroup}><label style={styles.label}>2. Ad Group Name</label><input style={styles.input} value={adGroupName} onChange={e => setAdGroupName(e.target.value)} /></div>
              <button style={{ ...styles.btnPrimary, ...(isConfigured ? {} : styles.disabledBtn) }} onClick={createAdGroup} disabled={isLoading || !isConfigured}>
                {isLoading ? 'Creating...' : 'Confirm Ad Group'}
              </button>
            </div>
          </div>
        )}

        {/* VIEW: CREATE AD */}
        {view === 'create-ad' && (
          <div style={styles.card}>
            <h2>Create Responsive Search Ad</h2>
            <div style={{ opacity: isConfigured ? 1 : 0.4, pointerEvents: isConfigured ? 'auto' : 'none' }}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>1. Select Ad Group</label>
                <select style={styles.input} value={selectedAdGroupId} onChange={(e) => setSelectedAdGroupId(e.target.value)}>
                  <option value="">-- Choose Ad Group --</option>
                  {adGroups.map(g => <option key={g.id} value={g.id}>{g.name} ({g.campaignName})</option>)}
                </select>
              </div>
              <div style={styles.inputGroup}><label style={styles.label}>2. Internal Ad Name</label><input style={styles.input} value={adName} onChange={e => setAdName(e.target.value)} /></div>

              <label style={styles.label}>3. Headlines (Min 3)</label>
              {adHeadlines.map((h, i) => (
                <input key={i} style={{ ...styles.input, marginBottom: '8px' }} value={h} maxLength={30} placeholder={`Headline ${i + 1}`} onChange={e => {
                  const next = [...adHeadlines]; next[i] = e.target.value; setAdHeadlines(next);
                }} />
              ))}

              <label style={styles.label}>4. Descriptions (Min 2)</label>
              {adDescriptions.map((d, i) => (
                <textarea key={i} style={{ ...styles.input, marginBottom: '8px', height: '60px' }} value={d} maxLength={90} placeholder={`Description ${i + 1}`} onChange={e => {
                  const next = [...adDescriptions]; next[i] = e.target.value; setAdDescriptions(next);
                }} />
              ))}
              <button style={{ ...styles.btnPrimary, ...(isConfigured ? {} : styles.disabledBtn) }} onClick={createAd} disabled={isLoading || !isConfigured}>
                🚀 Create Ad
              </button>
            </div>
          </div>
        )}

        {/* VIEW: CAMPAIGN LIST */}
        {view === 'list' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Campaigns</h2>
              <button onClick={fetchCampaigns} style={{ cursor: 'pointer', background: 'none', border: '1px solid #ddd', borderRadius: '4px', padding: '5px 10px' }}>🔄 Refresh</button>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Campaign Name</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td style={styles.td}>{c.id}</td>
                    <td style={styles.td}><strong>{c.name}</strong></td>
                    <td style={styles.td}><span style={styles.badge(c.status === 'ENABLED' || c.status === 'PAUSED')}>{c.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW: AD GROUPS LIST */}
        {view === 'ad-groups-list' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Ad Groups</h2>
              <button onClick={fetchAdGroups} style={{ cursor: 'pointer', background: 'none', border: '1px solid #ddd', borderRadius: '4px', padding: '5px 10px' }}>🔄 Refresh</button>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Ad Group Name</th>
                  <th style={styles.th}>Parent Campaign</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {adGroups.map(g => (
                  <tr key={g.id}>
                    <td style={styles.td}>{g.id}</td>
                    <td style={styles.td}><strong>{g.name}</strong></td>
                    <td style={styles.td}><span style={{ color: '#666', fontSize: '12px' }}>{g.campaignName}</span></td>
                    <td style={styles.td}><code style={{ fontSize: '11px', background: '#f0f0f0', padding: '2px 4px' }}>{g.type}</code></td>
                    <td style={styles.td}><span style={styles.badge(g.status === 'ENABLED')}>{g.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW: INDIVIDUAL ADS LIST */}
        {view === 'ads-list' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2>Individual Ads</h2>
              <button onClick={fetchAds} style={{ cursor: 'pointer', background: 'none', border: '1px solid #ddd', borderRadius: '4px', padding: '5px 10px' }}>🔄 Refresh</button>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Ad ID</th>
                  <th style={styles.th}>Internal Name</th>
                  <th style={styles.th}>Format</th>
                  <th style={styles.th}>Campaign / Group</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {ads.map(ad => (
                  <tr key={ad.id}>
                    <td style={styles.td}>{ad.id}</td>
                    <td style={styles.td}><strong>{ad.name || 'Unnamed Ad'}</strong></td>
                    <td style={styles.td}><code style={{ fontSize: '11px' }}>{ad.type}</code></td>
                    <td style={styles.td}>
                      <div style={{ fontSize: '11px', color: '#666' }}>{ad.campaign}</div>
                      <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{ad.adGroup}</div>
                    </td>
                    <td style={styles.td}><span style={styles.badge(ad.status === 'ENABLED')}>{ad.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW: SETTINGS */}
        {view === 'settings' && (
          <div style={styles.card}>
            <h2>Configuration</h2>
            <div style={styles.inputGroup}>
              <label style={styles.label}>OAuth Status</label>
              <span style={styles.badge(connected)}>{connected ? 'CONNECTED' : 'NOT CONNECTED'}</span>
              {!connected && <button onClick={connectGoogleAds} style={{ ...styles.btnPrimary, width: 'auto', padding: '10px 20px', marginLeft: '10px' }}>Connect Account</button>}
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Google Ads Customer ID</label>
              <input style={styles.input} value={manualCid} onChange={e => setManualCid(e.target.value)} placeholder="000-000-0000" />
            </div>
          </div>
        )}

        {view === 'ai' && (
          <div style={{ ...styles.card, height: '80vh', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ marginBottom: '20px' }}>🤖 AI Ads Assistant</h2>

            {!isConfigured && (
              <p style={{ color: 'red', fontSize: '12px' }}>
                ⚠️ Please complete OAuth and enter Customer ID in Settings.
              </p>
            )}

            <div style={{
              flex: 1,
              overflowY: 'auto',
              background: '#fafafa',
              padding: '20px',
              borderRadius: '12px',
              border: '1px solid #eee'
            }}>
              {chatMessages.map((msg, index) => (
                <div key={index} style={{
                  marginBottom: '15px',
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
                }}>
                  <div style={{
                    maxWidth: '70%',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    fontSize: '13px',
                    backgroundColor: msg.role === 'user' ? '#000' : '#ffffff',
                    color: msg.role === 'user' ? '#fff' : '#333',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {msg.data?.products && Array.isArray(msg.data.products) && (
                      msg.data.products.map((p) => (
                        <div
                          key={p.productId}
                          style={{
                            padding: '10px',
                            marginBottom: '8px',
                            border: '1px solid #eee',
                            borderRadius: '8px',
                            cursor: 'pointer'
                          }}
                          onClick={() => {
                            setChatInput(`Select product ${p.productId}`);
                          }}
                        >
                          <strong>{p.title}</strong>
                          <div style={{ fontSize: '12px', color: '#777' }}>
                            ₹ {p.offerPrice}
                          </div>
                        </div>
                      ))
                    )}

                    {msg.data?.preview && (
                      <div>
                        <h4>Headlines:</h4>
                        {msg.data.preview.headlines.map((h, i) => (
                          <div key={i}>• {h}</div>
                        ))}
                        <h4 style={{ marginTop: '10px' }}>Descriptions:</h4>
                        {msg.data.preview.descriptions.map((d, i) => (
                          <div key={i}>• {d}</div>
                        ))}
                      </div>
                    )}

                    {msg.content}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div style={{ fontSize: '12px', color: '#888' }}>
                  AI is thinking...
                </div>
              )}
            </div>

            <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
              <input
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #ddd'
                }}
                placeholder="Type something like: Show my products"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                disabled={!isConfigured}
              />
              <button
                style={{
                  ...styles.btnPrimary,
                  width: '120px'
                }}
                onClick={sendMessage}
                disabled={chatLoading || !isConfigured}
              >
                {chatLoading ? '...' : 'Send'}
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;