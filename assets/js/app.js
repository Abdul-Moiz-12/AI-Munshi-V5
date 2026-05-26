// ══════════════════════════════════════════════════════════════
// STORE — localStorage (upgrade to Firebase using Setup guide)
// ══════════════════════════════════════════════════════════════
const STORE_KEY = 'aiMunshi_v5';
let AI_API_KEY = '';
let SHOP_WA_NUMBER = '';

function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || defaultStore(); }
    catch { return defaultStore(); }
}

function defaultStore() {
    return {
        config: { feePct: 5, feeFixed: 1000, applyBoth: true, feeApp: 'monthly', lowStockThreshold: 5, unit: 'pcs', cogs: 'FIFO', currency: 'PKR' },
        inventory: [
            { id: 1, name: 'Lays Chips', category: 'Snacks', qty: 3, unit: 'pcs', cost: 45, price: 60, createdAt: ts() },
            { id: 2, name: 'Sting Energy', category: 'Drinks', qty: 4, unit: 'pcs', cost: 80, price: 100, createdAt: ts() },
            { id: 3, name: 'Coca Cola 250ml', category: 'Drinks', qty: 24, unit: 'pcs', cost: 55, price: 70, createdAt: ts() },
            { id: 4, name: 'Oreo Biscuits', category: 'Snacks', qty: 15, unit: 'pcs', cost: 35, price: 50, createdAt: ts() },
            { id: 5, name: 'Sunsilk Shampoo', category: 'Personal Care', qty: 8, unit: 'pcs', cost: 120, price: 150, createdAt: ts() },
            { id: 6, name: 'Pepsi 500ml', category: 'Drinks', qty: 30, unit: 'pcs', cost: 60, price: 80, createdAt: ts() },
            { id: 7, name: 'Lipton Tea Bags', category: 'Grocery', qty: 2, unit: 'pcs', cost: 25, price: 35, createdAt: ts() },
        ],
        sales: [
            { id: 1, type: 'direct', details: 'Morning sales', amount: 3000, cogs: 0, date: today(), time: '09:15', createdAt: ts() - 7200000 },
            { id: 2, type: 'product', details: 'Lays Chips x5 @ PKR 60', amount: 300, cogs: 225, date: today(), time: '11:30', createdAt: ts() - 5400000 },
            { id: 3, type: 'direct', details: 'Afternoon sales', amount: 5000, cogs: 0, date: today(), time: '14:00', createdAt: ts() - 3600000 },
            { id: 4, type: 'product', details: 'Coca Cola x10 @ PKR 70', amount: 700, cogs: 550, date: today(), time: '16:45', createdAt: ts() - 1800000 },
        ],
        expenses: [
            { id: 1, category: 'Utilities', description: 'Bijli bill', amount: 2000, date: today(), time: '10:00', createdAt: ts() - 7000000 },
            { id: 2, category: 'Rent', description: 'Dukaan rent advance', amount: 5000, date: today(), time: '12:00', createdAt: ts() - 5000000 },
        ],
        orders: [
            { id: 1, phone: '+923001234567', message: '1 milk pack bhejo aur 2 Lays chips', status: 'pending', createdAt: ts() - 3600000 },
            { id: 2, phone: '+923009876543', message: 'Pepsi 2 aur Oreo 3 chahiye', status: 'done', createdAt: ts() - 7200000 },
        ],
        udhar: [
            { id: 1, name: 'Ahmed Bhai', phone: '+923001111111', amount: 1500, date: today(), notes: 'Groceries', paid: false, createdAt: ts() - 86400000 },
            { id: 2, name: 'Razia Aunty', phone: '+923002222222', amount: 750, date: today(), notes: 'Shampoo + chips', paid: false, createdAt: ts() - 172800000 },
        ],
        shops: [
            { id: 'AGS-0042', name: 'Ali General Store', city: 'Karachi', owner: 'Ali Hassan', phone: '+923001234567', status: 'active' },
            { id: 'RKS-0089', name: 'Rehman Kirana Store', city: 'Lahore', owner: 'Abdul Rehman', phone: '+923009876543', status: 'active' },
        ],
        nextId: { sale: 5, exp: 3, inv: 8, shop: 3, order: 3, udhar: 3 }
    };
}

function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) { console.warn('Storage full'); } }
function ts() { return Date.now(); }
function today() { return new Date().toISOString().split('T')[0]; }
function nowTime() { return new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit', hour12: true }); }
function fmtDate(d) { try { return new Date(d + 'T00:00:00').toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return d; } }
function fmtDateTime(ts) { return new Date(ts).toLocaleString('en-PK', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }); }
function pkr(n) { const c = DB?.config?.currency || 'PKR'; return c + ' ' + (+n || 0).toLocaleString('en-PK'); }

let DB = loadStore();

// ══════════════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════════════
let currentUser = null;

function setLoginTab(tab) {
    document.querySelectorAll('.ltab').forEach((t, i) => t.classList.toggle('active', i === (tab === 'admin' ? 1 : 0)));
    document.getElementById('ownerForm').style.display = tab === 'owner' ? 'block' : 'none';
    document.getElementById('adminForm').style.display = tab === 'admin' ? 'block' : 'none';
    document.getElementById('loginErr').textContent = '';
}

function loginOwner() {
    const name = document.getElementById('lShopName').value.trim();
    const city = document.getElementById('lCity').value.trim();
    const pass = document.getElementById('lPass').value;
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    const waNum = document.getElementById('waNumberInput').value.trim();
    if (!name) { document.getElementById('loginErr').textContent = '⚠️ Shop ka naam likhein!'; return; }
    if (pass !== 'shop123') { document.getElementById('loginErr').textContent = '⚠️ Galat password! Try: shop123'; return; }
    AI_API_KEY = apiKey;
    SHOP_WA_NUMBER = waNum;
    currentUser = { role: 'owner', shopName: name, city: city || 'Pakistan', waNumber: waNum };
    bootApp();
}

function loginAdmin() {
    const u = document.getElementById('lAdminUser').value.trim();
    const p = document.getElementById('lAdminPass').value;
    const apiKey = document.getElementById('apiKeyInput').value.trim();
    const waNum = document.getElementById('waNumberInput').value.trim();
    if (u !== 'admin' || p !== 'admin123') { document.getElementById('loginErr').textContent = '⚠️ Credentials galat hain!'; return; }
    AI_API_KEY = apiKey;
    SHOP_WA_NUMBER = waNum;
    currentUser = { role: 'admin', shopName: 'Admin Portal', city: 'All Cities', waNumber: waNum };
    bootApp();
}

function bootApp() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    document.getElementById('sShopName').textContent = currentUser.shopName;
    document.getElementById('sShopMeta').textContent = (currentUser.city || 'Pakistan') + ' • PKR';
    document.getElementById('sRole').textContent = currentUser.role === 'admin' ? '🔐 Admin' : '👤 Shop Owner';
    if (currentUser.role === 'admin') {
        document.getElementById('adminNavSection').style.display = '';
        document.getElementById('nav-admin').style.display = '';
        document.getElementById('nav-users').style.display = '';
        document.getElementById('nav-firebase').style.display = '';
    }
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('chatDateDiv').textContent = 'Aaj — ' + new Date().toLocaleDateString('en-PK', opts);
    document.getElementById('chatWelcomeTime').textContent = nowTime();
    document.getElementById('dashDate').textContent = new Date().toLocaleDateString('en-PK', opts);
    updateMiniStats();
    updateBadges();
    if (!AI_API_KEY) {
        appendBotMsg('⚠️ <strong>AI Key nahi mili!</strong> AI features ke liye logout karein aur Anthropic API key enter karein.\n\nBaqi sab features (Sales, Expenses, Inventory, Udhar, Reports) bina AI key ke kaam karti hain!');
    } else {
        appendBotMsg(`✅ <strong>AI Munshi v5 Ready!</strong> Aapki dukaan "<strong>${currentUser.shopName}</strong>" mein khush aamdeed!\n\n🆕 <strong>Naye features:</strong>\n• 🤝 Udhar Book — credit tracking\n• 📱 WhatsApp Bill Send\n• 🔥 Firebase Setup Guide\n\nKya help chahiye?`);
    }
}

function logout() {
    currentUser = null; chatHistory = []; AI_API_KEY = ''; SHOP_WA_NUMBER = '';
    document.getElementById('app').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('loginErr').textContent = '';
    document.getElementById('apiKeyInput').value = '';
    document.getElementById('lPass').value = '';
    document.getElementById('lAdminPass').value = '';
    document.getElementById('waNumberInput').value = '';
    document.querySelectorAll('#mainArea .view').forEach(v => v.classList.remove('active'));
    document.getElementById('chatView').classList.add('active');
    document.querySelectorAll('.nitem').forEach(n => n.classList.remove('active'));
    document.getElementById('nav-chat').classList.add('active');
    const msgs = document.getElementById('messages');
    if (msgs) { msgs.innerHTML = '<div class="date-div" id="chatDateDiv"></div>'; }
}

['lPass', 'lAdminPass'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keydown', e => { if (e.key === 'Enter') id === 'lAdminPass' ? loginAdmin() : loginOwner(); });
});

// ══════════════════════════════════════════════════════════════
// SIDEBAR
// ══════════════════════════════════════════════════════════════
let sidebarOpen = false;
function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    document.getElementById('sidebar').classList.toggle('open', sidebarOpen);
}
document.addEventListener('click', function (e) {
    if (sidebarOpen && !e.target.closest('#sidebar') && !e.target.closest('#hamburgerBtn')) {
        sidebarOpen = false;
        document.getElementById('sidebar').classList.remove('open');
    }
});

// ══════════════════════════════════════════════════════════════
// VIEW ROUTING
// ══════════════════════════════════════════════════════════════
const titles = {
    chatView: 'AI Chat Assistant', dashView: 'Dashboard', salesView: 'Sales',
    expView: 'Expenses', stockView: 'Inventory', udharView: 'Udhar Book', ordersView: 'WhatsApp Orders',
    reportView: 'Reports', promoView: 'Marketing', adminView: 'Admin Panel', usersView: 'Manage Shops', firebaseView: 'Firebase Setup'
};
const icons = {
    chatView: '🤖', dashView: '📊', salesView: '💰', expView: '🧾', stockView: '📦',
    udharView: '🤝', ordersView: '📲', reportView: '📈', promoView: '📣', adminView: '⚙️', usersView: '👥', firebaseView: '🔥'
};

function showView(id, navEl) {
    document.querySelectorAll('#mainArea .view').forEach(v => v.classList.remove('active'));
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('active');
    document.querySelectorAll('.nitem').forEach(n => n.classList.remove('active'));
    if (navEl) navEl.classList.add('active');
    else { const n = document.getElementById('nav-' + id.replace('View', '')); if (n) n.classList.add('active'); }
    document.getElementById('tbTitle').textContent = titles[id] || id;
    document.getElementById('topbarIcon').textContent = icons[id] || '📋';
    if (sidebarOpen) { sidebarOpen = false; document.getElementById('sidebar').classList.remove('open'); }
    const renders = {
        dashView: renderDash, salesView: renderSales, expView: renderExp, stockView: renderStock,
        udharView: renderUdhar, reportView: renderReport, promoView: () => { }, adminView: renderAdmin,
        usersView: renderShops, ordersView: renderOrders
    };
    if (renders[id]) renders[id]();
}

// ══════════════════════════════════════════════════════════════
// STATS
// ══════════════════════════════════════════════════════════════
let currentSalesFilter = 'today';
function getSalesForPeriod(p) {
    const now = new Date();
    if (p === 'today') return DB.sales.filter(s => s.date === today());
    if (p === 'week') { const d = new Date(now); d.setDate(now.getDate() - 6); return DB.sales.filter(s => new Date(s.date + 'T00:00') >= d); }
    if (p === 'month') { const ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'); return DB.sales.filter(s => s.date.startsWith(ym)); }
    return DB.sales;
}
function setSalesFilter(f, btn) {
    currentSalesFilter = f;
    document.querySelectorAll('#sf-today,#sf-week,#sf-month,#sf-all').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderSales();
}

function todaySales() { return DB.sales.filter(s => s.date === today()).reduce((a, s) => a + s.amount, 0); }
function todayExp() { return DB.expenses.filter(e => e.date === today()).reduce((a, e) => a + e.amount, 0); }
function todayCogs() { return DB.sales.filter(s => s.date === today()).reduce((a, s) => a + (s.cogs || 0), 0); }
function todayFee() { return todaySales() * (DB.config.feePct / 100); }
function todayProfit() { return todaySales() - todayExp() - todayCogs() - todayFee(); }
function lowStockCount() { return DB.inventory.filter(i => i.qty <= DB.config.lowStockThreshold).length; }
function pendingOrders() { return (DB.orders || []).filter(o => o.status === 'pending').length; }
function pendingUdhar() { return (DB.udhar || []).filter(u => !u.paid).length; }
function totalUdharAmount() { return (DB.udhar || []).filter(u => !u.paid).reduce((a, u) => a + u.amount, 0); }

function updateMiniStats() {
    const s = todaySales(), p = todayProfit(), e = todayExp(), lsc = lowStockCount();
    document.getElementById('ms-sale').textContent = s >= 1000 ? (s / 1000).toFixed(1) + 'K' : s;
    document.getElementById('ms-profit').textContent = (p >= 0 ? '' : '-') + (Math.abs(p) >= 1000 ? (Math.abs(p) / 1000).toFixed(1) + 'K' : Math.abs(p));
    document.getElementById('ms-profit').className = 'mstat-val ' + (p >= 0 ? 'g' : 'r');
    document.getElementById('ms-exp').textContent = e >= 1000 ? (e / 1000).toFixed(1) + 'K' : e;
    document.getElementById('ms-lowstock').textContent = lsc + ' items';
    const nb = document.getElementById('nb-low');
    nb.style.display = lsc > 0 ? '' : 'none'; nb.textContent = lsc;
    document.getElementById('nb-sales').textContent = DB.sales.filter(s => s.date === today()).length;
    const po = pendingOrders();
    const nbo = document.getElementById('nb-orders');
    nbo.style.display = po > 0 ? '' : 'none'; nbo.textContent = po;
    const pu = pendingUdhar();
    const nbu = document.getElementById('nb-udhar');
    nbu.style.display = pu > 0 ? '' : 'none'; nbu.textContent = pu;
}
function updateBadges() { updateMiniStats(); }

// ══════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════
function renderDash() {
    const s = todaySales(), e = todayExp(), c = todayCogs(), p = todayProfit(), lsc = lowStockCount(), fee = todayFee();
    const pnlEl = document.getElementById('pnlBar');
    if (pnlEl) pnlEl.innerHTML = `<strong style="color:var(--g)">💰 ${pkr(s)}</strong> <span style="color:var(--t4)">−</span> <span style="color:var(--red)">🧾 ${pkr(e)}</span> <span style="color:var(--t4)">−</span> <span style="color:var(--gold)">📦 ${pkr(c)}</span> <span style="color:var(--t4)">−</span> <span style="color:var(--orange)">💼 ${pkr(fee)}</span> <span style="color:var(--t4);margin:0 4px">=</span> <strong style="color:${p >= 0 ? 'var(--g)' : 'var(--red)'};font-size:15px">✨ ${pkr(p)}</strong>`;

    let al = '';
    if (lsc > 0) al += `<div class="alert-banner warn"><div class="alert-icon">⚠️</div><div><strong>${lsc} item(s) ka stock kam hai!</strong> Jaldi restock karein.</div></div>`;
    if (p < 0) al += `<div class="alert-banner error"><div class="alert-icon">📉</div><div><strong>Aaj nuksaan ho raha hai: ${pkr(Math.abs(p))}</strong> — Kharcha zyada hai ya sale kam hai.</div></div>`;
    if (pendingOrders() > 0) al += `<div class="alert-banner info"><div class="alert-icon">📲</div><div><strong>${pendingOrders()} pending order(s)!</strong> Orders section mein check karein.</div></div>`;
    if (pendingUdhar() > 0) al += `<div class="alert-banner warn"><div class="alert-icon">🤝</div><div><strong>${pendingUdhar()} log ka udhar baqi hai: ${pkr(totalUdharAmount())}</strong> — Udhar Book check karein.</div></div>`;
    document.getElementById('dashAlerts').innerHTML = al;

    document.getElementById('dashStats').innerHTML = `
<div class="scard"><div class="scard-icon">💰</div><div class="scard-lbl">Aaj ki Sale</div><div class="scard-val g">${pkr(s)}</div><div class="scard-sub">${DB.sales.filter(x => x.date === today()).length} transactions</div></div>
<div class="scard"><div class="scard-icon">🧾</div><div class="scard-lbl">Kharcha</div><div class="scard-val r">${pkr(e)}</div><div class="scard-sub">${DB.expenses.filter(x => x.date === today()).length} entries</div></div>
<div class="scard"><div class="scard-icon">🏷️</div><div class="scard-lbl">COGS (${DB.config.cogs})</div><div class="scard-val gold">${pkr(c)}</div><div class="scard-sub">Maal ki original cost</div></div>
<div class="scard"><div class="scard-icon">💼</div><div class="scard-lbl">Admin Fee</div><div class="scard-val r">${pkr(fee)}</div><div class="scard-sub">${DB.config.feePct}% of sales</div></div>
<div class="scard"><div class="scard-icon">✨</div><div class="scard-lbl">Net Profit</div><div class="scard-val ${p >= 0 ? 'g' : 'r'}">${pkr(p)}</div><div class="scard-sub">Sab kuch hataane ke baad</div></div>
<div class="scard"><div class="scard-icon">🤝</div><div class="scard-lbl">Udhar Baqi</div><div class="scard-val" style="color:var(--orange)">${pkr(totalUdharAmount())}</div><div class="scard-sub">${pendingUdhar()} logon ka</div></div>
`;

    const recentSales = DB.sales.slice(-6).reverse().map(s => `
<div class="report-row">
  <span class="rlbl">${s.time} — ${s.details}</span>
  <span class="rval g">${pkr(s.amount)}</span>
</div>`).join('') || '<div class="report-row"><span class="rlbl" style="color:var(--t4)">Koi sale nahi aaj</span></div>';

    const topStock = DB.inventory.slice(0, 6).map(i => {
        const max = Math.max(...DB.inventory.map(x => x.qty), 1);
        const pct = Math.min(100, Math.round(i.qty / max * 100));
        const cls = i.qty <= 0 ? 'crit' : i.qty <= DB.config.lowStockThreshold ? 'low' : 'ok';
        return `<div class="report-row">
  <span class="rlbl">${i.name}</span>
  <span class="rval">${i.qty} ${i.unit} <span class="tag ${cls}">${i.qty <= 0 ? 'OUT' : i.qty <= DB.config.lowStockThreshold ? 'LOW' : 'OK'}</span></span>
</div>`;
    }).join('');

    document.getElementById('dashGrids').innerHTML = `
<div class="report-section"><div class="report-section-title">⏱ Recent Sales (Aaj)</div>${recentSales}</div>
<div class="report-section"><div class="report-section-title">📦 Stock Status</div>${topStock}</div>
`;
}

// ══════════════════════════════════════════════════════════════
// SALES TABLE
// ══════════════════════════════════════════════════════════════
function renderSales() {
    const data = (typeof currentSalesFilter !== 'undefined') ? getSalesForPeriod(currentSalesFilter) : DB.sales;
    const rows = data.slice().reverse().map(s => `
<tr data-search="${(s.details || '').toLowerCase()} ${s.date} ${s.type}">
  <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${fmtDate(s.date)}</td>
  <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${s.time}</td>
  <td><span class="tag ${s.type === 'product' ? 'stock' : 'sale'}">${s.type === 'product' ? 'Product' : 'Direct'}</span></td>
  <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${escHtml(s.details)}">${escHtml(s.details)}</td>
  <td style="font-family:'JetBrains Mono',monospace;font-weight:800;color:var(--g)">${pkr(s.amount)}</td>
  <td style="font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--t4)">${s.cogs > 0 ? pkr(s.cogs) : '-'}</td>
  <td><button class="act-btn del" onclick="deleteSale(${s.id})">Delete</button></td>
</tr>`).join('');
    document.getElementById('salesBody').innerHTML = rows || `<tr><td colspan="7" style="text-align:center;padding:30px"><div class="empty-state"><span class="emoji">💰</span><h3>Koi sale nahi</h3><p>+ Sale Add Karein button dabayein</p></div></td></tr>`;
}
function deleteSale(id) {
    if (!confirm('Yeh sale delete karna chahte hain?')) return;
    DB.sales = DB.sales.filter(s => s.id !== id);
    saveStore(); updateBadges(); renderSales();
    toast('Sale delete ho gayi ✅', 'ok');
}

// ══════════════════════════════════════════════════════════════
// EXPENSES
// ══════════════════════════════════════════════════════════════
function renderExp() {
    const rows = DB.expenses.slice().reverse().map(e => `
<tr data-search="${(e.description || '').toLowerCase()} ${(e.category || '').toLowerCase()} ${e.date}">
  <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${fmtDate(e.date)}</td>
  <td style="font-family:'JetBrains Mono',monospace;font-size:12px">${e.time}</td>
  <td><span class="tag exp">${e.category}</span></td>
  <td>${escHtml(e.description || '')}</td>
  <td style="font-family:'JetBrains Mono',monospace;font-weight:800;color:var(--red)">${pkr(e.amount)}</td>
  <td><button class="act-btn del" onclick="deleteExp(${e.id})">Delete</button></td>
</tr>`).join('');
    document.getElementById('expBody').innerHTML = rows || `<tr><td colspan="6" style="text-align:center;padding:30px"><div class="empty-state"><span class="emoji">🧾</span><h3>Koi kharcha nahi</h3></div></td></tr>`;
}
function deleteExp(id) {
    if (!confirm('Yeh expense delete karna chahte hain?')) return;
    DB.expenses = DB.expenses.filter(e => e.id !== id);
    saveStore(); updateBadges(); renderExp();
    toast('Expense delete ho gaya ✅', 'ok');
}

// ══════════════════════════════════════════════════════════════
// INVENTORY
// ══════════════════════════════════════════════════════════════
function renderStock() {
    const lsi = DB.inventory.filter(i => i.qty <= DB.config.lowStockThreshold);
    document.getElementById('lowStockAlert').innerHTML = lsi.length
        ? `<div class="alert-banner warn"><div class="alert-icon">⚠️</div><div><strong>${lsi.length} items low stock:</strong> ${lsi.map(i => i.name + ' (' + i.qty + ' bacha)').join(' • ')}</div></div>` : '';
    const max = Math.max(...DB.inventory.map(i => i.qty), 1);
    const rows = DB.inventory.map(i => {
        const pct = Math.round(i.qty / max * 100);
        const cls = i.qty <= 0 ? 'crit' : i.qty <= DB.config.lowStockThreshold ? 'low' : 'ok';
        const label = i.qty <= 0 ? 'OUT' : i.qty <= DB.config.lowStockThreshold ? 'LOW' : 'OK';
        const barColor = i.qty <= 0 ? 'var(--red)' : i.qty <= DB.config.lowStockThreshold ? 'var(--gold)' : 'var(--g)';
        const margin = i.price > 0 ? Math.round((i.price - i.cost) / i.price * 100) : 0;
        return `<tr data-search="${i.name.toLowerCase()} ${(i.category || '').toLowerCase()}">
  <td style="font-weight:700">${i.name}</td>
  <td><span class="tag stock">${i.category || 'Other'}</span></td>
  <td><div class="sbar"><div class="sbar-fill" style="width:${pct}%;background:${barColor}"></div></div></td>
  <td style="font-family:'JetBrains Mono',monospace;font-weight:800">${i.qty}</td>
  <td style="color:var(--t4)">${i.unit}</td>
  <td style="font-family:'JetBrains Mono',monospace;color:var(--t3)">${pkr(i.cost)}</td>
  <td style="font-family:'JetBrains Mono',monospace;color:var(--g);font-weight:700">${pkr(i.price)}</td>
  <td><span class="tag ${margin >= 20 ? 'ok' : margin >= 10 ? 'low' : 'crit'}">${margin}%</span></td>
  <td><span class="tag ${cls}">${label}</span></td>
  <td style="white-space:nowrap">
    <button class="act-btn" onclick="openRestockModal(${i.id})">Restock</button>
    <button class="act-btn del" onclick="deleteInventory(${i.id})" style="margin-left:4px">Del</button>
  </td>
</tr>`;
    }).join('');
    document.getElementById('stockBody').innerHTML = rows || `<tr><td colspan="10" style="text-align:center;padding:30px"><div class="empty-state"><span class="emoji">📦</span><h3>Inventory khaali hai</h3></div></td></tr>`;
}
function deleteInventory(id) {
    if (!confirm('Yeh item delete karna chahte hain?')) return;
    DB.inventory = DB.inventory.filter(i => i.id !== id);
    saveStore(); updateBadges(); renderStock();
    toast('Item delete ho gaya ✅', 'ok');
}

// ══════════════════════════════════════════════════════════════
// UDHAR BOOK (NEW IN V5)
// ══════════════════════════════════════════════════════════════
function renderUdhar() {
    if (!DB.udhar) DB.udhar = [];
    const pending = DB.udhar.filter(u => !u.paid);
    const paid = DB.udhar.filter(u => u.paid);
    const total = pending.reduce((a, u) => a + u.amount, 0);

    document.getElementById('udharSummary').innerHTML = `
<div class="stats-row" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">
  <div class="scard"><div class="scard-icon">🤝</div><div class="scard-lbl">Total Udhar</div><div class="scard-val r">${pkr(total)}</div><div class="scard-sub">${pending.length} customers</div></div>
  <div class="scard"><div class="scard-icon">✅</div><div class="scard-lbl">Wapas Mil Gaya</div><div class="scard-val g">${pkr(paid.reduce((a, u) => a + u.amount, 0))}</div><div class="scard-sub">${paid.length} entries</div></div>
</div>`;

    if (pending.length === 0 && paid.length === 0) {
        document.getElementById('udharList').innerHTML = `<div class="empty-state" style="background:var(--w);border-radius:var(--rl);padding:40px;border:1px solid var(--b)"><span class="emoji">🤝</span><h3>Koi udhar nahi</h3><p>+ Udhar Add karein button se naya udhar record karein.</p></div>`;
        return;
    }

    let html = '';
    if (pending.length > 0) {
        html += `<div style="font-size:12px;font-weight:800;color:var(--t4);text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px">⏳ Pending (${pending.length})</div>`;
        html += pending.map(u => `
  <div class="udhar-card">
    <div class="udhar-avatar">👤</div>
    <div style="flex:1">
      <div class="udhar-name">${escHtml(u.name)}</div>
      <div class="udhar-phone">${u.phone || 'No phone'}</div>
      <div style="font-size:12px;color:var(--t4);margin-top:3px">${fmtDate(u.date)} • ${escHtml(u.notes || '')}</div>
      <div class="udhar-actions">
        <button class="act-btn" onclick="markUdharPaid(${u.id})" style="background:var(--gl);color:var(--gd);border-color:rgba(22,163,74,.2)">✅ Wapas Mila</button>
        ${u.phone ? `<button class="act-btn wa-btn" onclick="sendUdharReminder('${u.phone}','${escHtml(u.name)}',${u.amount})">📱 WA Reminder</button>` : ''}
        <button class="act-btn del" onclick="deleteUdhar(${u.id})">Delete</button>
      </div>
    </div>
    <div class="udhar-amount">
      <div class="amt">${pkr(u.amount)}</div>
      <div class="lbl">baqi hai</div>
    </div>
  </div>`).join('');
    }
    if (paid.length > 0) {
        html += `<div style="font-size:12px;font-weight:800;color:var(--t4);text-transform:uppercase;letter-spacing:.07em;margin:18px 0 10px">✅ Paid (${paid.length})</div>`;
        html += paid.slice(-5).reverse().map(u => `
  <div class="udhar-card" style="opacity:.6">
    <div class="udhar-avatar" style="background:linear-gradient(135deg,var(--gl),#bbf7d0)">👤</div>
    <div style="flex:1">
      <div class="udhar-name">${escHtml(u.name)} <span class="tag ok" style="font-size:10px">Paid</span></div>
      <div class="udhar-phone">${u.phone || ''}</div>
      <div class="udhar-actions"><button class="act-btn del" onclick="deleteUdhar(${u.id})">Delete</button></div>
    </div>
    <div class="udhar-amount"><div class="amt" style="color:var(--g)">${pkr(u.amount)}</div><div class="lbl">mila</div></div>
  </div>`).join('');
    }
    document.getElementById('udharList').innerHTML = html;
}

function markUdharPaid(id) {
    const u = DB.udhar.find(x => x.id === id);
    if (!u) return;
    u.paid = true; u.paidAt = ts();
    // also record as income
    DB.sales.push({ id: DB.nextId.sale++, type: 'direct', details: `Udhar wapas: ${u.name}`, amount: u.amount, cogs: 0, date: today(), time: nowTime(), createdAt: ts() });
    saveStore(); updateBadges(); renderUdhar();
    toast(`${u.name} ka udhar wapas mila ✅ — Sale mein bhi add ho gaya`, 'ok');
}

function deleteUdhar(id) {
    if (!confirm('Delete karein?')) return;
    DB.udhar = DB.udhar.filter(u => u.id !== id);
    saveStore(); updateBadges(); renderUdhar();
    toast('Udhar entry delete ho gayi', 'ok');
}

function sendUdharReminder(phone, name, amount) {
    const msg = `Assalam o Alaikum ${name} bhai/behen,\n\n${currentUser.shopName} ki taraf se yeh yaad dahanai hai ke aapka Rs ${amount.toLocaleString('en-PK')} udhar baqi hai.\n\nApni suvidha ke mutabiq wapas kar dein.\nShukriya! 🙏`;
    sendWhatsApp(phone, msg);
}

function sendUdharReminders() {
    const pending = DB.udhar.filter(u => !u.paid && u.phone);
    if (pending.length === 0) { toast('Koi pending udhar nahi ya phone number missing hai', 'err'); return; }
    if (!confirm(`${pending.length} logon ko WhatsApp reminder bhejein?`)) return;
    pending.forEach((u, i) => { setTimeout(() => sendUdharReminder(u.phone, u.name, u.amount), i * 800); });
    toast(`${pending.length} reminders bheje ja rahe hain 📱`, 'ok');
}

function openUdharModal() {
    showModal(`
<div class="modal-title">🤝 Udhar Add Karein</div>
<div class="modal-sub">Grahak ka credit record karein</div>
<div class="form-grid">
  <div class="fg"><label>Customer Name</label><input id="um-name" placeholder="e.g. Ahmed Bhai"></div>
  <div class="fg"><label>Amount (PKR)</label><input id="um-amt" type="number" min="1" placeholder="e.g. 500"></div>
  <div class="fg"><label>Phone (WhatsApp)</label><input id="um-phone" type="tel" placeholder="+923001234567"></div>
  <div class="fg"><label>Items / Notes</label><input id="um-notes" placeholder="e.g. Groceries, doodh aur roti"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addUdhar()">✅ Udhar Record Karein</button>
</div>`);
}

function addUdhar() {
    const name = document.getElementById('um-name').value.trim();
    const amt = parseFloat(document.getElementById('um-amt').value);
    const phone = document.getElementById('um-phone').value.trim();
    const notes = document.getElementById('um-notes').value.trim();
    if (!name || !amt || amt <= 0) { toast('Naam aur amount zaroori hai', 'err'); return; }
    if (!DB.udhar) DB.udhar = [];
    DB.udhar.push({ id: DB.nextId.udhar++, name, phone, amount: amt, notes, date: today(), paid: false, createdAt: ts() });
    saveStore(); updateBadges(); closeModal(); renderUdhar();
    toast(`${name} ka PKR ${amt} udhar record ho gaya ✅`, 'ok');
}

// ══════════════════════════════════════════════════════════════
// WHATSAPP HELPER
// ══════════════════════════════════════════════════════════════
function sendWhatsApp(number, message) {
    if (!number) { toast('Phone number nahi hai', 'err'); return; }
    const cleaned = number.replace(/\D/g, '');
    window.open('https://wa.me/' + cleaned + '?text=' + encodeURIComponent(message), '_blank');
}

// ══════════════════════════════════════════════════════════════
// ORDERS
// ══════════════════════════════════════════════════════════════
function renderOrders() {
    const orders = DB.orders || [];
    if (orders.length === 0) {
        document.getElementById('ordersContainer').innerHTML = `<div class="empty-state" style="background:var(--w);border-radius:var(--rl);padding:40px;border:1px solid var(--b)"><span class="emoji">📲</span><h3>Koi order nahi</h3><p>Manual order add karein ya WhatsApp backend setup karein.</p></div>`;
        return;
    }
    const html = orders.slice().reverse().map(o => `
<div class="order-card">
  <div class="order-header">
    <div class="order-phone">📱 ${o.phone}</div>
    <div style="display:flex;align-items:center;gap:8px">
      <span class="order-status ${o.status}">${o.status === 'pending' ? '⏳ Pending' : '✅ Done'}</span>
      <span class="order-time">${fmtDateTime(o.createdAt)}</span>
    </div>
  </div>
  <div class="order-msg">"${o.message}"</div>
  <div class="order-actions">
    ${o.status === 'pending' ? `<button class="act-btn" onclick="markOrderDone(${o.id})" style="background:var(--gl);color:var(--gd);border-color:rgba(22,163,74,.2)">✅ Done</button>` : ''}
    <button class="act-btn" onclick="convertOrderToSale(${o.id})" style="background:var(--bluel);color:var(--blue)">💰 Sale Mein Dalein</button>
    <button class="act-btn wa-btn" onclick="sendWhatsApp('${o.phone}','Aapka order ready hai! 🏪 ${currentUser.shopName}')">📱 WA Reply</button>
    <button class="act-btn del" onclick="deleteOrder(${o.id})">Delete</button>
  </div>
</div>`).join('');
    document.getElementById('ordersContainer').innerHTML = `<div class="orders-panel">${html}</div>`;
}

function markOrderDone(id) {
    const o = DB.orders.find(x => x.id === id);
    if (o) { o.status = 'done'; saveStore(); updateBadges(); renderOrders(); toast('Order complete ✅', 'ok'); }
}

function convertOrderToSale(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    showModal(`
<div class="modal-title">💰 Order Ko Sale Mein Dalein</div>
<div class="modal-sub">${o.message}</div>
<div class="form-grid full">
  <div class="fg"><label>Amount (PKR)</label><input id="ots-amt" type="number" min="1" placeholder="Total amount"></div>
  <div class="fg"><label>Description</label><input id="ots-desc" value="WhatsApp order: ${o.phone}"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="doOrderToSale(${id})">✅ Sale Add Karein</button>
</div>`);
}
function doOrderToSale(id) {
    const amt = parseFloat(document.getElementById('ots-amt').value);
    const desc = document.getElementById('ots-desc').value.trim();
    if (!amt || amt <= 0) { toast('Amount likhein', 'err'); return; }
    DB.sales.push({ id: DB.nextId.sale++, type: 'direct', details: desc || 'WhatsApp order', amount: amt, cogs: 0, date: today(), time: nowTime(), createdAt: ts() });
    markOrderDone(id);
    saveStore(); updateBadges(); closeModal();
    toast('Order sale mein add ho gaya ✅', 'ok');
}
function deleteOrder(id) {
    if (!confirm('Delete?')) return;
    DB.orders = DB.orders.filter(o => o.id !== id);
    saveStore(); updateBadges(); renderOrders();
    toast('Order delete ho gaya', 'ok');
}
function openAddOrderModal() {
    showModal(`
<div class="modal-title">📲 Manual Order Add</div>
<div class="modal-sub">WhatsApp ya phone se aaye order</div>
<div class="form-grid full">
  <div class="fg"><label>Customer Phone</label><input id="ao-phone" placeholder="+923001234567" type="tel"></div>
  <div class="fg"><label>Order Message</label><textarea id="ao-msg" placeholder="Customer ne kya manga?"></textarea></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addOrder()">✅ Save</button>
</div>`);
}
function addOrder() {
    const phone = document.getElementById('ao-phone').value.trim();
    const msg = document.getElementById('ao-msg').value.trim();
    if (!phone || !msg) { toast('Phone aur message likhein', 'err'); return; }
    if (!DB.orders) DB.orders = [];
    DB.orders.push({ id: DB.nextId.order++, phone, message: msg, status: 'pending', createdAt: ts() });
    saveStore(); updateBadges(); closeModal(); renderOrders();
    toast('Order save ho gaya ✅', 'ok');
}

// ══════════════════════════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════════════════════════
function renderReport() {
    const period = document.getElementById('reportPeriod').value;
    const now = new Date();
    let sales, expenses, label;
    if (period === 'today') {
        sales = DB.sales.filter(s => s.date === today());
        expenses = DB.expenses.filter(e => e.date === today());
        label = 'Aaj (' + fmtDate(today()) + ')';
    } else if (period === 'week') {
        const wStart = new Date(now); wStart.setDate(now.getDate() - 6);
        sales = DB.sales.filter(s => new Date(s.date) >= wStart);
        expenses = DB.expenses.filter(e => new Date(e.date) >= wStart);
        label = 'Pichhle 7 Din';
    } else if (period === 'month') {
        const ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
        sales = DB.sales.filter(s => s.date.startsWith(ym));
        expenses = DB.expenses.filter(e => e.date.startsWith(ym));
        label = 'Is Mahine';
    } else {
        sales = DB.sales; expenses = DB.expenses; label = 'Sab Time';
    }
    const totalSales = sales.reduce((a, s) => a + s.amount, 0);
    const totalExp = expenses.reduce((a, e) => a + e.amount, 0);
    const totalCogs = sales.reduce((a, s) => a + (s.cogs || 0), 0);
    const feePct = totalSales * (DB.config.feePct / 100);
    const feeFixed = period === 'month' && DB.config.applyBoth ? DB.config.feeFixed : 0;
    const totalFees = feePct + feeFixed;
    const profit = totalSales - totalExp - totalCogs - totalFees;
    const margin = totalSales > 0 ? ((profit / totalSales) * 100).toFixed(1) : 0;
    const udharPending = totalUdharAmount();

    document.getElementById('reportContent').innerHTML = `
<div class="alert-banner success"><div class="alert-icon">📊</div><div><strong>Report:</strong> ${label} • ${sales.length} transactions • Net Margin: ${margin}%</div></div>
<div class="report-section">
  <div class="report-section-title">P&L Statement</div>
  <div class="report-row"><span class="rlbl">💰 Total Sales</span><span class="rval g">${pkr(totalSales)}</span></div>
  <div class="report-row"><span class="rlbl">🧾 Total Expenses</span><span class="rval r">${pkr(totalExp)}</span></div>
  <div class="report-row"><span class="rlbl">📦 COGS (${DB.config.cogs})</span><span class="rval r">${pkr(totalCogs)}</span></div>
  <div class="report-row"><span class="rlbl">💼 Service Fee (${DB.config.feePct}%)</span><span class="rval r">${pkr(feePct)}</span></div>
  ${feeFixed > 0 ? `<div class="report-row"><span class="rlbl">💼 Fixed Monthly Fee</span><span class="rval r">${pkr(feeFixed)}</span></div>` : ''}
  <div class="report-row total"><span class="rlbl">✨ Net Profit</span><span class="rval ${profit >= 0 ? 'g' : 'r'}">${pkr(profit)}</span></div>
</div>
${udharPending > 0 ? `<div class="report-section" style="border-color:rgba(234,88,12,.2)"><div class="report-section-title" style="color:var(--orange)">🤝 Udhar (Outstanding)</div><div class="report-row"><span class="rlbl">Kul Udhar Baqi</span><span class="rval" style="color:var(--orange)">${pkr(udharPending)}</span></div><div class="report-row"><span class="rlbl" style="font-size:11px;color:var(--t4)">Yeh amount aapki actual earning hai — abhi cash nahi mila</span></div></div>` : ''}
<div class="report-section">
  <div class="report-section-title">Last 10 Transactions</div>
  ${sales.length === 0 ? '<div class="report-row"><span class="rlbl" style="color:var(--t4)">Koi transaction nahi</span></div>' :
            sales.slice(-10).reverse().map(s => `<div class="report-row"><span class="rlbl">${s.date} ${s.time} — ${s.details}</span><span class="rval g">${pkr(s.amount)}</span></div>`).join('')}
</div>
<div class="insight-bar">
  💡 <strong>Insight:</strong> ${profit >= 0 ? 'Munafa ho raha hai! ' + pkr(profit) + ' net profit.' : 'Nuksaan ho raha hai! Expenses ya COGS zyada hain.'}
  Avg transaction: ${pkr(Math.round(totalSales / Math.max(sales.length, 1)))} • Margin: ${margin}%
  ${udharPending > 0 ? ' • ⚠️ ' + pkr(udharPending) + ' udhar collect karna baqi hai!' : ''}
</div>
`;
}

async function askAIReport() {
    if (!AI_API_KEY) { toast('AI key nahi hai!', 'err'); return; }
    toast('AI analyze kar raha hai...', 'info');
    const prompt = `Pakistani shopkeeper ko business advice do. Shop: "${currentUser.shopName}", ${currentUser.city}. Today Sales: ${pkr(todaySales())}, Expenses: ${pkr(todayExp())}, Profit: ${pkr(todayProfit())}. Low stock: ${lowStockCount()} items. Udhar baqi: ${pkr(totalUdharAmount())}. Roman Urdu mein 3-4 practical tips do.`;
    try {
        const r = await callAI(prompt, true);
        document.getElementById('reportContent').insertAdjacentHTML('afterbegin', `
  <div class="insight-bar" style="background:linear-gradient(135deg,var(--purplel),#ede9fe);border-color:rgba(124,58,237,.2);color:#4c1d95">
    🤖 <strong>AI Insight:</strong> ${r.replace(/\n/g, '<br>')}
  </div>`);
    } catch (err) { toast('AI se masla: ' + err.message, 'err'); }
}
function printReport() { window.print(); }

// ══════════════════════════════════════════════════════════════
// MARKETING
// ══════════════════════════════════════════════════════════════
const promoTypes = {
    'general': 'general WhatsApp marketing message for a local Pakistani shop',
    'high-stock': 'special discount offer on high-quantity/overstock items',
    'seasonal': 'Ramadan/Eid seasonal special offer',
    'loyalty': 'loyalty/reward message for regular customers in Roman Urdu',
    'clearance': 'urgent clearance sale announcement',
    'new-arrival': 'new stock arrival announcement',
    'udhar-reminder': 'polite payment reminder for customer who has pending credit balance',
};

async function generatePromo(type = 'general') {
    if (!AI_API_KEY) { toast('AI key nahi hai!', 'err'); return; }
    document.getElementById('promoOutput').innerHTML = '<div style="padding:24px;text-align:center;color:var(--t4);background:var(--w);border-radius:var(--rl);border:1px solid var(--b)">✨ AI promo banaa raha hai...</div>';
    const stock = DB.inventory.slice(0, 8).map(i => `${i.name}(${i.qty}@${i.price}PKR)`).join(', ');
    const prompt = `Generate a WhatsApp message in Roman Urdu for "${currentUser.shopName}" in ${currentUser.city}, Pakistan. Type: ${promoTypes[type]}. Available items: ${stock}. Keep under 60 words, use emojis, local friendly tone. Return ONLY the message text.`;
    try {
        const msg = await callAI(prompt, true);
        const waLink = `https://wa.me/?text=${encodeURIComponent(msg)}`;
        document.getElementById('promoOutput').innerHTML = `
  <div class="promo-card">
    <div class="promo-lbl">📱 WhatsApp Message — Ready to Send</div>
    <div class="promo-text" id="promoText">${escHtml(msg)}</div>
    <div class="promo-footer">${currentUser.shopName} • ${currentUser.city}</div>
    <div class="promo-actions">
      <button class="promo-copy" onclick="copyPromo()">📋 Copy</button>
      <a href="${waLink}" target="_blank"><button class="promo-wa">📱 WhatsApp Pe Bhejo</button></a>
      ${SHOP_WA_NUMBER ? `<button class="promo-copy" onclick="sendWhatsApp('${SHOP_WA_NUMBER}','${escHtml(msg).replace(/'/g, "\\'")}')">📤 Apne WA Pe Test Karein</button>` : ''}
      <button class="promo-copy" onclick="generatePromo('${type}')">🔄 New Banao</button>
    </div>
  </div>`;
    } catch (err) { document.getElementById('promoOutput').innerHTML = '<div class="alert-banner error"><div class="alert-icon">⚠️</div><div>AI se masla. Internet check karein.</div></div>'; }
}
function copyPromo() {
    const text = document.getElementById('promoText')?.textContent || '';
    navigator.clipboard.writeText(text).then(() => toast('Copied! ✅', 'ok')).catch(() => toast('Copy nahi hua', 'err'));
}

// ══════════════════════════════════════════════════════════════
// ADMIN PANEL
// ══════════════════════════════════════════════════════════════
function renderAdmin() {
    const c = DB.config;
    document.getElementById('cfg-fee-pct').value = c.feePct;
    document.getElementById('cfg-fee-fixed').value = c.feeFixed;
    document.getElementById('cfg-both').checked = c.applyBoth;
    document.getElementById('cfg-fee-app').value = c.feeApp;
    document.getElementById('cfg-lowstock').value = c.lowStockThreshold;
    document.getElementById('cfg-unit').value = c.unit;
    document.getElementById('cfg-cogs').value = c.cogs;
    document.getElementById('cfg-currency').value = c.currency;
    document.getElementById('cfgDisplay').innerHTML = `
<div class="setting-row"><div class="setting-lbl">Service Fee</div><div class="setting-val">${c.feePct}%</div></div>
<div class="setting-row"><div class="setting-lbl">Fixed Monthly Fee</div><div class="setting-val">${pkr(c.feeFixed)}</div></div>
<div class="setting-row"><div class="setting-lbl">Both Fees</div><div class="setting-val">${c.applyBoth ? '✅ Yes' : '❌ No'}</div></div>
<div class="setting-row"><div class="setting-lbl">Schedule</div><div class="setting-val">${c.feeApp}</div></div>
<div class="setting-row"><div class="setting-lbl">Low Stock Alert</div><div class="setting-val">≤ ${c.lowStockThreshold}</div></div>
<div class="setting-row"><div class="setting-lbl">COGS Method</div><div class="setting-val">${c.cogs}</div></div>`;
    document.getElementById('sysStats').innerHTML = `
<div class="setting-row"><div class="setting-lbl">Total Sales Records</div><div class="setting-val">${DB.sales.length}</div></div>
<div class="setting-row"><div class="setting-lbl">Total Expenses</div><div class="setting-val">${DB.expenses.length}</div></div>
<div class="setting-row"><div class="setting-lbl">Inventory Items</div><div class="setting-val">${DB.inventory.length}</div></div>
<div class="setting-row"><div class="setting-lbl">Udhar Entries</div><div class="setting-val">${(DB.udhar || []).length}</div></div>
<div class="setting-row"><div class="setting-lbl">Registered Shops</div><div class="setting-val">${DB.shops.length}</div></div>
<div class="setting-row"><div class="setting-lbl">Pending Orders</div><div class="setting-val" style="color:var(--gold)">${pendingOrders()}</div></div>`;
}
function saveCfg() {
    DB.config.feePct = parseFloat(document.getElementById('cfg-fee-pct').value) || 5;
    DB.config.feeFixed = parseFloat(document.getElementById('cfg-fee-fixed').value) || 1000;
    DB.config.applyBoth = document.getElementById('cfg-both').checked;
    DB.config.feeApp = document.getElementById('cfg-fee-app').value;
    DB.config.lowStockThreshold = parseInt(document.getElementById('cfg-lowstock').value) || 5;
    DB.config.unit = document.getElementById('cfg-unit').value;
    DB.config.cogs = document.getElementById('cfg-cogs').value;
    DB.config.currency = document.getElementById('cfg-currency').value;
    saveStore(); updateBadges(); renderAdmin();
    toast('Config save ho gayi! ✅', 'ok');
}
function syncThumb(cb) { /* CSS handles thumb via :checked */ }
function resetAllData() {
    if (!confirm('WARNING: Sab data delete hoga!')) return;
    if (!confirm('FINAL CONFIRM — sab permanently delete!')) return;
    localStorage.removeItem(STORE_KEY);
    DB = defaultStore(); saveStore(); updateBadges(); renderAdmin();
    toast('Data reset ho gaya', 'info');
}

// ══════════════════════════════════════════════════════════════
// SHOPS MANAGEMENT
// ══════════════════════════════════════════════════════════════
function renderShops() {
    const rows = DB.shops.map(s => {
        const shopSales = DB.sales.reduce((a, x) => a + x.amount, 0);
        const fee = shopSales * (DB.config.feePct / 100) + (DB.config.applyBoth ? DB.config.feeFixed : 0);
        return `<tr>
  <td style="font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--t4)">${s.id}</td>
  <td style="font-weight:700">${s.name}</td>
  <td>${s.city}</td>
  <td>${s.owner}</td>
  <td style="font-family:'JetBrains Mono',monospace;color:var(--g);font-weight:700">${pkr(shopSales)}</td>
  <td style="font-family:'JetBrains Mono',monospace;color:var(--gold);font-weight:700">${pkr(fee)}</td>
  <td><span class="tag ok">${s.status}</span></td>
  <td>${s.phone ? `<button class="act-btn wa-btn" onclick="sendWhatsApp('${s.phone}','Assalam o Alaikum! Monthly fee PKR ${Math.round(fee)} baqi hai. Shukriya!')">📱 Fee Reminder</button>` : '-'}</td>
  <td><button class="act-btn del" onclick="deleteShop('${s.id}')">Remove</button></td>
</tr>`;
    }).join('');
    document.getElementById('shopsBody').innerHTML = rows || '<tr><td colspan="9" style="text-align:center;color:var(--t4);padding:24px">Koi shop nahi</td></tr>';
}
function deleteShop(id) {
    if (!confirm('Remove?')) return;
    DB.shops = DB.shops.filter(s => s.id !== id);
    saveStore(); renderShops();
    toast('Shop removed ✅', 'ok');
}
function openAddShopModal() {
    showModal(`
<div class="modal-title">🏪 Naya Shop Add</div>
<div class="modal-sub">System mein register karein</div>
<div class="form-grid">
  <div class="fg"><label>Shop Name</label><input id="ms-name" placeholder="Hassan General Store"></div>
  <div class="fg"><label>City</label><input id="ms-city" placeholder="Lahore"></div>
  <div class="fg"><label>Owner Name</label><input id="ms-owner" placeholder="Hassan Ahmed"></div>
  <div class="fg"><label>WhatsApp</label><input id="ms-phone" placeholder="+923001234567" type="tel"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addShop()">✅ Add</button>
</div>`);
}
function addShop() {
    const name = document.getElementById('ms-name').value.trim();
    const city = document.getElementById('ms-city').value.trim();
    const owner = document.getElementById('ms-owner').value.trim();
    const phone = document.getElementById('ms-phone').value.trim();
    if (!name || !city || !owner) { toast('Naam, city, owner zaroori hain', 'err'); return; }
    const id = 'SHP-' + String(DB.nextId.shop++).padStart(4, '0');
    DB.shops.push({ id, name, city, owner, phone, status: 'active' });
    saveStore(); closeModal(); renderShops();
    toast('Shop add ho gayi! ✅', 'ok');
}

// ══════════════════════════════════════════════════════════════
// MODALS
// ══════════════════════════════════════════════════════════════
function showModal(html) { document.getElementById('modalContent').innerHTML = html; document.getElementById('modalOverlay').style.display = 'flex'; setTimeout(() => { const f = document.querySelector('#modalBox input:not([type=hidden])'); if (f) f.focus(); }, 80); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.getElementById('modalOverlay').style.display = 'none'; });
function closeModal(e) { if (!e || e.target === document.getElementById('modalOverlay')) document.getElementById('modalOverlay').style.display = 'none'; }

function openSaleModal() {
    showModal(`
<div class="modal-title">💰 Sale Record Karein</div>
<div class="modal-sub">Direct sale ya product sale</div>
<div class="form-grid">
  <div class="fg span2"><label>Sale Type</label>
    <select id="sm-type" onchange="toggleSaleType()">
      <option value="direct">💰 Direct Sale (sirf amount)</option>
      <option value="product">📦 Product Sale (inventory se)</option>
    </select>
  </div>
  <div class="fg span2" id="sm-prod-row" style="display:none">
    <label>Product</label>
    <select id="sm-product" onchange="autoFillPrice()">${DB.inventory.map(i => `<option value="${i.id}">${i.name} (${i.qty} ${i.unit})</option>`).join('')}</select>
  </div>
  <div class="fg" id="sm-qty-row" style="display:none"><label>Quantity</label><input id="sm-qty" type="number" min="1" value="1" oninput="autoFillPrice()"></div>
  <div class="fg"><label>Amount (PKR)</label><input id="sm-amt" type="number" min="1" placeholder="e.g. 5000"></div>
  <div class="fg span2"><label>Description (optional)</label><input id="sm-desc" placeholder="e.g. Morning sales"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addSale()">✅ Record Karein</button>
</div>`);
}
function autoFillPrice() {
    const invId = parseInt(document.getElementById('sm-product')?.value);
    const qty = parseInt(document.getElementById('sm-qty')?.value) || 1;
    const inv = DB.inventory.find(i => i.id === invId);
    if (inv) { document.getElementById('sm-amt').value = inv.price * qty; }
}
function toggleSaleType() {
    const isProd = document.getElementById('sm-type').value === 'product';
    document.getElementById('sm-prod-row').style.display = isProd ? '' : 'none';
    document.getElementById('sm-qty-row').style.display = isProd ? '' : 'none';
    if (isProd) autoFillPrice();
}
function addSale() {
    const type = document.getElementById('sm-type').value;
    const amt = parseFloat(document.getElementById('sm-amt').value);
    const desc = document.getElementById('sm-desc').value.trim();
    if (!amt || amt <= 0) { toast('Amount enter karein', 'err'); return; }
    let cogs = 0, details = desc || 'Direct sale';
    if (type === 'product') {
        const invId = parseInt(document.getElementById('sm-product').value);
        const inv = DB.inventory.find(i => i.id === invId);
        const qty = parseInt(document.getElementById('sm-qty').value) || 1;
        if (inv) {
            if (qty > inv.qty) { toast(`⚠️ Stock sirf ${inv.qty} ${inv.unit} bacha hai`, 'err'); return; }
            cogs = inv.cost * qty; inv.qty -= qty;
            details = `${inv.name} x${qty} @ ${pkr(amt / qty)}`;
        }
    }
    DB.sales.push({ id: DB.nextId.sale++, type, details, amount: amt, cogs, date: today(), time: nowTime(), createdAt: ts() });
    saveStore(); updateBadges(); closeModal();
    toast('Sale record ho gayi! ✅', 'ok');
    chatContextMsg(`[SYSTEM: Sale — ${details} — ${pkr(amt)}]`);
}

function openExpModal() {
    showModal(`
<div class="modal-title">🧾 Kharcha Record Karein</div>
<div class="modal-sub">Aaj ka kharcha add karein</div>
<div class="form-grid">
  <div class="fg"><label>Category</label>
    <select id="em-cat"><option>Utilities</option><option>Rent</option><option>Salary</option><option>Transport</option><option>Purchase</option><option>Maintenance</option><option>Food & Tea</option><option>Marketing</option><option>Other</option></select>
  </div>
  <div class="fg"><label>Amount (PKR)</label><input id="em-amt" type="number" min="1" placeholder="e.g. 2000"></div>
  <div class="fg span2"><label>Description</label><input id="em-desc" placeholder="e.g. Bijli bill, Dukaan rent"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addExp()">✅ Record Karein</button>
</div>`);
}
function addExp() {
    const cat = document.getElementById('em-cat').value;
    const amt = parseFloat(document.getElementById('em-amt').value);
    const desc = document.getElementById('em-desc').value.trim();
    if (!amt || amt <= 0) { toast('Amount enter karein', 'err'); return; }
    DB.expenses.push({ id: DB.nextId.exp++, category: cat, description: desc || cat, amount: amt, date: today(), time: nowTime(), createdAt: ts() });
    saveStore(); updateBadges(); closeModal();
    toast('Kharcha record ho gaya! ✅', 'ok');
    chatContextMsg(`[SYSTEM: Expense — ${desc || cat} — ${pkr(amt)}]`);
}

function openStockModal() {
    showModal(`
<div class="modal-title">📦 Stock Item Add Karein</div>
<div class="modal-sub">Naya item ya restock</div>
<div class="form-grid">
  <div class="fg span2"><label>Item Name</label><input id="stm-name" placeholder="e.g. Lays Chips"></div>
  <div class="fg"><label>Category</label>
    <select id="stm-cat"><option>Snacks</option><option>Drinks</option><option>Grocery</option><option>Personal Care</option><option>Electronics</option><option>Stationery</option><option>Other</option></select>
  </div>
  <div class="fg"><label>Quantity</label><input id="stm-qty" type="number" min="1" placeholder="e.g. 50"></div>
  <div class="fg"><label>Unit</label><select id="stm-unit"><option>pcs</option><option>kg</option><option>liter</option><option>dozen</option><option>box</option></select></div>
  <div class="fg"><label>Cost Price/Unit</label><input id="stm-cost" type="number" min="0" placeholder="e.g. 45"></div>
  <div class="fg"><label>Sale Price/Unit</label><input id="stm-price" type="number" min="0" placeholder="e.g. 60"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="addStock()">✅ Add Karein</button>
</div>`);
}
function addStock() {
    const name = document.getElementById('stm-name').value.trim();
    const cat = document.getElementById('stm-cat').value;
    const qty = parseInt(document.getElementById('stm-qty').value) || 0;
    const unit = document.getElementById('stm-unit').value;
    const cost = parseFloat(document.getElementById('stm-cost').value) || 0;
    const price = parseFloat(document.getElementById('stm-price').value) || 0;
    if (!name || qty <= 0) { toast('Naam aur qty zaroori', 'err'); return; }
    const exists = DB.inventory.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (exists) { exists.qty += qty; if (cost > 0) exists.cost = cost; if (price > 0) exists.price = price; toast(`${name} restock: +${qty} ✅`, 'ok'); }
    else { DB.inventory.push({ id: DB.nextId.inv++, name, category: cat, qty, unit, cost, price, createdAt: ts() }); toast(`${name} add ho gaya ✅`, 'ok'); }
    saveStore(); updateBadges(); closeModal();
}
function openRestockModal(id) {
    const item = DB.inventory.find(i => i.id === id);
    if (!item) return;
    showModal(`
<div class="modal-title">📦 Restock: ${item.name}</div>
<div class="modal-sub">Current: <strong>${item.qty} ${item.unit}</strong></div>
<div class="form-grid full">
  <div class="fg"><label>Add Quantity</label><input id="rst-qty" type="number" min="1" placeholder="Kitna add karein?"></div>
  <div class="fg"><label>New Cost/Unit</label><input id="rst-cost" type="number" value="${item.cost}"></div>
</div>
<div class="modal-actions">
  <button class="mbtn cancel" onclick="closeModal()">Cancel</button>
  <button class="mbtn primary" onclick="doRestock(${id})">✅ Restock</button>
</div>`);
}
function doRestock(id) {
    const item = DB.inventory.find(i => i.id === id);
    const qty = parseInt(document.getElementById('rst-qty').value) || 0;
    const cost = parseFloat(document.getElementById('rst-cost').value) || item.cost;
    if (qty <= 0) { toast('Qty likhein', 'err'); return; }
    item.qty += qty; item.cost = cost;
    saveStore(); updateBadges(); closeModal(); renderStock();
    toast(`${item.name}: +${qty} ✅`, 'ok');
}

// ══════════════════════════════════════════════════════════════
// TABLE FILTER + CSV EXPORT
// ══════════════════════════════════════════════════════════════
function filterTable(tableId, q) {
    document.querySelectorAll('#' + tableId + ' tbody tr').forEach(r => {
        const d = r.dataset.search || r.textContent.toLowerCase();
        r.style.display = d.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
    });
}

function exportCSV(type) {
    let csv = '', fn = '';
    if (type === 'sales') {
        csv = 'Date,Time,Type,Details,Amount,COGS\n' + DB.sales.map(s => `${s.date},${s.time},${s.type},"${(s.details || '').replace(/"/g, '""')}",${s.amount},${s.cogs || 0}`).join('\n');
        fn = 'sales_' + today() + '.csv';
    } else if (type === 'expenses') {
        csv = 'Date,Time,Category,Description,Amount\n' + DB.expenses.map(e => `${e.date},${e.time},${e.category},"${e.description}",${e.amount}`).join('\n');
        fn = 'expenses_' + today() + '.csv';
    } else if (type === 'udhar') {
        csv = 'Name,Phone,Amount,Date,Notes,Paid\n' + (DB.udhar || []).map(u => `"${u.name}",${u.phone || ''},${u.amount},${u.date},"${u.notes || ''}",${u.paid ? 'Yes' : 'No'}`).join('\n');
        fn = 'udhar_' + today() + '.csv';
    } else if (type === 'report') {
        const s = DB.sales, e = DB.expenses;
        const ts2 = s.reduce((a, x) => a + x.amount, 0), te = e.reduce((a, x) => a + x.amount, 0);
        csv = `Report Generated,${today()}\nTotal Sales,${ts2}\nTotal Expenses,${te}\nNet Profit,${ts2 - te}\n\nSales\n` + s.map(x => `${x.date},${x.time},"${x.details}",${x.amount}`).join('\n');
        fn = 'report_' + today() + '.csv';
    } else {
        csv = 'Name,Category,Qty,Unit,Cost,Price,Margin%\n' + DB.inventory.map(i => `"${i.name}","${i.category || ''}",${i.qty},${i.unit},${i.cost},${i.price},${i.price > 0 ? Math.round((i.price - i.cost) / i.price * 100) : 0}`).join('\n');
        fn = 'inventory_' + today() + '.csv';
    }
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
    a.download = fn; a.click();
    toast(`${fn} download ho raha hai 📥`, 'info');
}

// ══════════════════════════════════════════════════════════════
// COPY CODE (Firebase Setup)
// ══════════════════════════════════════════════════════════════
function copyCode(id) {
    const el = document.getElementById(id);
    if (el) navigator.clipboard.writeText(el.textContent).then(() => toast('Code copy ho gaya! ✅', 'ok'));
}

// ══════════════════════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════════════════════
let toastTimer;
function toast(msg, type = 'ok') {
    const el = document.getElementById('toast');
    el.innerHTML = msg; el.className = 'toast ' + type; el.style.display = 'block'; el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.style.display = 'none'; el.style.opacity = '1'; }, 300); }, 3200);
}

// ══════════════════════════════════════════════════════════════
// AI CHAT
// ══════════════════════════════════════════════════════════════
let chatHistory = [];
let chatBusy = false;

function buildSystemPrompt() {
    const c = DB.config;
    const invList = DB.inventory.map(i => `- ${i.name}: ${i.qty} ${i.unit}, cost ${pkr(i.cost)}, price ${pkr(i.price)}`).join('\n');
    const todaySalesList = DB.sales.filter(s => s.date === today()).map(s => `${s.time}: ${s.details} = ${pkr(s.amount)}`).join('\n') || 'None';
    const todayExpList = DB.expenses.filter(e => e.date === today()).map(e => `${e.time}: ${e.description} = ${pkr(e.amount)}`).join('\n') || 'None';
    const udharList = (DB.udhar || []).filter(u => !u.paid).map(u => `- ${u.name}: ${pkr(u.amount)}`).join('\n') || 'None';
    return `You are AI Munshi v5 — smart business assistant for "${currentUser.shopName}" in ${currentUser.city}, Pakistan.

## IDENTITY
- Help small Pakistani shopkeeper (kirana/general store)
- Language: Roman Urdu + simple English (match user's language)
- Tone: friendly, clear — like WhatsApp chat with trusted friend
- Never use technical jargon

## SHOP DATA
Currency: ${c.currency} | COGS Method: ${c.cogs} | Admin Fee: ${c.feePct}%

## INVENTORY
${invList || 'No inventory'}

## TODAY
Sales: ${todaySalesList}
Expenses: ${todayExpList}
Total Sales: ${pkr(todaySales())} | Expenses: ${pkr(todayExp())} | COGS: ${pkr(todayCogs())} | Net Profit: ${pkr(todayProfit())}

## UDHAR (PENDING CREDIT)
${udharList}
Total Udhar Baqi: ${pkr(totalUdharAmount())}

## WHAT YOU CAN DO
- Explain today/weekly/monthly P&L
- Identify low stock, suggest restock
- Generate WhatsApp promo messages
- Track udhar/credit
- Give practical business advice in Roman Urdu

## FORMAT
- SHORT clear responses
- ✅ confirmations | ⚠️ warnings | 📊 reports | 💡 tips
- P&L: Sales - Expenses - COGS - Fee = Net Profit`;
}

async function callAI(msg, directReturn = false) {
    if (!AI_API_KEY) throw new Error('No API key');
    const payload = {
        model: 'claude-sonnet-4-20250514',
        max_tokens: directReturn ? 600 : 900,
        messages: directReturn
            ? [{ role: 'user', content: msg }]
            : [...chatHistory.slice(-12), { role: 'user', content: msg }]
    };
    if (!directReturn) payload.system = buildSystemPrompt();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': AI_API_KEY, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const m = err.error?.message || 'API error ' + res.status;
        if (res.status === 401) throw new Error('API key galat hai');
        if (res.status === 429) throw new Error('Rate limit — thodi der baad try karein');
        throw new Error(m);
    }
    const d = await res.json();
    return d.content?.map(b => b.text || '').join('') || 'Kuch masla aa gaya.';
}

function chatContextMsg(msg) {
    chatHistory.push({ role: 'user', content: msg });
    chatHistory.push({ role: 'assistant', content: '✅ Done.' });
    if (chatHistory.length > 40) chatHistory = chatHistory.slice(-40);
}

function scrollBottom() { const m = document.getElementById('messages'); if (m) m.scrollTop = m.scrollHeight; }

function appendUserMsg(text) {
    document.getElementById('messages').insertAdjacentHTML('beforeend', `
<div class="mrow user">
  <div class="mavatar user">${(currentUser?.shopName || 'U').substring(0, 2).toUpperCase()}</div>
  <div><div class="bubble">${escHtml(text)}<span class="btime">${nowTime()}</span></div></div>
</div>`);
    scrollBottom();
}

function appendBotMsg(text) {
    const html = text
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code style="background:var(--bg);padding:1px 5px;border-radius:4px;font-family:JetBrains Mono,monospace;font-size:12px">$1</code>')
        .replace(/\n/g, '<br>');
    document.getElementById('messages').insertAdjacentHTML('beforeend', `
<div class="mrow bot">
  <div class="mavatar bot">AI</div>
  <div><div class="bubble">${html}<span class="btime">${nowTime()}</span></div></div>
</div>`);
    scrollBottom();
}

function showTyping() { document.getElementById('messages').insertAdjacentHTML('beforeend', `<div class="mrow bot" id="typing"><div class="mavatar bot">AI</div><div class="typing-ind"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div></div>`); scrollBottom(); }
function hideTyping() { const t = document.getElementById('typing'); if (t) t.remove(); }
function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

async function sendMsg() {
    if (chatBusy) return;
    const inp = document.getElementById('chatInput');
    const txt = inp.value.trim(); if (!txt) return;
    inp.value = ''; autoGrow(inp);
    appendUserMsg(txt);
    chatBusy = true; document.getElementById('sendBtn').disabled = true; showTyping();
    try {
        if (!AI_API_KEY) {
            hideTyping();
            appendBotMsg('⚠️ **AI Key nahi hai!**\n\nAI features ke liye pehle logout karein aur Anthropic API key enter karein.\n\nBaqi sab features bina AI key kaam karti hain.');
            return;
        }
        chatHistory.push({ role: 'user', content: txt });
        const reply = await callAI(txt);
        chatHistory.push({ role: 'assistant', content: reply });
        hideTyping(); appendBotMsg(reply);
        updateBadges();
    } catch (e) {
        hideTyping();
        appendBotMsg('⚠️ Masla: ' + e.message + '\n\nInternet check karein.');
    } finally { chatBusy = false; document.getElementById('sendBtn').disabled = false; }
}

function chipSend(t) { document.getElementById('chatInput').value = t; sendMsg(); }
function fillInput(t) { const i = document.getElementById('chatInput'); i.value = t; i.focus(); autoGrow(i); }
function handleKey(e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); } }
function autoGrow(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px'; }