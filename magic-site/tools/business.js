/* Mr. Morris' Magic Site: Business tools (document engine + calculators) */
(function () {
  'use strict';
  const h = MM.h, el = h.el;
  const round = (v, d = 2) => { const p = 10 ** d; return Math.round((v + Number.EPSILON) * p) / p; };
  const num = v => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(n) ? n : 0; };
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (iso, d) => { const t = new Date(iso + 'T12:00:00'); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); };
  const CURRENCIES = [['USD', 'US Dollar ($)'], ['EUR', 'Euro (€)'], ['GBP', 'British Pound (£)'], ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['NZD', 'New Zealand Dollar'], ['MXN', 'Mexican Peso'], ['JPY', 'Japanese Yen (¥)'], ['CNY', 'Chinese Yuan'], ['INR', 'Indian Rupee (₹)'], ['CHF', 'Swiss Franc'], ['SEK', 'Swedish Krona'], ['NOK', 'Norwegian Krone'], ['DKK', 'Danish Krone'], ['PLN', 'Polish Złoty'], ['BRL', 'Brazilian Real'], ['ZAR', 'South African Rand'], ['NGN', 'Nigerian Naira'], ['KES', 'Kenyan Shilling'], ['PHP', 'Philippine Peso'], ['SGD', 'Singapore Dollar'], ['HKD', 'Hong Kong Dollar'], ['KRW', 'South Korean Won'], ['AED', 'UAE Dirham'], ['SAR', 'Saudi Riyal'], ['TRY', 'Turkish Lira']];
  const fmtCache = {};
  const money = (v, cur = 'USD', display = 'symbol') => { const k = cur + display; try { fmtCache[k] = fmtCache[k] || new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, currencyDisplay: display }); return fmtCache[k].format(v || 0); } catch { return cur + ' ' + (v || 0).toFixed(2); } };
  const pct = (v, d = 2) => isFinite(v) ? round(v, d).toLocaleString(undefined, { maximumFractionDigits: d }) + '%' : '-';
  const nfmt = (v, d = 2) => isFinite(v) ? Number(v).toLocaleString(undefined, { maximumFractionDigits: d }) : '-';
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  /* ================= document engine ================= */
  const KINDS = {
    'invoice-generator': { title: 'INVOICE', file: 'invoice', num: 'Invoice #', prefix: 'INV-', date: 'Invoice date', due: ['Due date', 14], from: 'From', to: 'Bill to', cols: 'price', tax: true, disc: true, ship: true, paid: true, notes: 'Thank you for your business!', terms: 'Payment is due within 14 days. Please include the invoice number with your payment.' },
    'receipt-generator': { title: 'RECEIPT', file: 'receipt', num: 'Receipt #', prefix: 'RCPT-', date: 'Payment date', from: 'From', to: 'Received from', cols: 'price', tax: true, disc: true, ship: true, method: true, stamp: 'PAID', notes: 'Thank you! This receipt confirms your payment in full.' },
    'quote-generator': { title: 'QUOTE', file: 'quote', num: 'Quote #', prefix: 'Q-', date: 'Quote date', due: ['Valid until', 30], from: 'From', to: 'Prepared for', cols: 'price', tax: true, disc: true, ship: true, sign: 'Accepted by', notes: 'We would love to work with you. Questions? Just reply to this quote.', terms: 'Prices are valid until the date above. Work begins once the quote is signed.' },
    'bill-generator': { title: 'BILL', file: 'bill', num: 'Bill #', prefix: 'B-', date: 'Date', from: 'From', to: 'Customer', cols: 'price', tax: true, disc: true, notes: 'Thank you!' },
    'expense-report': { title: 'EXPENSE REPORT', file: 'expense-report', num: 'Report #', prefix: 'EXP-', date: 'Submitted', from: 'Employee', to: 'Submitted to', cols: 'expense', advance: true, extra: [['period', 'Period', 'September 2026'], ['purpose', 'Purpose', 'Conference travel'], ['dept', 'Department', 'Business Ed']], sign: 'Approved by', notes: 'Receipts are attached for every item over $25.' },
    'packing-slip': { title: 'PACKING SLIP', file: 'packing-slip', num: 'Order #', prefix: 'ORD-', date: 'Ship date', from: 'Ship from', to: 'Ship to', cols: 'packing', extra: [['carrier', 'Carrier', 'UPS Ground'], ['tracking', 'Tracking #', ''], ['weight', 'Weight', '']], notes: 'Please check your items. Contact us within 7 days if anything is missing or damaged.' },
    'purchase-order': { title: 'PURCHASE ORDER', file: 'purchase-order', num: 'PO #', prefix: 'PO-', date: 'Order date', due: ['Deliver by', 21], from: 'Buyer', to: 'Vendor', shipTo: true, cols: 'price', tax: true, disc: true, ship: true, extra: [['payterms', 'Payment terms', 'Net 30']], sign: 'Authorized by', notes: 'Please reference the PO number on all invoices and shipping documents.' },
    'proforma-invoice': { title: 'PROFORMA INVOICE', file: 'proforma-invoice', num: 'Proforma #', prefix: 'PF-', date: 'Date', due: ['Valid until', 30], from: 'Seller', to: 'Buyer', shipTo: true, cols: 'price', tax: true, disc: true, ship: true, extra: [['incoterms', 'Terms of sale', 'FOB'], ['origin', 'Country of origin', 'United States'], ['shipdate', 'Est. ship date', '']], notes: 'This is a proforma invoice: a preliminary bill for quotes and customs. It is not a demand for payment.' },
    'credit-note': { title: 'CREDIT NOTE', file: 'credit-note', num: 'Credit note #', prefix: 'CN-', date: 'Date', from: 'From', to: 'Credit to', cols: 'price', tax: true, totalLabel: 'Total credit', extra: [['orig', 'Original invoice #', 'INV-0007'], ['reason', 'Reason', 'Returned item']], notes: 'This amount has been credited to your account and will be applied to your next invoice or refunded.' },
    'invoice-hours': { title: 'INVOICE', file: 'timesheet-invoice', num: 'Invoice #', prefix: 'INV-', date: 'Invoice date', due: ['Due date', 14], from: 'From', to: 'Bill to', cols: 'hours', tax: true, disc: true, paid: true, extra: [['period', 'Work period', '']], notes: 'Thanks for the work together!', terms: 'Payment due within 14 days.' },
  };
  const COLS = {
    price: [['desc', 'Description', 'text', 0.52], ['qty', 'Qty', 'num', 0.1], ['price', 'Unit price', 'money', 0.18], ['amount', 'Amount', 'calc', 0.2]],
    expense: [['date', 'Date', 'date', 0.16], ['cat', 'Category', 'text', 0.18], ['desc', 'Description', 'text', 0.44], ['amount', 'Amount', 'money', 0.22]],
    packing: [['desc', 'Item', 'text', 0.5], ['sku', 'SKU', 'text', 0.2], ['ordered', 'Ordered', 'num', 0.15], ['shipped', 'Shipped', 'num', 0.15]],
    hours: [['date', 'Date', 'date', 0.16], ['desc', 'Task', 'text', 0.42], ['hours', 'Hours', 'num', 0.12], ['rate', 'Rate', 'money', 0.14], ['amount', 'Amount', 'calc', 0.16]],
  };
  const sampleItems = cols => ({
    price: [{ desc: 'Website design (5 pages)', qty: 1, price: 1200 }, { desc: 'Logo refresh', qty: 1, price: 350 }, { desc: 'Printed flyers (box of 250)', qty: 2, price: 45.5 }],
    expense: [{ date: today(), cat: 'Travel', desc: 'Train ticket to conference', amount: 86.4 }, { date: today(), cat: 'Meals', desc: 'Lunch with student team', amount: 42.15 }, { date: today(), cat: 'Lodging', desc: 'Hotel, 2 nights', amount: 278 }],
    packing: [{ desc: 'Robotics kit', sku: 'RB-100', ordered: 2, shipped: 2 }, { desc: 'Spare battery pack', sku: 'BT-22', ordered: 4, shipped: 3 }, { desc: 'Quick-start guide', sku: 'DOC-1', ordered: 2, shipped: 2 }],
    hours: [{ date: addDays(today(), -4), desc: 'Planning meeting', hours: 1.5, rate: 60 }, { date: addDays(today(), -3), desc: 'Build lesson slides', hours: 4, rate: 60 }, { date: addDays(today(), -1), desc: 'Edit and deliver', hours: 2.25, rate: 60 }],
  })[cols];
  function blankDoc(K) {
    const d = {
      logo: '', accent: '#481194', currency: 'USD', paper: 'letter',
      number: K.prefix + '0001', date: today(), due: K.due ? addDays(today(), K.due[1]) : '',
      from: { name: 'Your Business Name', lines: '123 Main Street\nSpringfield, ST 00000\nhello@yourbusiness.com · (555) 010-0000' },
      to: { name: 'Client Name', lines: 'Client Company\n456 Oak Avenue\nRiverside, ST 00000' },
      shipTo: { name: '', lines: '' },
      items: sampleItems(K.cols), taxLabel: 'Tax', taxRate: K.tax ? 8 : 0, discType: '%', disc: 0, shipping: 0, paid: 0, advance: 0, method: 'Credit card',
      notes: K.notes || '', terms: K.terms || '', extra: Object.fromEntries((K.extra || []).map(([k, , v]) => [k, v])),
    };
    return d;
  }
  function totals(K, d) {
    const r = { sub: 0, discount: 0, tax: 0, shipping: 0, total: 0, paid: 0, balance: 0, hours: 0, ordered: 0, shipped: 0 };
    d.items.forEach(it => {
      if (K.cols === 'price') r.sub += num(it.qty) * num(it.price);
      if (K.cols === 'hours') { r.sub += num(it.hours) * num(it.rate); r.hours += num(it.hours); }
      if (K.cols === 'expense') r.sub += num(it.amount);
      if (K.cols === 'packing') { r.ordered += num(it.ordered); r.shipped += num(it.shipped); }
    });
    r.sub = round(r.sub);
    if (K.disc) r.discount = round(d.discType === '%' ? r.sub * num(d.disc) / 100 : Math.min(num(d.disc), r.sub));
    if (K.tax) r.tax = round((r.sub - r.discount) * num(d.taxRate) / 100);
    if (K.ship) r.shipping = round(num(d.shipping));
    r.total = round(r.sub - r.discount + r.tax + r.shipping);
    if (K.paid) { r.paid = round(num(d.paid)); r.balance = round(r.total - r.paid); }
    if (K.advance) { r.paid = round(num(d.advance)); r.balance = round(r.total - r.paid); }
    if (K.stamp) { r.paid = r.total; r.balance = 0; }
    return r;
  }
  const itemAmount = (K, it) => K.cols === 'price' ? num(it.qty) * num(it.price) : K.cols === 'hours' ? num(it.hours) * num(it.rate) : num(it.amount);
  function totalRows(K, d, t, m) {
    const rows = [];
    if (K.cols === 'packing') { rows.push(['Items ordered', nfmt(t.ordered)], ['Items shipped', nfmt(t.shipped), true]); if (t.ordered !== t.shipped) rows.push(['Back-ordered', nfmt(t.ordered - t.shipped)]); return rows; }
    if (K.cols === 'hours') rows.push(['Total hours', nfmt(t.hours)]);
    rows.push(['Subtotal', m(t.sub)]);
    if (K.disc && t.discount) rows.push([`Discount${d.discType === '%' ? ` (${nfmt(num(d.disc))}%)` : ''}`, '−' + m(t.discount)]);
    if (K.tax && num(d.taxRate)) rows.push([`${d.taxLabel || 'Tax'} (${nfmt(num(d.taxRate), 3)}%)`, m(t.tax)]);
    if (K.ship && t.shipping) rows.push(['Shipping', m(t.shipping)]);
    rows.push([K.totalLabel || 'Total', m(t.total), true]);
    if (K.paid && t.paid) rows.push(['Amount paid', '−' + m(t.paid)], ['Balance due', m(t.balance), true]);
    if (K.advance && t.paid) rows.push(['Less advances', '−' + m(t.paid)], [t.balance >= 0 ? 'Amount owed to employee' : 'Amount to return', m(Math.abs(t.balance)), true]);
    if (K.stamp) rows.push([`Paid by ${d.method || 'payment'}`, m(t.total)]);
    return rows;
  }
  function metaRows(K, d) {
    const fd = iso => { if (!iso) return ''; const t = new Date(iso + 'T12:00:00'); return isNaN(t) ? iso : t.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); };
    const r = [[K.num, d.number], [K.date, fd(d.date)]];
    if (K.due && d.due) r.push([K.due[0], fd(d.due)]);
    (K.extra || []).forEach(([k, l]) => { if ((d.extra[k] || '').trim()) r.push([l, d.extra[k]]); });
    return r;
  }

  const PAPER_CSS = `
.biz-paper{background:#fff;color:#1f2430;font:13px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;padding:36px 38px;border:2.5px solid var(--line);border-radius:10px;box-shadow:var(--shadow);min-height:600px;position:relative;overflow:hidden}
.biz-paper h1{font:800 28px/1.1 system-ui,sans-serif;letter-spacing:1px;margin:0;text-align:right}
.biz-paper .top{display:flex;justify-content:space-between;gap:20px;align-items:flex-start}
.biz-paper .logo{max-width:170px;max-height:70px;object-fit:contain}
.biz-paper .meta{margin-top:8px;border-collapse:collapse;margin-left:auto}
.biz-paper .meta td{padding:1px 0 1px 14px;text-align:right}.biz-paper .meta td:first-child{color:#6b7280}
.biz-paper .parties{display:flex;gap:28px;margin:26px 0 20px;flex-wrap:wrap}
.biz-paper .parties div{flex:1;min-width:150px;white-space:pre-line}
.biz-paper .lab{font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:#6b7280;margin-bottom:3px}
.biz-paper .nm{font-weight:700;font-size:14px}
.biz-paper table.items{width:100%;border-collapse:collapse;margin-top:6px}
.biz-paper table.items th{color:#fff;text-align:left;padding:7px 8px;font-size:12px}
.biz-paper table.items td{padding:7px 8px;border-bottom:1px solid #e5e7eb;vertical-align:top}
.biz-paper .r{text-align:right!important;white-space:nowrap}
.biz-paper .tot{margin:14px 0 0 auto;border-collapse:collapse;min-width:260px}
.biz-paper .tot td{padding:4px 8px}.biz-paper .tot td:last-child{text-align:right;white-space:nowrap}
.biz-paper .tot tr.b td{font-weight:800;font-size:15px;border-top:2px solid #1f2430}
.biz-paper .notes{margin-top:24px;white-space:pre-line}
.biz-paper .sign{margin-top:38px;display:flex;gap:30px}.biz-paper .sign div{flex:1;border-top:1.5px solid #1f2430;padding-top:4px;font-size:12px;color:#6b7280}
.biz-paper .stamp{position:absolute;top:150px;right:40px;transform:rotate(-14deg);border:5px solid;border-radius:12px;padding:4px 18px;font:900 40px system-ui,sans-serif;letter-spacing:4px;opacity:.78}
@media print{body *{visibility:hidden!important}.biz-paper,.biz-paper *{visibility:visible!important}.biz-paper{position:absolute;left:0;top:0;width:100%;border:0;box-shadow:none;border-radius:0;padding:0}@page{margin:14mm}}
.biz-items{width:100%;border-collapse:collapse}.biz-items td{padding:3px 3px;vertical-align:top}.biz-items input{padding:6px 7px;font-size:14px}
.biz-items th{font:600 12px var(--display);text-align:left;padding:0 3px;color:var(--muted)}
`;
  function preview(K, d) {
    const m = v => money(v, d.currency); const t = totals(K, d); const ac = d.accent || '#481194';
    const cols = COLS[K.cols];
    const cell = (c, it) => c[2] === 'calc' ? m(itemAmount(K, it)) : c[2] === 'money' ? m(num(it[c[0]])) : c[2] === 'num' ? nfmt(num(it[c[0]]), 3) : (it[c[0]] ?? '');
    const p = el('div', { class: 'biz-paper' },
      el('div', { class: 'top' }, el('div', null, d.logo ? el('img', { class: 'logo', src: d.logo, alt: 'logo' }) : el('div', { style: `font:800 20px system-ui;color:${ac}` }, d.from.name)),
        el('div', null, el('h1', { style: `color:${ac}` }, K.title), el('table', { class: 'meta' }, el('tbody', null, metaRows(K, d).map(([a, b]) => el('tr', null, el('td', null, a), el('td', null, b))))))),
      el('div', { class: 'parties' }, el('div', null, el('div', { class: 'lab' }, K.from), el('div', { class: 'nm' }, d.from.name), d.from.lines), el('div', null, el('div', { class: 'lab' }, K.to), el('div', { class: 'nm' }, d.to.name), d.to.lines),
        K.shipTo && (d.shipTo.name || d.shipTo.lines) ? el('div', null, el('div', { class: 'lab' }, 'Ship to'), el('div', { class: 'nm' }, d.shipTo.name), d.shipTo.lines) : null),
      el('table', { class: 'items' }, el('thead', null, el('tr', { style: `background:${ac}` }, cols.map(c => el('th', { class: c[2] === 'text' || c[2] === 'date' ? '' : 'r', style: `width:${c[3] * 100}%` }, c[1])))),
        el('tbody', null, d.items.map(it => el('tr', null, cols.map(c => el('td', { class: c[2] === 'text' || c[2] === 'date' ? '' : 'r' }, cell(c, it))))))),
      el('table', { class: 'tot' }, el('tbody', null, totalRows(K, d, t, m).map(([a, b, bold]) => el('tr', { class: bold ? 'b' : '', style: bold ? `color:${ac}` : '' }, el('td', null, a), el('td', null, b))))),
      d.notes ? el('div', { class: 'notes' }, el('div', { class: 'lab' }, 'Notes'), d.notes) : null,
      d.terms ? el('div', { class: 'notes', style: 'margin-top:12px' }, el('div', { class: 'lab' }, 'Terms'), d.terms) : null,
      K.sign ? el('div', { class: 'sign' }, el('div', null, K.sign + ' · signature'), el('div', null, 'Date')) : null,
      K.stamp ? el('div', { class: 'stamp', style: `color:${ac};border-color:${ac}` }, K.stamp) : null);
    return p;
  }

  async function makePDF(K, d) {
    const PDFLib = await h.vendor('pdf-lib');
    const { PDFDocument, StandardFonts, rgb, degrees } = PDFLib;
    const doc = await PDFDocument.create();
    doc.setTitle(`${K.title} ${d.number}`); doc.setCreator("Mr. Morris' Magic Site"); doc.setProducer('pdf-lib');
    const F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
    const okCache = new Map();
    const safe = (font, s) => { s = String(s ?? '').replace(/[   ]/g, ' ').replace(/\t/g, ' '); let o = ''; for (const ch of s) { let ok = okCache.get(ch); if (ok == null) { try { font.widthOfTextAtSize(ch, 10); ok = true; } catch { ok = false; } okCache.set(ch, ok); } o += ok ? ch : '?'; } return o; };
    const m = v => { const a = money(v, d.currency); const s = safe(F, a); return s.includes('?') ? money(v, d.currency, 'code').replace(/[  ]/g, ' ') : s; };
    const hex = c => { const x = (c || '#481194').replace('#', ''); const f = x.length === 3 ? [...x].map(y => y + y).join('') : x; return rgb(parseInt(f.slice(0, 2), 16) / 255, parseInt(f.slice(2, 4), 16) / 255, parseInt(f.slice(4, 6), 16) / 255); };
    const AC = hex(d.accent), INK = rgb(0.12, 0.14, 0.19), MUTED = rgb(0.42, 0.45, 0.5), LINE = rgb(0.88, 0.89, 0.91);
    const [PW, PH] = d.paper === 'a4' ? [595.28, 841.89] : [612, 792];
    const M = 46, W = PW - 2 * M;
    let page = doc.addPage([PW, PH]); let y = PH - M;
    const text = (s, x, yy, o = {}) => { const f = o.bold ? FB : F, sz = o.size || 10; s = safe(f, s); let xx = x; if (o.align === 'right') xx = x - f.widthOfTextAtSize(s, sz); if (o.align === 'center') xx = x - f.widthOfTextAtSize(s, sz) / 2; page.drawText(s, { x: xx, y: yy, size: sz, font: f, color: o.color || INK }); };
    const wrap = (s, width, sz = 10, f = F) => { const out = []; String(s ?? '').split('\n').forEach(par => { const words = safe(f, par).split(/(\s+)/); let line = ''; words.forEach(w => { const t = line + w; if (f.widthOfTextAtSize(t.trimEnd(), sz) <= width || !line.trim()) { if (f.widthOfTextAtSize(t.trimEnd(), sz) > width && !line.trim()) { let cut = ''; for (const ch of w) { if (f.widthOfTextAtSize(cut + ch, sz) > width) { out.push(cut); cut = ''; } cut += ch; } line = cut; } else line = t; } else { out.push(line.trimEnd()); line = w.trimStart(); } }); out.push(line.trimEnd()); }); return out; };
    const newPage = () => { page = doc.addPage([PW, PH]); y = PH - M; };
    const need = hh => { if (y - hh < M + 24) { newPage(); return true; } return false; };
    // header
    let logoH = 0;
    if (d.logo) {
      try {
        let bytes, isPng = /^data:image\/png/.test(d.logo), isJpg = /^data:image\/jpe?g/.test(d.logo);
        let src = d.logo;
        if (!isPng && !isJpg) { const img = await h.loadImage(d.logo); const { c, ctx } = h.canvas(img.naturalWidth, img.naturalHeight); ctx.drawImage(img, 0, 0); src = c.toDataURL('image/png'); isPng = true; }
        bytes = Uint8Array.from(atob(src.split(',')[1]), ch => ch.charCodeAt(0));
        const im = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const sc = Math.min(160 / im.width, 64 / im.height, 1); logoH = im.height * sc;
        page.drawImage(im, { x: M, y: y - logoH, width: im.width * sc, height: logoH });
      } catch (e) { console.warn(e); }
    } else { text(d.from.name, M, y - 18, { bold: true, size: 17, color: AC }); logoH = 22; }
    text(K.title, PW - M, y - 22, { bold: true, size: K.title.length > 14 ? 20 : 24, color: AC, align: 'right' });
    let my = y - 42;
    metaRows(K, d).forEach(([a, b]) => { text(b, PW - M, my, { align: 'right' }); text(a, PW - M - 8 - Math.max(90, F.widthOfTextAtSize(safe(F, b), 10)), my, { color: MUTED, align: 'right' }); my -= 14; });
    y = Math.min(y - logoH - 20, my - 10);
    // parties
    const parts = [[K.from, d.from], [K.to, d.to]]; if (K.shipTo && (d.shipTo.name || d.shipTo.lines)) parts.push(['Ship to', d.shipTo]);
    const pw = (W - 20 * (parts.length - 1)) / parts.length; let lowest = y;
    parts.forEach(([lab, p], i) => { const x = M + i * (pw + 20); let yy = y; text(lab.toUpperCase(), x, yy, { bold: true, size: 8.5, color: MUTED }); yy -= 15; wrap(p.name, pw, 11, FB).forEach(l => { text(l, x, yy, { bold: true, size: 11 }); yy -= 14; }); wrap(p.lines, pw).forEach(l => { text(l, x, yy); yy -= 13; }); lowest = Math.min(lowest, yy); });
    y = lowest - 16;
    // items table
    const cols = COLS[K.cols]; const xs = []; let acc = M; cols.forEach(c => { xs.push(acc); acc += c[3] * W; });
    const right = c => !(c[2] === 'text' || c[2] === 'date');
    const head = () => { page.drawRectangle({ x: M, y: y - 20, width: W, height: 22, color: AC }); cols.forEach((c, i) => text(c[1], right(c) ? xs[i] + c[3] * W - 6 : xs[i] + 6, y - 13.5, { bold: true, size: 9.5, color: rgb(1, 1, 1), align: right(c) ? 'right' : 'left' })); y -= 24; };
    head();
    d.items.forEach(it => {
      const vals = cols.map(c => c[2] === 'calc' ? m(itemAmount(K, it)) : c[2] === 'money' ? m(num(it[c[0]])) : c[2] === 'num' ? nfmt(num(it[c[0]]), 3) : String(it[c[0]] ?? ''));
      const lines = cols.map((c, i) => right(c) ? [vals[i]] : wrap(vals[i], c[3] * W - 12));
      const rh = Math.max(...lines.map(l => l.length)) * 13 + 9;
      if (need(rh)) head();
      lines.forEach((ls, i) => ls.forEach((l, j) => text(l, right(cols[i]) ? xs[i] + cols[i][3] * W - 6 : xs[i] + 6, y - 12 - j * 13, { align: right(cols[i]) ? 'right' : 'left' })));
      y -= rh; page.drawLine({ start: { x: M, y: y + 2 }, end: { x: M + W, y: y + 2 }, thickness: 0.7, color: LINE });
    });
    // totals
    y -= 8;
    const tr = totalRows(K, d, totals(K, d), m);
    need(tr.length * 18 + 10);
    tr.forEach(([a, b, bold]) => { if (bold) page.drawLine({ start: { x: PW - M - 240, y: y + 3 }, end: { x: PW - M, y: y + 3 }, thickness: 1.3, color: INK }); text(a, PW - M - 240, y - 11, { bold, size: bold ? 11.5 : 10, color: bold ? AC : INK }); text(b, PW - M, y - 11, { bold, size: bold ? 11.5 : 10, align: 'right', color: bold ? AC : INK }); y -= bold ? 20 : 16; });
    if (K.stamp) { const p0 = doc.getPages()[0], a = 14 * Math.PI / 180, tw = FB.widthOfTextAtSize(K.stamp, 40), ox = PW - M - tw - 50, oy = PH - 250; p0.drawRectangle({ x: ox, y: oy, width: tw + 28, height: 54, borderColor: AC, borderWidth: 4, borderOpacity: 0.6, rotate: degrees(14) }); p0.drawText(K.stamp, { x: ox + 14 * Math.cos(a) - 13 * Math.sin(a), y: oy + 14 * Math.sin(a) + 13 * Math.cos(a), size: 40, font: FB, color: AC, opacity: 0.6, rotate: degrees(14) }); }
    // notes & terms
    const block = (lab, s) => { if (!s || !s.trim()) return; y -= 16; const ls = wrap(s, W); need(30 + Math.min(ls.length, 10) * 13); text(lab.toUpperCase(), M, y, { bold: true, size: 8.5, color: MUTED }); y -= 14; ls.forEach(l => { if (need(14)) { } text(l, M, y); y -= 13; }); };
    y -= 10; block('Notes', d.notes); block('Terms', d.terms);
    if (K.sign) { y -= 24; need(50); y -= 26; [[M, K.sign + ' · signature'], [M + W * 0.6, 'Date']].forEach(([x, l], i) => { page.drawLine({ start: { x, y }, end: { x: x + (i ? W * 0.4 : W * 0.52), y }, thickness: 1, color: INK }); text(l, x, y - 12, { size: 9, color: MUTED }); }); }
    const pages = doc.getPages(); pages.forEach((p, i) => { const s = safe(F, `${K.title} ${d.number} · Page ${i + 1} of ${pages.length}`); p.drawText(s, { x: PW / 2 - F.widthOfTextAtSize(s, 8.5) / 2, y: 24, size: 8.5, font: F, color: MUTED }); });
    return new Blob([await doc.save()], { type: 'application/pdf' });
  }

  function docTool(id) {
    return (root) => {
      const K = KINDS[id], KEY = 'mm-biz-' + id;
      let d = Object.assign(blankDoc(K), load(KEY) || {});
      d.extra = Object.assign(blankDoc(K).extra, d.extra || {});
      root.append(el('style', null, PAPER_CSS));
      const prevBox = el('div');
      const savedNote = el('small', { class: 'mm-muted' });
      const persist = h.debounce(() => { const ok = save(KEY, d); savedNote.textContent = ok ? '✓ Draft saved in this browser ' + new Date().toLocaleTimeString() : '⚠️ Could not save the draft (storage full? try a smaller logo)'; }, 500);
      const repaint = () => { prevBox.innerHTML = ''; prevBox.append(preview(K, d)); persist(); };
      const form = el('div', { style: 'display:flex;flex-direction:column;gap:14px' });
      const inp = (obj, k, props = {}, label) => { const i = props.multiline ? h.textarea({ rows: props.rows || 3, value: obj[k] ?? '', style: 'font-family:var(--font);min-height:0' }) : h.input(Object.assign({ value: obj[k] ?? '' }, props)); i.oninput = () => { obj[k] = i.value; repaint(); }; return label ? h.field(label, i) : i; };
      const itemsBox = el('div');
      const drawItems = () => {
        itemsBox.innerHTML = ''; const cols = COLS[K.cols];
        const tb = el('tbody');
        d.items.forEach((it, i) => {
          const tr = el('tr');
          cols.forEach(c => {
            if (c[2] === 'calc') { const s = el('span', { class: 'mm-mono', style: 'display:block;padding:7px 2px;text-align:right;white-space:nowrap' }, money(itemAmount(K, it), d.currency)); tr.append(el('td', null, s)); return; }
            const i2 = h.input({ value: it[c[0]] ?? '', type: c[2] === 'date' ? 'date' : c[2] === 'text' ? 'text' : 'number', step: 'any', placeholder: c[1], style: c[2] === 'text' ? '' : 'text-align:right' });
            i2.oninput = () => { it[c[0]] = c[2] === 'num' || c[2] === 'money' ? i2.value : i2.value; repaint(); const calc = tr.querySelector('.mm-mono'); if (calc) calc.textContent = money(itemAmount(K, it), d.currency); };
            tr.append(el('td', { style: c[2] === 'text' ? 'min-width:140px' : 'min-width:70px' }, i2));
          });
          tr.append(el('td', { style: 'white-space:nowrap' }, h.btn('↑', () => { if (i) { [d.items[i - 1], d.items[i]] = [d.items[i], d.items[i - 1]]; drawItems(); repaint(); } }, 'small'), ' ', h.btn('✕', () => { d.items.splice(i, 1); drawItems(); repaint(); }, 'small danger')));
          tb.append(tr);
        });
        itemsBox.append(el('div', { style: 'overflow-x:auto' }, el('table', { class: 'biz-items' }, el('thead', null, el('tr', null, cols.map(c => el('th', { style: c[2] === 'text' ? '' : 'text-align:right' }, c[1])), el('th'))), tb)),
          h.btn('＋ Add line', () => { const blank = { price: { desc: '', qty: 1, price: 0 }, expense: { date: today(), cat: '', desc: '', amount: 0 }, packing: { desc: '', sku: '', ordered: 1, shipped: 1 }, hours: { date: today(), desc: '', hours: 1, rate: d.items.at(-1)?.rate ?? 50 } }[K.cols]; d.items.push(blank); drawItems(); repaint(); itemsBox.querySelector('tbody tr:last-child input')?.focus(); }, 'teal'));
      };
      const logoIn = h.drop({ accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif', label: 'Logo (optional)', onFiles: async ([f]) => {
        try { const img = await h.loadImage(f); const sc = Math.min(1, 600 / img.naturalWidth, 240 / img.naturalHeight); const { c, ctx } = h.canvas(img.naturalWidth * sc, img.naturalHeight * sc); ctx.drawImage(img, 0, 0, c.width, c.height); d.logo = c.toDataURL('image/png'); repaint(); h.toast('Logo added'); } catch (e) { h.toast(e.message, 'err'); }
      } });
      logoIn.style.padding = '10px';
      const sel = (obj, k, list, label) => { const s = h.select(list, obj[k]); s.onchange = () => { obj[k] = s.value; if (k === 'currency') drawItems(); repaint(); }; return h.field(label, s); };
      const color = h.color(d.accent); color.oninput = () => { d.accent = color.value; repaint(); };
      const party = (lab, obj) => h.section(lab, inp(obj, 'name', { placeholder: 'Name or business' }, 'Name'), el('div', { style: 'margin-top:6px' }, inp(obj, 'lines', { multiline: true, rows: 3 }, 'Address, email, phone')));
      const build = () => {
        form.innerHTML = '';
        form.append(
          h.section('Details', el('div', { class: 'mm-row' }, inp(d, 'number', {}, K.num), inp(d, 'date', { type: 'date' }, K.date), K.due ? inp(d, 'due', { type: 'date' }, K.due[0]) : null),
            (K.extra || []).length ? el('div', { class: 'mm-row', style: 'margin-top:8px' }, K.extra.map(([k, l]) => inp(d.extra, k, {}, l))) : null,
            el('div', { class: 'mm-row', style: 'margin-top:8px;align-items:end' }, K.cols !== 'packing' ? sel(d, 'currency', CURRENCIES, 'Currency') : null, sel(d, 'paper', [['letter', 'US Letter'], ['a4', 'A4']], 'Paper'), h.field('Accent color', color)),
            el('div', { class: 'mm-row', style: 'margin-top:8px;align-items:center' }, el('div', { style: 'flex:1;min-width:180px' }, logoIn), d.logo ? h.btn('Remove logo', () => { d.logo = ''; build(); repaint(); }, 'small danger') : null)),
          h.grid(party(K.from, d.from), party(K.to, d.to)), K.shipTo ? party('Ship to (if different)', d.shipTo) : '',
          h.section(K.cols === 'expense' ? 'Expenses' : K.cols === 'hours' ? 'Time entries' : K.cols === 'packing' ? 'Items in this shipment' : 'Line items', itemsBox),
          K.cols !== 'packing' ? h.section('Totals', el('div', { class: 'mm-row' },
            K.tax ? inp(d, 'taxLabel', {}, 'Tax name') : null, K.tax ? inp(d, 'taxRate', { type: 'number', step: 'any' }, 'Tax rate %') : null,
            K.disc ? sel(d, 'discType', [['%', 'Discount %'], ['amt', 'Discount amount']], 'Discount type') : null, K.disc ? inp(d, 'disc', { type: 'number', step: 'any' }, 'Discount') : null,
            K.ship ? inp(d, 'shipping', { type: 'number', step: 'any' }, 'Shipping') : null, K.paid ? inp(d, 'paid', { type: 'number', step: 'any' }, 'Amount already paid') : null,
            K.advance ? inp(d, 'advance', { type: 'number', step: 'any' }, 'Advances received') : null, K.method ? sel(d, 'method', ['Cash', 'Credit card', 'Debit card', 'Check', 'Bank transfer', 'PayPal', 'Venmo', 'Zelle', 'Other'].map(x => [x, x]), 'Paid by') : null)) : '',
          h.section('Notes & terms', inp(d, 'notes', { multiline: true, rows: 3 }, 'Notes'), K.terms !== undefined || d.terms ? el('div', { style: 'margin-top:6px' }, inp(d, 'terms', { multiline: true, rows: 2 }, 'Terms')) : null));
        drawItems();
      };
      const fileBase = () => `${K.file}-${String(d.number).replace(/[^\w-]+/g, '_')}`;
      const actions = el('div', { class: 'mm-row mm-noprint', style: 'position:sticky;top:76px;z-index:5;background:var(--bg);padding:8px 0' },
        h.btn('⬇ Download PDF', e => h.busy(e.currentTarget, async () => h.download(await makePDF(K, d), fileBase() + '.pdf')), 'primary'),
        h.btn('🖨 Print', () => window.print()),
        h.btn('Save as file (.json)', () => h.download(JSON.stringify(d, null, 2), fileBase() + '.json', 'application/json')),
        (() => { const i = el('input', { type: 'file', accept: '.json', hidden: true, onchange: async () => { try { const v = JSON.parse(await i.files[0].text()); if (!v || !Array.isArray(v.items)) throw new Error('That file is not a saved document'); d = Object.assign(blankDoc(K), v); build(); repaint(); h.toast('Document loaded'); } catch (e) { h.toast(e.message, 'err'); } i.value = ''; } }); return el('span', null, i, h.btn('Open saved file', () => i.click())); })(),
        h.btn('Next number', () => { d.number = String(d.number).replace(/(\d+)(?!.*\d)/, n => String(+n + 1).padStart(n.length, '0')); d.date = today(); if (K.due) d.due = addDays(today(), K.due[1]); build(); repaint(); }),
        h.btn('Start fresh', () => { if (!confirm('Clear this draft and start again with the example?')) return; d = blankDoc(K); build(); repaint(); }, 'danger'), savedNote);
      root.append(actions, el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:16px;align-items:start' }, form, el('div', { style: 'position:sticky;top:130px' }, prevBox)),
        h.note('Everything stays in this browser: your draft autosaves here, and the PDF is built on your device.'));
      build(); repaint();
    };
  }
  Object.keys(KINDS).forEach(id => MM.tool(id, docTool(id)));

  /* ================= calculator engine ================= */
  const CUR_KEY = 'mm-biz-cur';
  function calcTool(spec) {
    return (root) => {
      let cur = localStorage.getItem(CUR_KEY) || 'USD';
      let mode = 0; const vals = {};
      const modes = spec.modes || [spec];
      const inBox = el('div', { style: 'display:grid;gap:10px' }); const outBox = el('div', { style: 'display:flex;flex-direction:column;gap:12px' });
      const m = v => money(v, cur);
      const run = () => {
        const M = modes[mode]; const v = {}; M.inputs.forEach(i => (v[i.k] = vals[i.k] === '' || vals[i.k] == null ? NaN : +vals[i.k]));
        outBox.innerHTML = '';
        let r; try { r = M.compute(v, m); } catch (e) { r = { error: e.message }; }
        if (!r || r.error) { outBox.append(h.note(r?.error || 'Fill in the boxes above.', 'warn')); return; }
        if (r.big) outBox.append(el('div', { class: 'mm-card', style: 'text-align:center' }, el('div', { class: 'mm-muted', style: 'font-weight:700' }, r.big[0]), el('div', { class: 'mm-big' }, r.big[1])));
        if (r.stats) outBox.append(h.stats(r.stats));
        if (r.formula) { const f = r.formula.join('\n'); outBox.append(el('div', { class: 'mm-card' }, el('div', { class: 'mm-row', style: 'align-items:center;margin-bottom:8px' }, el('h3', { class: 'mm-h3', style: 'margin:0' }, 'Formula & working'), h.copyBtn(f)), h.out({ class: 'mm-out mm-mono', text: f }))); }
        if (r.extra) outBox.append(r.extra);
        if (r.tip) outBox.append(h.note(r.tip));
      };
      const drawInputs = () => {
        inBox.innerHTML = ''; const M = modes[mode];
        const row = el('div', { class: 'mm-row' });
        M.inputs.forEach(i => {
          if (vals[i.k] == null) vals[i.k] = i.v ?? '';
          let ctrl;
          if (i.options) { ctrl = h.select(i.options, vals[i.k]); ctrl.onchange = () => { vals[i.k] = ctrl.value; run(); }; }
          else { ctrl = h.num({ value: vals[i.k], min: i.min, step: 'any', placeholder: i.ph || '' }); ctrl.oninput = () => { vals[i.k] = ctrl.value; run(); }; }
          const unit = i.unit === 'money' ? ` (${cur})` : i.unit ? ` (${i.unit})` : '';
          row.append(h.field(i.label + unit, ctrl, i.hint));
        });
        inBox.append(row);
      };
      const head = el('div', { class: 'mm-row' });
      if (modes.length > 1) { const s = h.select(modes.map((x, i) => [i, x.name]), 0); s.onchange = () => { mode = +s.value; drawInputs(); run(); }; head.append(h.field('I want to find', s)); }
      if (spec.money !== false) { const c = h.select(CURRENCIES, cur); c.onchange = () => { cur = c.value; localStorage.setItem(CUR_KEY, cur); drawInputs(); run(); }; head.append(h.field('Currency', c)); }
      root.append(h.card(head.children.length ? el('div', { style: 'margin-bottom:10px' }, head) : '', inBox), outBox, spec.about ? h.note(spec.about) : '');
      drawInputs(); run();
    };
  }
  const need = (...xs) => { if (xs.some(x => !isFinite(x))) throw new Error('Fill in every box with a number.'); };
  const miniBars = (labels, values, fmtV, color = '#257de0') => {
    const max = Math.max(...values.map(Math.abs), 1), W = 720, H = 220, bw = W / values.length;
    return el('div', { style: 'background:#fff;border:2.5px solid var(--line);border-radius:12px;padding:8px', html: `<svg viewBox="0 0 ${W} ${H + 30}" style="width:100%;height:auto" font-family="system-ui" font-size="11">${values.map((v, i) => { const hh = Math.abs(v) / max * H; return `<rect x="${i * bw + 2}" y="${H - hh}" width="${Math.max(1, bw - 4)}" height="${hh}" rx="3" fill="${color}"><title>${labels[i]}: ${fmtV(v)}</title></rect>${values.length <= 24 ? `<text x="${i * bw + bw / 2}" y="${H + 16}" text-anchor="middle" fill="#555">${labels[i]}</text>` : ''}`; }).join('')}<line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="#999"/></svg>` });
  };

  MM.tool('profit-margin', calcTool({
    modes: [
      { name: 'Margin from cost and price', inputs: [{ k: 'c', label: 'Cost', unit: 'money', v: 40 }, { k: 'p', label: 'Selling price', unit: 'money', v: 65 }], compute: ({ c, p }, m) => { need(c, p); if (p === 0) throw new Error('Price cannot be zero.'); const pr = p - c; return { big: ['Gross margin', pct(pr / p * 100)], stats: [['Profit', m(pr)], ['Margin', pct(pr / p * 100)], ['Markup', c ? pct(pr / c * 100) : '-'], ['Cost as % of price', pct(c / p * 100)]], formula: [`Profit  = price − cost = ${m(p)} − ${m(c)} = ${m(pr)}`, `Margin  = profit ÷ price × 100 = ${nfmt(pr)} ÷ ${nfmt(p)} × 100 = ${pct(pr / p * 100)}`, `Markup  = profit ÷ cost × 100 = ${nfmt(pr)} ÷ ${nfmt(c)} × 100 = ${c ? pct(pr / c * 100) : '-'}`] }; } },
      { name: 'Price for a target margin', inputs: [{ k: 'c', label: 'Cost', unit: 'money', v: 40 }, { k: 'g', label: 'Target margin', unit: '%', v: 35 }], compute: ({ c, g }, m) => { need(c, g); if (g >= 100) throw new Error('Margin must be below 100%.'); const p = c / (1 - g / 100); return { big: ['Selling price', m(p)], stats: [['Profit', m(p - c)], ['Markup', pct((p - c) / c * 100)]], formula: [`Price = cost ÷ (1 − margin) = ${m(c)} ÷ (1 − ${g / 100}) = ${m(p)}`, `Profit = ${m(p)} − ${m(c)} = ${m(p - c)}`] }; } },
      { name: 'Max cost for a price and margin', inputs: [{ k: 'p', label: 'Selling price', unit: 'money', v: 65 }, { k: 'g', label: 'Target margin', unit: '%', v: 35 }], compute: ({ p, g }, m) => { need(p, g); const c = p * (1 - g / 100); return { big: ['Maximum cost', m(c)], stats: [['Profit', m(p - c)]], formula: [`Cost = price × (1 − margin) = ${m(p)} × (1 − ${g / 100}) = ${m(c)}`] }; } },
    ], about: 'Margin is profit as a share of the selling price; markup is profit as a share of the cost. A 50% markup is only a 33.3% margin.',
  }));
  MM.tool('markup-calculator', calcTool({
    modes: [
      { name: 'Price from cost and markup', inputs: [{ k: 'c', label: 'Cost', unit: 'money', v: 20 }, { k: 'u', label: 'Markup', unit: '%', v: 50 }], compute: ({ c, u }, m) => { need(c, u); const p = c * (1 + u / 100); return { big: ['Selling price', m(p)], stats: [['Profit per unit', m(p - c)], ['Margin', p ? pct((p - c) / p * 100) : '-']], formula: [`Price  = cost × (1 + markup) = ${m(c)} × (1 + ${u / 100}) = ${m(p)}`, `Profit = price − cost = ${m(p - c)}`, `Margin = profit ÷ price = ${p ? pct((p - c) / p * 100) : '-'}`] }; } },
      { name: 'Markup from cost and price', inputs: [{ k: 'c', label: 'Cost', unit: 'money', v: 20 }, { k: 'p', label: 'Selling price', unit: 'money', v: 30 }], compute: ({ c, p }, m) => { need(c, p); if (!c) throw new Error('Cost cannot be zero.'); return { big: ['Markup', pct((p - c) / c * 100)], stats: [['Profit', m(p - c)], ['Margin', p ? pct((p - c) / p * 100) : '-']], formula: [`Markup = (price − cost) ÷ cost × 100 = (${nfmt(p)} − ${nfmt(c)}) ÷ ${nfmt(c)} × 100 = ${pct((p - c) / c * 100)}`] }; } },
      { name: 'Cost from price and markup', inputs: [{ k: 'p', label: 'Selling price', unit: 'money', v: 30 }, { k: 'u', label: 'Markup', unit: '%', v: 50 }], compute: ({ p, u }, m) => { need(p, u); const c = p / (1 + u / 100); return { big: ['Cost', m(c)], formula: [`Cost = price ÷ (1 + markup) = ${m(p)} ÷ ${1 + u / 100} = ${m(c)}`] }; } },
    ],
  }));
  MM.tool('break-even-calculator', calcTool({
    inputs: [{ k: 'f', label: 'Fixed costs (rent, salaries…)', unit: 'money', v: 5000 }, { k: 'p', label: 'Price per unit', unit: 'money', v: 25 }, { k: 'v', label: 'Variable cost per unit', unit: 'money', v: 10 }, { k: 't', label: 'Target profit (optional)', unit: 'money', v: 0 }],
    compute: ({ f, p, v, t }, m) => {
      need(f, p, v); t = isFinite(t) ? t : 0; const cm = p - v; if (cm <= 0) throw new Error('The price must be higher than the variable cost, or you can never break even.');
      const u = f / cm, ut = (f + t) / cm;
      const maxU = Math.max(10, Math.ceil(u * 2)); const W = 720, H = 260, X = x => 50 + x / maxU * (W - 70), maxY = p * maxU, Y = y => H - y / maxY * (H - 20);
      const svg = `<svg viewBox="0 0 ${W} ${H + 34}" style="width:100%;height:auto" font-family="system-ui" font-size="12"><line x1="50" x2="${W - 20}" y1="${H}" y2="${H}" stroke="#999"/><line x1="50" x2="50" y1="10" y2="${H}" stroke="#999"/><path d="M${X(0)},${Y(0)}L${X(maxU)},${Y(p * maxU)}" stroke="#257de0" stroke-width="2.5"/><path d="M${X(0)},${Y(f)}L${X(maxU)},${Y(f + v * maxU)}" stroke="#f47230" stroke-width="2.5"/><circle cx="${X(u)}" cy="${Y(p * u)}" r="6" fill="#191919"/><text x="${X(u) + 10}" y="${Y(p * u) + 18}" fill="#191919">Break-even: ${nfmt(Math.ceil(u), 0)} units</text><text x="${W - 24}" y="${Y(p * maxU) + 16}" text-anchor="end" fill="#257de0" font-weight="700">Revenue</text><text x="${W - 24}" y="${Y(f + v * maxU) - 8}" text-anchor="end" fill="#c2551d" font-weight="700">Total cost</text><text x="${W / 2}" y="${H + 26}" text-anchor="middle" fill="#555">Units sold (0 to ${nfmt(maxU, 0)})</text></svg>`;
      return { big: ['Break-even point', `${nfmt(Math.ceil(u), 0)} units`], stats: [['Exact units', nfmt(u, 2)], ['Break-even revenue', m(u * p)], ['Contribution margin / unit', m(cm)], ['Contribution margin ratio', pct(cm / p * 100)], ...(t ? [['Units for target profit', nfmt(Math.ceil(ut), 0)], ['Revenue for target', m(ut * p)]] : [])],
        formula: [`Contribution margin = price − variable cost = ${m(p)} − ${m(v)} = ${m(cm)}`, `Break-even units = fixed costs ÷ contribution margin = ${m(f)} ÷ ${m(cm)} = ${nfmt(u, 2)} → ${nfmt(Math.ceil(u), 0)} units`, `Break-even revenue = units × price = ${nfmt(u, 2)} × ${m(p)} = ${m(u * p)}`, ...(t ? [`Units for profit = (fixed + target) ÷ CM = (${m(f)} + ${m(t)}) ÷ ${m(cm)} = ${nfmt(ut, 2)}`] : [])],
        extra: el('div', { style: 'background:#fff;border:2.5px solid var(--line);border-radius:12px;padding:8px', html: svg }) };
    },
  }));
  MM.tool('revenue-calculator', calcTool({
    inputs: [{ k: 'u', label: 'Units sold per month', v: 400 }, { k: 'p', label: 'Price per unit', unit: 'money', v: 12.5 }, { k: 'g', label: 'Monthly growth', unit: '%', v: 5 }, { k: 'n', label: 'Months to project', v: 12, min: 1 }],
    compute: ({ u, p, g, n }, m) => {
      need(u, p, g, n); n = Math.min(120, Math.max(1, Math.round(n))); const r0 = u * p; const months = Array.from({ length: n }, (_, i) => r0 * (1 + g / 100) ** i); const tot = months.reduce((a, b) => a + b, 0);
      return { big: ['Revenue this month', m(r0)], stats: [['Annual run rate', m(r0 * 12)], [`Month ${n} revenue`, m(months[n - 1])], [`Total over ${n} months`, m(tot)], ['Growth over period', pct((months[n - 1] / r0 - 1) * 100)]],
        formula: [`Revenue = units × price = ${nfmt(u)} × ${m(p)} = ${m(r0)}`, `Month k revenue = ${m(r0)} × (1 + ${g / 100})^(k − 1)`, `Total = ${m(r0)} × ((1 + g)^n − 1) ÷ g = ${m(tot)}`],
        extra: el('div', { style: 'display:grid;gap:10px' }, miniBars(months.map((_, i) => 'M' + (i + 1)), months, m), h.table(['Month', 'Revenue', 'Running total'], (() => { let c = 0; return months.map((v, i) => { c += v; return [i + 1, m(v), m(c)]; }); })())) };
    },
  }));
  MM.tool('commission-calculator', calcTool({
    inputs: [{ k: 's', label: 'Total sales', unit: 'money', v: 48000 }, { k: 'r', label: 'Commission rate', unit: '%', v: 5 }, { k: 'b', label: 'Base pay (optional)', unit: 'money', v: 2500 }, { k: 't', label: 'Bonus tier starts at (optional)', unit: 'money', v: 40000 }, { k: 'r2', label: 'Rate above the tier', unit: '%', v: 8 }],
    compute: ({ s, r, b, t, r2 }, m) => {
      need(s, r); b = isFinite(b) ? b : 0; const tiered = isFinite(t) && isFinite(r2) && t > 0 && s > t;
      const c1 = tiered ? t * r / 100 : s * r / 100, c2 = tiered ? (s - t) * r2 / 100 : 0, c = c1 + c2;
      return { big: ['Total earnings', m(b + c)], stats: [['Commission', m(c)], ['Base pay', m(b)], ['Effective rate', pct(s ? c / s * 100 : 0)]],
        formula: tiered ? [`Commission on first ${m(t)} = ${m(t)} × ${r}% = ${m(c1)}`, `Commission above tier = (${m(s)} − ${m(t)}) × ${r2}% = ${m(c2)}`, `Earnings = base + commission = ${m(b)} + ${m(c)} = ${m(b + c)}`] : [`Commission = sales × rate = ${m(s)} × ${r}% = ${m(c)}`, `Earnings = base + commission = ${m(b)} + ${m(c)} = ${m(b + c)}`] };
    },
  }));
  MM.tool('salary-calculator', calcTool({
    inputs: [{ k: 'a', label: 'Pay amount', unit: 'money', v: 22 }, { k: 'per', label: 'Paid per', options: [['hour', 'Hour'], ['day', 'Day'], ['week', 'Week'], ['biweek', 'Two weeks'], ['semimonth', 'Half month'], ['month', 'Month'], ['year', 'Year']], v: 'hour' }, { k: 'hpw', label: 'Hours per week', v: 40 }, { k: 'dpw', label: 'Days per week', v: 5 }, { k: 'wpy', label: 'Paid weeks per year', v: 52 }],
    compute: (v, m) => {
      const per = v.per; const { a, hpw, dpw, wpy } = v; need(a, hpw, dpw, wpy);
      const hoursYear = hpw * wpy;
      const toYear = { hour: hoursYear, day: dpw * wpy, week: wpy, biweek: wpy / 2, semimonth: 24, month: 12, year: 1 };
      const y = a * toYear[per];
      const rows = [['Hourly', y / hoursYear], ['Daily', y / (dpw * wpy)], ['Weekly', y / wpy], ['Every two weeks', y / (wpy / 2)], ['Twice a month', y / 24], ['Monthly', y / 12], ['Yearly', y]];
      return { big: ['Yearly pay', m(y)], stats: rows.map(([l, x]) => [l, m(x)]), formula: [`Hours per year = ${hpw} h/week × ${wpy} weeks = ${nfmt(hoursYear)}`, `Yearly = ${m(a)} per ${per} × ${nfmt(toYear[per])} = ${m(y)}`, `Hourly = yearly ÷ hours per year = ${m(y)} ÷ ${nfmt(hoursYear)} = ${m(y / hoursYear)}`], tip: 'These are gross (before tax) figures. Unpaid time off reduces paid weeks per year.' };
    },
  }));
  MM.tool('roi-calculator', calcTool({
    inputs: [{ k: 'i', label: 'Amount invested', unit: 'money', v: 2000 }, { k: 'f', label: 'Amount returned (final value)', unit: 'money', v: 2600 }, { k: 'y', label: 'Time held (years, optional)', v: 2 }],
    compute: ({ i, f, y }, m) => {
      need(i, f); if (!i) throw new Error('The investment cannot be zero.'); const g = f - i, roi = g / i * 100; const ann = isFinite(y) && y > 0 && f / i > 0 ? ((f / i) ** (1 / y) - 1) * 100 : NaN;
      return { big: ['Return on investment', pct(roi)], stats: [['Net gain', m(g)], ['Multiple', nfmt(f / i, 3) + '×'], ...(isFinite(ann) ? [['Annualized ROI', pct(ann)]] : [])],
        formula: [`ROI = (final − invested) ÷ invested × 100 = (${m(f)} − ${m(i)}) ÷ ${m(i)} × 100 = ${pct(roi)}`, ...(isFinite(ann) ? [`Annualized = (final ÷ invested)^(1 ÷ years) − 1 = (${nfmt(f / i, 4)})^(1 ÷ ${y}) − 1 = ${pct(ann)}`] : [])] };
    },
  }));
  MM.tool('roas-calculator', calcTool({
    inputs: [{ k: 'r', label: 'Revenue from ads', unit: 'money', v: 9000 }, { k: 's', label: 'Ad spend', unit: 'money', v: 2000 }, { k: 'g', label: 'Profit margin (optional)', unit: '%', v: 40 }],
    compute: ({ r, s, g }, m) => {
      need(r, s); if (!s) throw new Error('Ad spend cannot be zero.'); const x = r / s; const be = isFinite(g) && g > 0 ? 100 / g : NaN;
      return { big: ['ROAS', nfmt(x, 2) + ' : 1'], stats: [['As a percent', pct(x * 100)], ['Revenue per $1 spent', m(x)], ...(isFinite(be) ? [['Break-even ROAS', nfmt(be, 2) + ' : 1'], ['Profit after ads', m(r * g / 100 - s)]] : [])],
        formula: [`ROAS = revenue ÷ ad spend = ${m(r)} ÷ ${m(s)} = ${nfmt(x, 3)}`, ...(isFinite(be) ? [`Break-even ROAS = 1 ÷ margin = 1 ÷ ${g / 100} = ${nfmt(be, 3)}`, `Profit after ads = revenue × margin − spend = ${m(r)} × ${g / 100} − ${m(s)} = ${m(r * g / 100 - s)}`] : [])],
        tip: isFinite(be) ? (x >= be ? '✅ The ads pay for themselves at this margin.' : '⚠️ Below break-even: the ads cost more than the profit they bring in.') : null };
    },
  }));
  MM.tool('conversion-rate', calcTool({
    inputs: [{ k: 'v', label: 'Visitors', v: 5200 }, { k: 'c', label: 'Conversions (sales, sign-ups…)', v: 156 }, { k: 'rev', label: 'Revenue (optional)', unit: 'money', v: 0 }, { k: 'goal', label: 'Goal rate (optional)', unit: '%', v: 4 }],
    compute: ({ v, c, rev, goal }, m) => {
      need(v, c); if (!v) throw new Error('Visitors cannot be zero.'); const cr = c / v * 100;
      const st = [['Conversion rate', pct(cr)], ['Visitors per conversion', nfmt(v / c, 1)]];
      if (rev > 0) st.push(['Revenue per visitor', m(rev / v)], ['Value per conversion', m(rev / c)]);
      const f = [`Conversion rate = conversions ÷ visitors × 100 = ${nfmt(c)} ÷ ${nfmt(v)} × 100 = ${pct(cr)}`];
      if (goal > 0) { const needC = Math.ceil(v * goal / 100); st.push([`Conversions for ${goal}%`, nfmt(needC, 0)]); f.push(`Needed for ${goal}% = visitors × goal = ${nfmt(v)} × ${goal / 100} = ${nfmt(needC, 0)} (${needC > c ? nfmt(needC - c, 0) + ' more' : 'goal reached'})`); }
      return { big: ['Conversion rate', pct(cr)], stats: st, formula: f };
    },
  }));
  MM.tool('ctr-calculator', calcTool({
    money: false,
    modes: [
      { name: 'CTR from impressions and clicks', inputs: [{ k: 'i', label: 'Impressions', v: 25000 }, { k: 'c', label: 'Clicks', v: 410 }], compute: ({ i, c }) => { need(i, c); if (!i) throw new Error('Impressions cannot be zero.'); return { big: ['Click-through rate', pct(c / i * 100, 3)], stats: [['Impressions per click', nfmt(i / c, 1)]], formula: [`CTR = clicks ÷ impressions × 100 = ${nfmt(c)} ÷ ${nfmt(i)} × 100 = ${pct(c / i * 100, 3)}`] }; } },
      { name: 'Clicks from impressions and CTR', inputs: [{ k: 'i', label: 'Impressions', v: 25000 }, { k: 'r', label: 'CTR', unit: '%', v: 2 }], compute: ({ i, r }) => { need(i, r); return { big: ['Expected clicks', nfmt(i * r / 100, 0)], formula: [`Clicks = impressions × CTR = ${nfmt(i)} × ${r / 100} = ${nfmt(i * r / 100, 1)}`] }; } },
      { name: 'Impressions needed for clicks', inputs: [{ k: 'c', label: 'Clicks wanted', v: 500 }, { k: 'r', label: 'CTR', unit: '%', v: 2 }], compute: ({ c, r }) => { need(c, r); if (!r) throw new Error('CTR cannot be zero.'); return { big: ['Impressions needed', nfmt(Math.ceil(c / (r / 100)), 0)], formula: [`Impressions = clicks ÷ CTR = ${nfmt(c)} ÷ ${r / 100} = ${nfmt(c / (r / 100), 1)}`] }; } },
    ],
  }));
  MM.tool('cpm-calculator', calcTool({
    modes: [
      { name: 'CPM from cost and impressions', inputs: [{ k: 'c', label: 'Campaign cost', unit: 'money', v: 750 }, { k: 'i', label: 'Impressions', v: 120000 }], compute: ({ c, i }, m) => { need(c, i); if (!i) throw new Error('Impressions cannot be zero.'); return { big: ['CPM', m(c / i * 1000)], stats: [['Cost per impression', nfmt(c / i, 5) + ' ' + '(' + 'per view)']], formula: [`CPM = cost ÷ impressions × 1000 = ${m(c)} ÷ ${nfmt(i)} × 1000 = ${m(c / i * 1000)}`] }; } },
      { name: 'Impressions from budget and CPM', inputs: [{ k: 'c', label: 'Budget', unit: 'money', v: 750 }, { k: 'k', label: 'CPM', unit: 'money', v: 6.25 }], compute: ({ c, k }, m) => { need(c, k); if (!k) throw new Error('CPM cannot be zero.'); return { big: ['Impressions', nfmt(c / k * 1000, 0)], formula: [`Impressions = budget ÷ CPM × 1000 = ${m(c)} ÷ ${m(k)} × 1000 = ${nfmt(c / k * 1000, 0)}`] }; } },
      { name: 'Cost from CPM and impressions', inputs: [{ k: 'k', label: 'CPM', unit: 'money', v: 6.25 }, { k: 'i', label: 'Impressions', v: 120000 }], compute: ({ k, i }, m) => { need(k, i); return { big: ['Cost', m(k * i / 1000)], formula: [`Cost = CPM × impressions ÷ 1000 = ${m(k)} × ${nfmt(i)} ÷ 1000 = ${m(k * i / 1000)}`] }; } },
    ],
  }));
  MM.tool('cpc-calculator', calcTool({
    modes: [
      { name: 'CPC from cost and clicks', inputs: [{ k: 'c', label: 'Ad cost', unit: 'money', v: 480 }, { k: 'k', label: 'Clicks', v: 640 }, { k: 'i', label: 'Impressions (optional)', v: 32000 }], compute: ({ c, k, i }, m) => { need(c, k); if (!k) throw new Error('Clicks cannot be zero.'); const st = [['CPC', m(c / k)]]; const f = [`CPC = cost ÷ clicks = ${m(c)} ÷ ${nfmt(k)} = ${m(c / k)}`]; if (i > 0) { st.push(['CTR', pct(k / i * 100, 3)], ['Effective CPM', m(c / i * 1000)]); f.push(`CTR = ${nfmt(k)} ÷ ${nfmt(i)} = ${pct(k / i * 100, 3)}`, `CPM = ${m(c)} ÷ ${nfmt(i)} × 1000 = ${m(c / i * 1000)}`); } return { big: ['Cost per click', m(c / k)], stats: st, formula: f }; } },
      { name: 'Clicks from budget and CPC', inputs: [{ k: 'c', label: 'Budget', unit: 'money', v: 480 }, { k: 'p', label: 'CPC', unit: 'money', v: 0.75 }], compute: ({ c, p }, m) => { need(c, p); if (!p) throw new Error('CPC cannot be zero.'); return { big: ['Clicks', nfmt(Math.floor(c / p), 0)], formula: [`Clicks = budget ÷ CPC = ${m(c)} ÷ ${m(p)} = ${nfmt(c / p, 1)}`] }; } },
      { name: 'Budget for a number of clicks', inputs: [{ k: 'k', label: 'Clicks wanted', v: 1000 }, { k: 'p', label: 'CPC', unit: 'money', v: 0.75 }], compute: ({ k, p }, m) => { need(k, p); return { big: ['Budget', m(k * p)], formula: [`Budget = clicks × CPC = ${nfmt(k)} × ${m(p)} = ${m(k * p)}`] }; } },
    ],
  }));
  MM.tool('freelance-rate-calculator', calcTool({
    inputs: [{ k: 'inc', label: 'Take-home income goal per year', unit: 'money', v: 60000 }, { k: 'exp', label: 'Business costs per year', unit: 'money', v: 6000, hint: 'software, gear, insurance, fees' }, { k: 'tax', label: 'Tax rate', unit: '%', v: 25 }, { k: 'hpw', label: 'Billable hours per week', v: 25 }, { k: 'off', label: 'Weeks off per year', v: 6 }, { k: 'buf', label: 'Safety buffer', unit: '%', v: 10, hint: 'for slow months and late payers' }, { k: 'hpd', label: 'Hours in a working day', v: 8 }],
    compute: ({ inc, exp, tax, hpw, off, buf, hpd }, m) => {
      need(inc, exp, tax, hpw, off, buf, hpd); if (tax >= 100) throw new Error('Tax rate must be below 100%.'); const weeks = 52 - off; if (weeks <= 0 || hpw <= 0) throw new Error('You need some working weeks and billable hours.');
      const gross = inc / (1 - tax / 100), need$ = (gross + exp) * (1 + buf / 100), hours = hpw * weeks, rate = need$ / hours;
      return { big: ['Minimum hourly rate', m(rate)], stats: [['Day rate', m(rate * hpd)], ['Weekly target', m(need$ / weeks)], ['Monthly target', m(need$ / 12)], ['Yearly revenue needed', m(need$)], ['Billable hours / year', nfmt(hours, 0)]],
        formula: [`Income before tax = ${m(inc)} ÷ (1 − ${tax / 100}) = ${m(gross)}`, `Revenue needed = (pre-tax income + costs) × (1 + buffer) = (${m(gross)} + ${m(exp)}) × ${1 + buf / 100} = ${m(need$)}`, `Billable hours = ${hpw} h × (52 − ${off}) weeks = ${nfmt(hours, 0)}`, `Hourly rate = ${m(need$)} ÷ ${nfmt(hours, 0)} = ${m(rate)}`, `Day rate = ${m(rate)} × ${hpd} h = ${m(rate * hpd)}`],
        tip: 'Most freelancers can bill only 50 to 70% of their working hours; the rest goes to admin, sales and learning.' };
    },
  }));
})();
