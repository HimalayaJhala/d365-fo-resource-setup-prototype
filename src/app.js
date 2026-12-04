/* =====================================================================
   Resource setup prototype: D365 F&O + CE, guided by Seek
   Synthetic data only. Happy path of the SOP "How to set up a resource
   in FnO and CE for Service".
   ===================================================================== */
const SEEK_ICON = "{{SEEK_ICON}}";
const TODAY = new Date(2026, 11, 4), TODAY_S = "12/4/2026";
const KEY = "d365res1";

/* ---------- the employee request (what the SOP calls "information on request") ---------- */
const R = {
  id: "REQ-30417", first: "Emil", last: "Krogh", no: "04821", user: "EKROGH",
  co: "2410", coName: "Contoso Mobility Retail A/S", orgUnit: "241003 · Aarhus Nord workshop",
  job: "Workshop mechanic", start: "11/3/2026", site: "241003", wh: "241003PART", group: "Service",
  role: "Mechanic2", cal: "241003_M_1", rg: "241003MECH", ws: "241003MECH",
  foRole: "Contoso Workshop Mechanic", ceRoles: ["700 DocumentsCorePack", "600 GlobalServiceContract", "Contoso Service Advisor"],
  team: "241003_Scheduleboard", bo: "241003MECH"
};

/* ---------- synthetic master data ---------- */
const COMPANIES = [["2400", "Contoso Mobility Group A/S"], ["2410", "Contoso Mobility Retail A/S"], ["2420", "Contoso Leasing A/S"], ["2430", "Contoso Parts Distribution A/S"], ["2440", "Contoso Fleet Services A/S"]];
const SITES = [["241001", "Aarhus City"], ["241002", "Aarhus Syd"], ["241003", "Aarhus Nord"], ["241005", "Randers"]];
const WHS = s => [[s + "MAIN", "Vehicle stock"], [s + "PART", "Spare parts"], [s + "TYRE", "Tyre hotel"], [s + "USED", "Used vehicles"]];
const GROUPS = [["Administration", "Back-office staff"], ["Sales", "Vehicle sales"], ["Service", "Service and workshop staff, synced to CE"], ["Trainee", "Apprentices"]];
const ROLES = [["Teammem", "Default project team member role"], ["Mechanic", "Mechanic"], ["ServiceAd", "Service Advisor"], ["Mechanic2", "Mechanic 2"], ["Mechanic3", "Mechanic 3"], ["SPDEV", "Project Developer (SP)"]];
const CALS = [["Service", "Standard service calendar"], ["ServiceOT", "Service incl. overtime"], ["241001_M_1", "Aarhus City mechanics, day shift"], ["241003_M_1", "Aarhus Nord mechanics, day shift"], ["241003_M_2", "Aarhus Nord mechanics, late shift"]];
const RGS = [["241003BODY", "Bodyshop"], ["241003COSM", "Cosmetic workshop"], ["241003MECH", "Mechanical workshop"], ["241003TYRE", "Tyre centre"]];
const WSS = [["241003BODY", "Contoso Aarhus Nord – Bodyshop"], ["241003MECH", "Contoso Aarhus Nord – Mechanical WS"]];
const BOS = [["241001MECH", "Aarhus City – Mechanical"], ["241003BODY", "Aarhus Nord – Bodyshop"], ["241003MECH", "Aarhus Nord – Mechanical"]];
const PEOPLE = [["Anders Bech", "01207", "Mechanic"], ["Anne Vestergaard", "01217", "ServiceAd"], ["Bo Kjeldsen", "01247", "Mechanic3"], ["Camilla Dahl", "01262", "ServiceAd"], ["Christian Holt", "01279", "Mechanic2"], ["David Lund", "01283", "Mechanic"], ["Dorthe Mikkelsen", "01306", "Teammem"], ["Frederik Thorsen", "01317", "Mechanic2"], ["Gitte Rasmussen", "01321", "ServiceAd"], ["Henrik Brandt", "01347", "Mechanic"], ["Ida Winther", "01352", "Teammem"], ["Jakob Nygaard", "01366", "Mechanic3"], ["Karen Due", "01371", "ServiceAd"], ["Lars Ravn", "01388", "Teammem"], ["Maja Skov", "01394", "Mechanic"]];
const mail = n => n.toLowerCase().split(" ").map((p, k) => k ? p : p[0]).join("") + "@contoso.dk";
const FO_ROLES = ["Contoso Workshop Mechanic", "System user"];
const CE_ROLES = [["600 GlobalServiceContract", "Service contracts across dealers"], ["601 AbsenceApprover", "Approves absence"], ["700 DocumentsCorePack", "Document generation"], ["Basic User", "Default"], ["Contoso Service Advisor", "Service Center app"], ["Contoso Service Manager", "Service Center app"], ["Contoso Workshop Manager", "Service Center app"], ["Field Service - Resource", ""], ["System Customizer", ""]];
const CE_TEAMS = [["2410", "Business unit team"], ["241001_Scheduleboard", "Facility · Aarhus City"], ["241003_Scheduleboard", "Facility · Aarhus Nord"], ["241003_Workshop", "Workshop team"], ["Service Advisors 2410", "Owner team"]];
const SB_PEOPLE = [["Ole Bjerre", "OBJERRE"], ["Sofie Krag", "SKRAG"], ["Victor Holm", "VHOLM"], ["Nadia Berg", "NBERG"]];
const RS_ALL = [["Anders Bech", "ABECH"], ["Bo Kjeldsen", "BKJELDSEN"], ["Christian Holt", "CHOLT"], ["David Lund", "DLUND"], ["Emil Krogh", "EKROGH"], ["Frederik Thorsen", "FTHORSEN"], ["Henrik Brandt", "HBRANDT"], ["Jakob Nygaard", "JNYGAARD"], ["Maja Skov", "MSKOV"], ["Ole Bjerre", "OBJERRE"], ["Sofie Krag", "SKRAG"], ["Victor Holm", "VHOLM"], ["Nadia Berg", "NBERG"]];

/* ---------- state ---------- */
const fresh = () => ({
  v: "home", app: "fo", co: "2400", step: 0, started: false, finished: false, gmin: false, req: false, passed: [],
  ribbon: null, hire: null, emp: null, empTab: "profile", empSub: "summary",
  def: { site: "", wh: "", saved: false }, grp: { val: "", saved: false },
  resSel: "01207", resNew: null, res: null, roleLines: null, roleSaved: false,
  orgRes: { sel: "01207", view: "All", newRow: null, saved: false },
  rg: { sel: "241003BODY", newRow: null, added: false, saved: false },
  wow: { sel: "w1", form: null, saved: false }, ws: { sel: "241003BODY", added: false, saved: false },
  usr: { person: "", roleSel: null, saved: false }, oa: null, grants: {},
  misc: {},
  ce: { view: "users", roles: ["Basic User"], dlgRoles: null, dlg: null, teamPick: null, teams: ["2410"], ents: [], qc: null, saved: true,
        area: "Service", sv: "home", sbFilt: false, sbRes: SB_PEOPLE.map(p => p[1]), sbDlg: null, rsMark: null, rsSel: null, sbSaved: false, sbNew: false }
});
let S; try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
if (!S || !S.ce) S = fresh();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const ic = (n, c = "i") => `<svg class="${c}"><use href="#i-${n}"/></svg>`;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = s => String(s).replace(/[^A-Za-z0-9_-]/g, "_");
const nm = () => S.emp ? `${S.emp.first} ${S.emp.last}`.trim() : `${R.first} ${R.last}`;
const ini = n => n.split(/\s+/).filter(Boolean).map(p => p[0]).slice(0, 2).join("").toUpperCase();
const getP = p => p.split(".").reduce((o, k) => o == null ? o : o[k], S);
const setP = (p, v) => { const ks = p.split("."), last = ks.pop(); const o = ks.reduce((o, k) => o[k], S); o[last] = v; };
const parseD = s => { /* accepts M/D/YYYY with / - or . separators, 2-digit years, and YYYY-MM-DD */
  const t = String(s).trim(); let m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(t), y, mo, d;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else { m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2}|\d{4})$/.exec(t); if (!m) return null; mo = +m[1]; d = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
  const dt = new Date(y, mo - 1, d); return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null; };
let busyT; function busy(ms = 500) { const b = $("#busy"); b.classList.add("on"); clearTimeout(busyT); busyT = setTimeout(() => b.classList.remove("on"), ms); }
function toast(html, ms = 2600) { const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }

/* field builders (F&O) */
const g_ = g => g ? ` data-g="${g}"` : "";
const fld = (label, inner, req) => `<div class="fld"><label class="${req ? "req" : ""}">${label}</label>${inner}</div>`;
const ro = (label, val, g, lnk) => fld(label, `<div class="ctl r ${lnk ? "lnkv" : ""}"${g_(g)}><input value="${esc(val)}"></div>`);
const tx = (label, path, g, req) => fld(label, `<div class="ctl w"${g_(g)}><input data-f="${path}" value="${esc(getP(path))}" autocomplete="off"></div>`, req);
const lkf = (label, key, g, req) => fld(label, `<div class="ctl w lk ${LK[key].bad && LK[key].bad() ? "bad" : ""}" data-lk="${key}"${g_(g || "f-" + key)}><input value="${esc(LK[key].get())}"><span class="dd">${ic("chevron_down", "i16")}</span></div>`, req);
const sw = (label, on, a, g) => fld(label, `<button class="sw ${on ? "on" : ""}" ${a ? `data-a="${a}"` : ""}${g_(g)}><i></i>${on ? "Yes" : "No"}</button>`);
const ftb = (title, body, { closed, sum, g } = {}) => `<section class="ftb ${closed ? "closed" : ""}"${g_(g)}><button class="ftb-h" data-a="ftb">${title}<span class="sum">${sum || ""}</span>${ic("chevron_up", "i16")}</button><div class="ftb-b">${body}</div></section>`;
const fg = (h, inner, cls = "") => `<div class="fg ${cls}">${h ? `<h4>${h}</h4>` : ""}${inner}</div>`;
const ab = (label, a, o = {}) => `<button class="abtn" ${a ? `data-a="${a}"` : ""} ${o.x != null ? `data-x="${esc(o.x)}"` : ""}${g_(o.g)} ${o.dis ? 'aria-disabled="true"' : ""}>${o.icon ? ic(o.icon) : ""}${label}</button>`;
const tabb = (label, key) => `<button class="abtn tab ${S.ribbon === key ? "open" : ""}" data-a="ribbon" data-x="${key}"${g_("tab-" + key)}>${label}</button>`;
const RIGHT = `<div class="aright"><button class="abtn" aria-label="Power Apps">${ic("diamond")}</button><button class="abtn" aria-label="Office">${ic("document_one_page")}</button><button class="abtn" aria-label="Attachments">${ic("attach")}<span class="badge">0</span></button><button class="abtn" data-a="refresh" aria-label="Refresh">${ic("arrow_clockwise")}</button><button class="abtn" aria-label="Open in new window">${ic("open")}</button></div>`;
const apane = inner => `<div class="apane" role="toolbar"><button class="abtn ico" data-a="back" data-g="back" aria-label="Back">${ic("arrow_left")}</button><button class="abtn ico" aria-label="Menu">${ic("line_horizontal_3")}</button>${inner}<button class="abtn ico" aria-label="Search actions">${ic("search")}</button>${RIGHT}</div>`;
const ribbon = (key, groups) => S.ribbon === key ? `<div class="ribbon">${groups.map(([h, links]) => `<div class="rgroup"><b>${h || "&nbsp;"}</b>${links.map(l => typeof l === "string" ? `<button class="rlink">${l}</button>` : `<button class="rlink" data-a="${l[1]}" ${l[2] ? `data-x="${l[2]}"` : ""}${g_(l[3])}>${l[0]}</button>`).join("")}</div>`).join("")}</div>` : "";
const PERSONTABS = ["Work", "Person", "Leave", "Compensation", "Payroll", "Benefits", "Compliance", "Project", "Commerce"];

/* ---------- lookups ---------- */
const deco = (key, rows, def = "") => ({ cols: ["Value", "Description"], rows: () => rows, get: () => S.misc[key] ?? def, set: v => S.misc[key] = v });
const people = () => PEOPLE.map(p => [p[0], p[1]]).concat(S.emp ? [[nm(), S.emp.no]] : []).sort((a, b) => a[0].localeCompare(b[0]));
const LK = {
  co: { cols: ["Company", "Name"], rows: () => COMPANIES, get: () => S.co, set: v => { S.co = v; toast(`${ic("checkmark_circle", "i16")} Company changed to ${v} ${esc(COMPANIES.find(c => c[0] === v)[1])}`); } },
  site: { cols: ["Site", "Name"], rows: () => SITES, get: () => S.def.site, set: v => { S.def.site = v; if (S.def.wh && !S.def.wh.startsWith(v)) S.def.wh = ""; S.def.saved = false; } },
  wh: { cols: ["Warehouse", "Name"], rows: () => WHS(S.def.site || R.site), get: () => S.def.wh, set: v => { S.def.wh = v; S.def.saved = false; }, bad: () => S.def.wh && !/PARTS?$/.test(S.def.wh) },
  group: { cols: ["Employee group", "Description"], rows: () => GROUPS, get: () => S.grp.val, set: v => { S.grp.val = v; S.grp.saved = false; } },
  resworker: { cols: ["Name", "Personnel number"], rows: () => people(), get: () => S.resNew ? S.resNew.worker : "", set: v => { S.resNew.worker = v; } , label: v => (people().find(p => p[1] === v) || [""])[0] },
  roleid: { cols: ["Role ID", "Description"], rows: () => ROLES, get: () => S.roleLines && S.roleLines[0] ? S.roleLines[0].role : "", set: v => { S.roleLines[0].role = v; S.roleSaved = false; } },
  calnew: { cols: ["Calendar", "Name"], rows: () => CALS, get: () => S.orgRes.newRow ? S.orgRes.newRow.cal : "", set: v => { S.orgRes.newRow.cal = v; S.orgRes.saved = false; } },
  rgres: { cols: ["Resource", "Description"], rows: () => people().map(p => [p[1], p[0]]).sort((a, b) => a[0].localeCompare(b[0])), get: () => S.rg.newRow ? S.rg.newRow.res : "", set: v => { S.rg.newRow.res = v; S.rg.saved = false; } },
  wowworker: { cols: ["Name", "Personnel number"], rows: () => people(), get: () => S.wow.form ? (people().find(p => p[1] === S.wow.form.worker) || [""])[0] : "", set: v => { S.wow.form.worker = v; S.wow.form.resp = v; } },
  wowws: { cols: ["Workshop", "Name"], rows: () => WSS, get: () => S.wow.form ? S.wow.form.ws : "", set: v => S.wow.form.ws = v },
  wowrg: { cols: ["Resource group", "Description"], rows: () => RGS, get: () => S.wow.form ? S.wow.form.rg : "", set: v => S.wow.form.rg = v },
  wowres: { cols: ["Resource", "Description"], rows: () => RGS, get: () => S.wow.form ? S.wow.form.res : "", set: v => S.wow.form.res = v, bad: () => S.wow.form && S.wow.form.res && S.wow.form.rg && S.wow.form.res !== S.wow.form.rg },
  wsadd: { cols: ["Resource", "Name"], rows: () => people().map(p => [p[1], p[0]]).filter(p => !["01247", "01283", "01347", "01388"].includes(p[0])).sort((a, b) => a[0].localeCompare(b[0])), get: () => "", set: v => { if (v === R.no) S.ws.added = true; S.ws.saved = false; } },
  person: { cols: ["Name", "Personnel number"], rows: () => people(), get: () => S.usr.person ? (people().find(p => p[1] === S.usr.person) || [""])[0] : "", set: v => { S.usr.person = v; S.usr.saved = false; } },
  bo: { cols: ["Business Operation", "Name"], rows: () => BOS, get: () => S.ce.qc ? S.ce.qc.bo : "", set: v => S.ce.qc.bo = v },
  emptype: deco("emptype", [["Employee", ""], ["Hourly", ""], ["Salaried", ""]]), empcat: deco("empcat", [["Full time", ""], ["Part time", ""]]),
  pos: deco("pos", [["000418", "Workshop mechanic"], ["000422", "Service advisor"]]), origin: deco("origin", [["WALKIN", "Walk-in"], ["WEB", "Web booking"]]),
  sup: deco("sup", [["Lars Ravn", "Workshop manager"]]), wog: deco("wog", [["Internal", "Internal work"], ["Customer", "Customer work"]], "Internal"),
  status: deco("status", [["None", ""], ["Active", ""]], "None"), cal2: deco("cal2", [["Service", ""], ["ServiceOT", ""]]),
  posres: deco("posres", [["000418", "Workshop mechanic"]]), period: deco("period", [["W", "Weekly"], ["M", "Monthly"]])
};
let LKO = null, MENU = null, NAVO = false, FLYM = null, WAF = false, AREAM = false;
function closePops() { document.querySelectorAll(".lkp,.menu,.waffle-menu").forEach(e => e.remove()); LKO = null; MENU = null; WAF = false; }
function place(pop, anchor) {
  const r = anchor.getBoundingClientRect(); pop.style.left = Math.max(4, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + "px";
  const below = r.bottom + 2, h = pop.offsetHeight; pop.style.top = (below + h > innerHeight - 8 && r.top - h - 2 > 0 ? r.top - h - 2 : below) + "px";
}
const LK_BYCODE = new Set(["resworker", "wowworker", "person"]);
const lkVal = (key, r) => r[LK_BYCODE.has(key) ? 1 : 0];
let LKDRAW = null;
function lkCommit(key, text) { /* typed value: select the row whose code or name matches */
  const L = LK[key], q = String(text).trim().toLowerCase(); if (!q) return false;
  const rows = L.rows(), hit = rows.find(r => r.some(c => String(c).toLowerCase() === q)) || (rows.filter(r => r.join(" ").toLowerCase().includes(q)).length === 1 ? rows.find(r => r.join(" ").toLowerCase().includes(q)) : null);
  if (!hit) return false; L.set(lkVal(key, hit)); closePops(); busy(300); render(); return true;
}
function openLookup(anchor, key) {
  closePops(); const L = LK[key]; LKO = key;
  const pop = document.createElement("div"); pop.className = "lkp"; pop.dataset.key = key;
  const cur = L.get();
  const draw = LKDRAW = q => { const rows = L.rows().filter(r => !q || r.join(" ").toLowerCase().includes(q.toLowerCase()));
    pop.querySelector(".lkt").innerHTML = `<table><tr>${L.cols.map(c => `<th>${c}</th>`).join("")}</tr>${rows.map(r => `<tr data-v="${esc(r[key === "resworker" || key === "wowworker" || key === "person" ? 1 : 0])}" data-g="lk-${slug(r[key === "resworker" || key === "wowworker" || key === "person" ? 1 : 0])}" class="${r[0] === cur ? "cur" : ""}">${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
    pop.querySelectorAll("tr[data-v]").forEach(tr => tr.onclick = e => { e.stopPropagation(); L.set(tr.dataset.v); closePops(); busy(300); render(); }); stampIds(); };
  pop.innerHTML = `<div class="lkf"><input placeholder="Filter" aria-label="Filter"></div><div class="lkt"></div>`;
  document.body.appendChild(pop); draw(""); place(pop, anchor); stampIds();
  pop.querySelector("input").oninput = e => { draw(e.target.value); gTick(); };
  pop.onclick = e => e.stopPropagation();
  gTick();
}
function openMenu(anchor, id, items) {
  closePops(); MENU = id; const m = document.createElement("div"); m.className = "menu";
  m.innerHTML = items.map((it, k) => `<button data-k="${k}"${g_(it.g)}>${it.label}</button>`).join("");
  document.body.appendChild(m); place(m, anchor); stampIds();
  m.querySelectorAll("button").forEach(b => b.onclick = e => { e.stopPropagation(); const it = items[+b.dataset.k]; closePops(); it.act(); render(); });
  gTick();
}

/* ---------- navigation pane ---------- */
const MODULES = ["Accounts payable", "Accounts receivable", "Asset management", "Budgeting", "Cash and bank management", "Common", "Cost management", "Expense management", "Fixed assets", "General ledger", "Human resources", "Inventory management", "Organization administration", "Procurement and sourcing", "Product information management", "Production control", "Project management and accounting", "Sales and marketing", "Service management", "System administration", "Tax", "Warehouse management", "Work order management"];
const FLY = {
  "Human resources": [["Workers", [["Employees", "emps"], ["Contractors"], ["Workers"]]], ["Organization", [["Departments"], ["Positions"], ["Jobs"]]], ["Setup", [["Human resources parameters"]]]],
  "Project management and accounting": [["Projects", [["All projects"], ["Projects assigned to me"]]], ["Project resources", [["Resource list", "reslist"], ["Resource roles"], ["Resource capacity"]]], ["Setup", [["Project management and accounting parameters"]]]],
  "Organization administration": [["Organizations", [["Legal entities"], ["Operating units"]]], ["Resources", [["Resources", "orgres"], ["Resource groups", "rg"], ["Calendars"]]], ["Setup", [["Organization administration parameters"]]]],
  "Work order management": [["Work orders", [["All work orders"], ["Open work orders"]]], ["Setup", [["Work orders", [["Workers", "wow"], ["Workshop", "ws"], ["Work order groups"]]], ["Work order management parameters"]]]],
  "System administration": [["Users", [["Users", "users"], ["User groups"], ["Security configuration"]]], ["Setup", [["System parameters"]]]]
};
/* Navigation pane: every section starts collapsed, and each module's flyout
   starts with all groups collapsed (as if "Collapse all" was clicked).
   State resets every time the pane opens, so nothing stays expanded. */
let NAVSEC = new Set(), FLYOPEN = new Set();
const NAVSECS = [["Favorites", "star"], ["Recent", "history"], ["Workspaces", "board"], ["Modules", "apps_list"]];
const WORKSPACES = ["Employee self service", "Resource management", "Work order management"];
function openNav() {
  NAVO = true; FLYM = null; NAVSEC = new Set(); FLYOPEN = new Set(); $("#flyout").classList.remove("on"); drawNav();
  requestAnimationFrame(() => { $("#navpane").classList.add("on"); $("#navscrim").classList.add("on"); gTick(); });
}
function drawNav() {
  const p = $("#navpane");
  const body = k => k === "Favorites" ? `<div class="navhint">Favorites created using the navigation pane will show up here.</div>`
    : k === "Recent" ? `<div class="navhint">Recently visited pages will show up here.</div>`
    : k === "Workspaces" ? WORKSPACES.map(w => `<button class="navitem mod" data-ws="${esc(w)}">${esc(w)}</button>`).join("")
    : MODULES.map(m => `<button class="navitem mod ${FLYM === m ? "cur" : ""}" data-mod="${esc(m)}" data-g="mod-${slug(m)}">${esc(m)}</button>`).join("");
  p.innerHTML = `<div class="navtop"><button class="navitem" data-navclose aria-label="Collapse the navigation pane">${ic("navigation")}</button><button class="navpin" aria-label="Pin">${ic("pin")}</button></div>
  <button class="navitem" data-navhome>${ic("home")}Home</button>` +
    NAVSECS.map(([k, i]) => { const open = NAVSEC.has(k); return `<button class="navitem" data-navsec="${k}" data-g="navsec-${k}" aria-expanded="${open}">${ic(i)}${k}<span class="chev">${ic(open ? "chevron_up" : "chevron_down", "i16")}</span></button>${open ? body(k) : ""}`; }).join("");
  p.querySelectorAll("[data-navsec]").forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.navsec; NAVSEC.has(k) ? NAVSEC.delete(k) : NAVSEC.add(k); FLYM = null; $("#flyout").classList.remove("on"); drawNav(); gTick(); });
  p.querySelectorAll("[data-mod]").forEach(b => b.onclick = e => { e.stopPropagation(); openFly(b.dataset.mod); drawNav(); });
  p.querySelectorAll("[data-ws]").forEach(b => b.onclick = e => { e.stopPropagation(); goHome(b.dataset.ws); });
  p.querySelector("[data-navclose]").onclick = e => { e.stopPropagation(); closeNav(); gTick(); };
  stampIds();
  p.querySelector("[data-navhome]").onclick = e => { e.stopPropagation(); show("home"); };
}
function flyPath(mod, view) { /* group keys that must be expanded to reach a link */
  const walk = (items, prefix) => { for (const it of items) { if (Array.isArray(it[1])) { const key = prefix ? prefix + "/" + it[0] : it[0], r = walk(it[1], key); if (r) return [key].concat(r); } else if (it[1] === view) return []; } return null; };
  return FLY[mod] ? walk(FLY[mod], "") || [] : [];
}
function openFly(mod) { FLYM = mod; FLYOPEN = new Set(); drawFly(); $("#flyout").classList.add("on"); gTick(); }
function drawFly() {
  const f = $("#flyout"), mod = FLYM;
  if (!FLY[mod]) { f.innerHTML = `<div class="fly-top"><span>${esc(mod)}</span></div><div class="navhint">This module isn’t part of the prototype.</div>`; return; }
  const keys = []; const collect = (items, prefix) => items.forEach(it => { if (Array.isArray(it[1])) { const k = prefix ? prefix + "/" + it[0] : it[0]; keys.push(k); collect(it[1], k); } }); collect(FLY[mod], "");
  const link = ([t, v]) => `<div class="fly-a ${v ? "" : "dead"}" role="button" tabindex="0" ${v ? `data-a="go" data-x="${v}" data-g="lnk-${v}"` : `data-a="dead" data-x="${esc(t)}"`}><span>${esc(t)}</span><span class="star">${ic("star", "i16")}</span></div>`;
  const items = (list, prefix, depth) => list.map(it => { if (!Array.isArray(it[1])) return link(it);
    const key = prefix ? prefix + "/" + it[0] : it[0], open = FLYOPEN.has(key);
    return `<button class="${depth ? "fly-g" : "fly-h"}" data-flyg="${esc(key)}" data-g="flyg-${slug(key)}" aria-expanded="${open}"><span class="tw">${ic(open ? "chevron_down" : "chevron_right", "i16")}</span>${esc(it[0])}</button>${open ? `<div class="fly-kids">${items(it[1], key, depth + 1)}</div>` : ""}`; }).join("");
  f.innerHTML = `<div class="fly-top"><button class="rlink" style="color:var(--accent)" data-flyall="1" data-g="fly-expand-all">Expand all</button><button class="rlink" style="color:var(--accent)" data-flyall="0" data-g="fly-collapse-all">Collapse all</button></div>` + items(FLY[mod], "", 0);
  f.querySelectorAll("[data-flyg]").forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.flyg; FLYOPEN.has(k) ? FLYOPEN.delete(k) : FLYOPEN.add(k); drawFly(); gTick(); });
  stampIds();
  f.querySelectorAll("[data-flyall]").forEach(b => b.onclick = e => { e.stopPropagation(); FLYOPEN = b.dataset.flyall === "1" ? new Set(keys) : new Set(); drawFly(); gTick(); });
}
function closeNav() { NAVO = false; FLYM = null; $("#navpane").classList.remove("on"); $("#flyout").classList.remove("on"); $("#navscrim").classList.remove("on"); }
$("#modbtn").onclick = e => { e.stopPropagation(); closePops(); NAVO ? closeNav() : openNav(); gTick(); };
$("#hamb").onclick = e => { e.stopPropagation(); closePops(); NAVO ? closeNav() : openNav(); gTick(); };
$("#navscrim").onclick = () => { closeNav(); gTick(); };

/* ---------- views (F&O) ---------- */
const CR = { emps: ["Human resources", "Workers", "Employees"], emp: ["Human resources", "Workers", "Employees"], empdef: ["Human resources", "Workers", "Employee default values"], reslist: ["Project management and accounting", "Project resources", "Resource list"], resrole: ["Project management and accounting", "Project resources", "Resource list"], orgres: ["Organization administration", "Resources", "Resources"], rg: ["Organization administration", "Resources", "Resource groups"], wow: ["Work order management", "Setup", "Work orders", "Workers"], ws: ["Work order management", "Setup", "Work orders", "Workshop"], users: ["System administration", "Users", "Users"], user: ["System administration", "Users", "Users"], oa: ["System administration", "Users", "Assign organizations"] };
const BACK = { emp: "emps", empdef: "emp", resrole: "reslist", user: "users", oa: "user" };
const empRows = () => PEOPLE.map(p => ({ n: p[0], no: p[1] })).concat(S.emp ? [{ n: nm(), no: S.emp.no, me: 1 }] : []).sort((a, b) => a.n.localeCompare(b.n));

const V = {};
V.emps = () => apane(ab("Edit", "", { icon: "draw_text" }) + ab("New", "hire-open", { icon: "add", g: "new-emp" }) + ab("Delete", "", { icon: "delete" }) + `<div class="asep"></div>` + PERSONTABS.map(t => `<button class="abtn tab">${t}</button>`).join("") + `<button class="abtn tab">General</button><button class="abtn tab">Expense</button><button class="abtn tab">Options</button>`) +
  `<div class="pg"><div class="ph2"><div class="cap">Employees (Active)</div><h1 style="font-size:20px">Standard view ${ic("chevron_down", "i16")}</h1></div><div class="pgb one">
  <div class="filterrow"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label></div>
  <div class="gridwrap"><table class="g"><tr><th class="rc"><span class="rd"></span></th><th>Name ↑</th><th>Search name</th><th>Personnel number</th><th>Phone</th><th>Extension</th><th>Email address</th><th>Worker type</th></tr>
  ${empRows().map(r => `<tr class="row ${r.me ? "sel" : ""}" ${r.me ? `data-a="go" data-x="emp"` : ""}><td class="rc"><span class="rd"></span></td><td class="lnk">${esc(r.n)}</td><td>${esc(r.n)}</td><td>${r.no}</td><td></td><td></td><td>${mail(r.n)}</td><td>Employee</td></tr>`).join("")}</table></div></div></div>` + (S.hire ? hireDlg() : "");
function hireDlg() {
  const h = S.hire;
  return `<div class="sdscrim"></div><div class="sdlg" role="dialog" aria-label="Hire new worker"><div class="sdh"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h2>Hire new worker</h2></div><div class="sdb">
  <div class="sdsec"><b>Name ${ic("chevron_up", "i16")}</b><div class="sdgrid">${tx("First name", "hire.first", "hire-first", 1)}${tx("Middle name", "hire.middle")}${tx("Last name prefix", "hire.prefix")}${tx("Last name", "hire.last", "hire-last", 1)}${tx("Known as", "hire.known")}</div></div>
  <div class="sdsec"><b>Details ${ic("chevron_up", "i16")}</b><div class="sdgrid">${ro("Legal entity", S.co)}${tx("Employment start date", "hire.start", "hire-start", 1)}${lkf("Employment type", "emptype")}${ro("Personnel number", R.no)}${ro("Termination reason", "")}${ro("Worker type", "Employee")}${lkf("Employment category", "empcat")}${ro("Last date worked", "")}${lkf("Sales origin", "origin", "f-origin")}</div></div>
  <div class="sdsec"><b>Position details ${ic("chevron_up", "i16")}</b><div class="sdgrid">${lkf("Position", "pos")}${ro("Position title", "")}${ro("Assignment end", "")}${sw("Make primary", false)}${ro("Assignment start", TODAY_S)}</div></div>
  <div class="sdsec" style="border:0"><b>Onboarding checklists ${ic("chevron_up", "i16")}</b><div class="onb"><div class="box"><div><b>AVAILABLE</b>No checklists available</div></div><div style="text-align:center;color:var(--muted)">→<br>←</div><div class="box"><div><b>SELECTED</b>No checklists selected</div></div></div></div>
  </div><div class="sdf"><button class="btn pri" id="emps-panel--hire-submit" name="hire" data-testid="hire" aria-label="Hire" data-a="hire-add" data-g="hire-submit">Hire</button><button class="btn" id="emps-panel--hire-add" name="hire-and-add-details" data-testid="hire-and-add-details" aria-label="Hire and add details" data-a="hire-add" data-g="hire-add">Hire and add details</button><button class="btn" id="emps-panel--hire-cancel" name="cancel" data-testid="hire-cancel" aria-label="Cancel" data-a="hire-cancel">Cancel</button></div></div>`;
}
V.emp = () => {
  const e = S.emp, n = nm();
  const ec = S.empTab === "work" ? `<div class="ebar"><span>${ic("add", "i16")}Add employment ${ic("chevron_down", "i16")}</span><span>${ic("chevron_up", "i16")}Expand all</span><span>${ic("chevron_down", "i16")}Collapse all</span></div>
    <div class="ecard2"><h3>Active : ${esc(R.coName)} (Employee from November 2026 to Never)</h3>
    <div class="subtabs"><button class="ftab ${S.empSub === "summary" ? "on" : ""}" data-a="empsub" data-x="summary">Summary</button><button class="ftab ${S.empSub === "det" ? "on" : ""}" data-a="empsub" data-x="det" data-g="sub-empdet">Employment details</button><button class="ftab ${S.empSub === "fin" ? "on" : ""}" data-a="empsub" data-x="fin">Financial dimensions</button></div>
    ${S.empSub === "det" ? `<div class="fgs">${fg("Employment category", lkf("Employment category", "empcat"))}${fg("Status", lkf("Status", "status"))}${fg("Employment type", lkf("Employment type", "emptype"))}${fg("Calendar", lkf("Calendar", "cal2"))}${fg("Administration", lkf("Employee group", "group", "f-group") + lkf("Supervisor", "sup"))}</div>`
      : S.empSub === "summary" ? `<div class="fgs">${fg("", ro("Employment start date", e.start))}${fg("", ro("Employment end date", "Never"))}${fg("", ro("Legal entity", S.co))}${fg("", ro("Worker type", "Employee"))}</div>` : `<div class="fgs">${fg("", ro("Department", "241003"))}${fg("", ro("Business area", "Service"))}</div>`}
    </div>`
    : S.empTab === "profile" ? `<div class="ecard2"><div class="fgs">${fg("Personal", ro("First name", e.first) + ro("Last name", e.last))}${fg("Contact", ro("Primary email", mail(n)) + ro("Phone", ""))}${fg("Employment", ro("Personnel number", e.no) + ro("Employment start date", e.start))}</div></div>`
    : `<div class="ecard2"><div class="empty">Nothing to show here for a new hire.</div></div>`;
  return apane(ab("Save", "save-emp", { icon: "save", g: "save-emp" }) + ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + `<div class="asep"></div>` + PERSONTABS.map(t => `<button class="abtn tab">${t}</button>`).join("") + tabb("General", "general") + `<button class="abtn tab">Expense</button><button class="abtn tab">Options</button>`) +
    ribbon("general", [["Cases", ["New case", "View cases"]], ["Set up", ["Buyer groups ⌄", ["Employee default values", "go", "empdef", "rb-empdef"]]], ["Registration", ["Registration IDs", "Registration ID search"]], ["Warehouses", ["Worker"]]]) + msgBar() +
    `<div class="pg" style="overflow:auto"><div class="ph2"><div class="cap">Employees (Active) | Standard view ${ic("chevron_down", "i16")}</div></div>
    <div class="ecard"><div class="eav">${ini(n)}</div><div><h2>${esc(n)}<small>${e.no}</small></h2><div class="sub">Employee</div><div class="sub">${esc(R.coName)}</div><div class="ico3"><span>${ic("chat", "i16")}</span><span>${ic("info", "i16")}</span><span>${ic("chat", "i16")}</span></div></div></div>
    <div class="etabs">${[["profile", "Profile"], ["work", "Work history"], ["pos", "Positions"], ["com", "Commerce"], ["links", "Links"]].map(([k, t]) => `<button class="ftab ${S.empTab === k ? "on" : ""}" data-a="emptab" data-x="${k}" data-g="etab-${k}">${t}</button>`).join("")}</div>${ec}</div>`;
};
V.empdef = () => apane(ab("Save", "save-def", { icon: "save", g: "save-def" }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Options</button>`) + msgBar() +
  `<div class="pg"><div class="ph2"><div class="cap">${esc(nm())} : ${R.no} | Standard view ${ic("chevron_down", "i16")}</div><h1>Employee default values</h1><div style="width:200px">${ro("Worker", `${nm()}, ${R.no}`, "", 1)}</div></div><div class="pgb one">
  ${ftb("Sales", `<div class="fgs">${fg("Pool", lkf("Pool", "pool0") + sw("Mandatory", false))}${fg("Origin", lkf("Sales origin", "origin") + sw("Mandatory", false))}${fg("Reservation", ro("Reservation", "Manual") + sw("Mandatory", false))}${fg("Number sequence group", ro("Number sequence group", "") + sw("Mandatory", false))}${fg("Warehouse", lkf("Sales site", "site", "f-site") + lkf("Warehouse", "wh", "f-wh") + sw("Mandatory", false))}${fg("Device management", ro("Default brand", ""))}</div>`)}
  ${ftb("Sales dimensions", "", { closed: 1 })}${ftb("Purchase", "", { closed: 1 })}${ftb("Purchase dimensions", "", { closed: 1 })}</div></div>`;
LK.pool0 = deco("pool0", [["SERVICE", "Service orders"], ["PARTS", "Counter sales"]]);

const resources = () => PEOPLE.slice(0, 12).map(p => ({ id: p[1], n: p[0], role: p[2], cal: "Service" })).concat(S.res ? [{ id: S.res.id, n: nm(), role: S.res.role, cal: "Service", me: 1 }] : []).sort((a, b) => a.n.localeCompare(b.n));
V.reslist = () => {
  const rs = resources(), cur = rs.find(r => r.id === S.resSel) || rs[0];
  return apane(ab("New resource", "res-open", { icon: "add", g: "new-res" }) + ab("Delete resource", "", { icon: "delete" }) + ab("Update resource", "", { icon: "draw_text" }) + ab(`As of date ${ic("chevron_down", "i16")}`, "") + tabb("Project resource", "projres") + `<button class="abtn tab">Competencies</button><button class="abtn tab">Options</button>`) +
    ribbon("projres", [["Maintain", ["Setup", "Cost prices ⌄", "Sales prices ⌄"]], ["", ["Assign projects", "Assign categories"]], ["", ["Period status", ["Resource role", "go", "resrole", "rb-role"]]], ["Reserve", ["Hard book", "Soft book", "Reservation details"]], ["Project control", ["Project statements", "Hour utilization", "Cost control", "Cash flow", "Invoice control"]], ["Transactions", ["Expense", "Fee", "Hour"]]]) + msgBar() +
    `<div class="pgb"><div class="lcol"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label><div class="lsel">Show all resources ${ic("chevron_down", "i16")}</div><div class="litems">${rs.map(r => `<button class="litem ${r.id === cur.id ? "sel" : ""}" data-a="ressel" data-x="${r.id}">${esc(r.n)}<small>${S.co}</small></button>`).join("")}</div></div>
    <div class="rcol"><div class="ph2" style="padding-left:4px"><div class="cap">Resources list page | Standard view ${ic("chevron_down", "i16")}</div><h1>${esc(cur.n)} : ${cur.id}</h1></div>
    ${ftb("Resource details", `<div class="fgs">${fg("", ro("Resource name", cur.n) + ro("Resource ID", cur.id) + ro("Worker name", cur.n) + ro("Role ID", cur.role, cur.me ? "f-resrole" : ""))}${fg("", ro("Sales price", "0.00") + ro("Cost price", "0.00"))}${fg("", ro("Worker type", "Employee") + ro("Calendar", cur.cal, cur.me ? "f-rescal" : "", 1) + ro("Period types", ""))}${fg("", ro("Title", "") + ro("Source legal entity", S.co, "", 1))}${fg("", ro("Effective", cur.me ? R.start : "1/1/2024") + ro("To date", "12/31/2154") + sw("Is schedulable", true))}</div>`)}
    </div></div>` + (S.resNew ? resDlg() : "");
};
function resDlg() {
  const w = S.resNew.worker, name = w ? (people().find(p => p[1] === w) || [""])[0] : "";
  return `<div class="sdscrim"></div><div class="sdlg narrow" role="dialog" aria-label="New resource"><div class="sdh"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h2>New resource</h2></div><div class="sdb">
  ${fld("Worker", `<div class="ctl w lk" data-lk="resworker" data-g="f-resworker"><input value="${esc(name)}"><span class="dd">${ic("chevron_down", "i16")}</span></div>`, 1)}${ro("Resource name", name)}${lkf("Position", "posres")}${lkf("Period code", "period")}
  </div><div class="sdf"><button class="btn pri" data-a="res-create" data-g="res-create" ${w ? "" : 'aria-disabled="true"'}>Create</button><button class="btn" data-a="res-cancel">Cancel</button></div></div>`;
}
V.resrole = () => apane(ab("Save", "save-role", { icon: "save", g: "save-role" }) + ab("New", "role-new", { icon: "add", g: "new-roleline" }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Options</button>`) + msgBar() +
  `<div class="pg"><div class="ph2"><div class="cap">Resource default role | ${esc(nm())} : ${R.no}</div><h1>Standard view ${ic("chevron_down", "i16")}</h1></div><div class="pgb one">
  <div class="filterrow"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label></div>
  <div class="gridwrap" style="max-width:640px"><table class="g"><tr><th class="rc"><span class="rd"></span></th><th>Effective</th><th>Expiration</th><th>Role ID</th></tr>
  ${S.roleLines && S.roleLines.length ? S.roleLines.map(l => `<tr class="row sel ${S.roleSaved ? "" : "newrow"}"><td class="rc"><span class="rd"></span></td><td>${l.eff}</td><td>Never</td><td>${S.roleSaved ? esc(l.role) : `<div class="gi ${l.role ? "" : "empty"}" data-lk="roleid" data-g="f-roleid">${esc(l.role || "Select a role")}${ic("chevron_down", "i16")}</div>`}</td></tr>`).join("") : `<tr><td colspan="4" class="empty">No default role yet. Select New to add one.</td></tr>`}</table></div></div></div>`;
V.orgres = () => {
  const rs = resources(), cur = rs.find(r => r.id === S.orgRes.sel) || rs[0], me = !!cur.me;
  let cals = me ? [{ cal: "Service", eff: R.start, exp: S.orgRes.newRow ? "12/3/2026" : "Never" }] : [{ cal: "Service", eff: "1/1/2024", exp: "Never" }];
  if (me && S.orgRes.newRow) cals.push({ cal: S.orgRes.newRow.cal, eff: TODAY_S, exp: "Never", nw: 1 });
  if (S.orgRes.view === "Current") cals = cals.filter(c => c.exp === "Never");
  return apane(ab("Save", "save-orgres", { icon: "save", g: "save-orgres" }) + ab("Edit", "", { icon: "draw_text" }) + ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Resource</button><button class="abtn tab">Options</button>`) + msgBar() +
    `<div class="pgb"><div class="lcol"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label><div class="litems">${rs.map(r => `<button class="litem ${r.id === cur.id ? "sel" : ""}" data-a="orgsel" data-x="${r.id}" data-g="orgres-${r.id}">${r.id}<small>${esc(r.n)}</small></button>`).join("")}</div></div>
    <div class="rcol"><div class="ph2" style="padding-left:4px"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h1>Resources</h1><div class="fgs">${fg("", ro("Resource", cur.id))}${fg("", ro("Description", cur.n))}${fg("", ro("Type", "Human resources"))}</div></div>
    ${ftb("General", `<div class="fgs">${fg("Resource", ro("Vendor", ""))}${fg("", ro("Worker", cur.id, "", 1))}${fg("", ro("Worker name", cur.n) + ro("Resource pool", "241003_POOL", "", 1))}</div>`)}
    ${ftb("Operation", "", { closed: 1 })}
    ${ftb("Calendars", `<div class="linkbar"><button data-a="cal-add" data-g="cal-add" ${me && !S.orgRes.newRow ? "" : 'aria-disabled="true"'}>${ic("add", "i16")}Add</button><button>${ic("delete", "i16")}Remove</button><button>${ic("draw_text", "i16")}Edit</button><button data-a="cal-view" data-g="cal-view">View: ${S.orgRes.view} ${ic("chevron_down", "i16")}</button></div>
      <div class="gridwrap" style="max-width:720px"><table class="g gsm"><tr><th>Calendar</th><th>Effective</th><th>Expiration</th></tr>${cals.map(c => `<tr class="row ${c.nw ? "newrow" : ""}"><td>${c.nw && !S.orgRes.saved ? `<div class="gi ${c.cal ? "" : "empty"}" data-lk="calnew" data-g="f-calnew">${esc(c.cal || "Select a calendar")}${ic("chevron_down", "i16")}</div>` : `<span class="lnk">${esc(c.cal)}</span>`}</td><td>${c.eff}</td><td>${c.exp}</td></tr>`).join("")}</table></div>`, { g: "ftb-cal" })}
    </div></div>`;
};
const RG_MEMBERS = [["01217", "Anne Vestergaard – Service advisor"], ["01279", "Christian Holt – Mechanic"], ["01317", "Frederik Thorsen – Mechanic"], ["01366", "Jakob Nygaard – Mechanic"]];
V.rg = () => {
  const cur = RGS.find(r => r[0] === S.rg.sel), isM = cur[0] === "241003MECH";
  const mem = (isM ? RG_MEMBERS : RG_MEMBERS.slice(0, 1)).map(m => ({ id: m[0], d: m[1] }));
  if (isM && S.rg.added) mem.push({ id: R.no, d: nm(), nw: 1 });
  return apane(ab("Save", "save-rg", { icon: "save", g: "save-rg" }) + ab("Edit", "", { icon: "draw_text" }) + ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Resource group</button><button class="abtn tab">Options</button>`) + msgBar() +
    `<div class="pgb"><div class="lcol"><label class="filter">${ic("search", "i16")}<input value="241003" placeholder="Filter"></label><div class="litems">${RGS.map(r => `<button class="litem ${r[0] === cur[0] ? "sel" : ""}" data-a="rgsel" data-x="${r[0]}" data-g="rg-${r[0]}">${r[0]}<small>${r[1]}</small></button>`).join("")}</div></div>
    <div class="rcol"><div class="ph2" style="padding-left:4px"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h1>Resource groups</h1><div class="fgs">${fg("", ro("Resource group", cur[0]))}${fg("", ro("Description", cur[1]))}${fg("", ro("Site", R.site, "", 1))}${fg("", ro("Batch capacity", "0.00"))}</div></div>
    ${ftb("Calendars", `<div class="linkbar"><button>${ic("add", "i16")}Add</button><button>${ic("delete", "i16")}Remove</button><button>${ic("draw_text", "i16")}Edit</button><button>View ${ic("chevron_down", "i16")}</button></div><div class="gridwrap" style="max-width:520px"><table class="g gsm"><tr><th>Calendar</th><th>Expiration</th></tr><tr><td class="lnk">${cur[0].slice(0, 6)}_M_1</td><td>Never</td></tr></table></div>`)}
    ${ftb("Resources", `<div class="linkbar"><button data-a="rg-add" data-g="rg-add" ${isM && !S.rg.newRow && !S.rg.added ? "" : 'aria-disabled="true"'}>${ic("add", "i16")}Add</button><button>${ic("delete", "i16")}Remove</button><button>${ic("draw_text", "i16")}Edit</button><button>View ${ic("chevron_down", "i16")}</button><button>Calendar deviations</button><button>Gantt chart</button></div>
      <div class="gridwrap"><table class="g gsm"><tr><th>Resource</th><th>Description</th><th>Expiration</th><th>Input warehouse</th><th>Input location</th><th>Output warehouse</th><th>Output location</th></tr>
      ${mem.map(m => `<tr class="row ${m.nw ? "newrow" : ""}"><td>${m.id}</td><td>${esc(m.d)}</td><td>Never</td><td>${R.wh}</td><td></td><td></td><td></td></tr>`).join("")}
      ${S.rg.newRow ? `<tr class="row newrow sel"><td><div class="gi ${S.rg.newRow.res ? "" : "empty"}" data-lk="rgres" data-g="f-rgres">${esc(S.rg.newRow.res || "Select")}${ic("chevron_down", "i16")}</div></td><td>${S.rg.newRow.res ? esc((people().find(p => p[1] === S.rg.newRow.res) || [""])[0]) : ""}</td><td>Never</td><td>${S.rg.newRow.res ? R.wh : ""}</td><td></td><td></td><td></td></tr>` : ""}</table></div>`)}
    </div></div>`;
};
const WOW = [["w1", "Anders Bech", "Internal"], ["w2", "Anne Vestergaard", "Internal"], ["w3", "Bo Kjeldsen", "Internal"], ["w4", "Christian Holt", "Internal"], ["w5", "Dealer Warehouse Worker", "External"], ["w6", "Frederik Thorsen", "Internal"], ["w7", "Karen Due", "Internal"]];
V.wow = () => {
  const list = WOW.map(w => ({ id: w[0], n: w[1], t: w[2] })).concat(S.wow.form ? [{ id: "new", n: S.wow.form.worker ? nm() : "(new)", t: "Internal" }] : []);
  const isNew = S.wow.sel === "new" && S.wow.form, f = isNew ? S.wow.form : null, cur = list.find(l => l.id === S.wow.sel) || list[0];
  const body = isNew ? `<div class="fgs" style="padding:0 4px 4px">${fg("", fld("Worker", `<div class="ctl w lk" data-lk="wowworker" data-g="f-wowworker"><input value="${esc(LK.wowworker.get())}"><span class="dd">${ic("chevron_down", "i16")}</span></div>`, 1))}${fg("", ro("Work type", "Internal"))}</div>
    ${ftb("Administration", `<div class="fgs">${fg("Administration", sw("Disable direct booking", false))}${fg("", sw("Prompt for customer information", false))}${fg("", lkf("Workshop", "wowws", "f-wowws"))}</div>`)}
    ${ftb("Default values", `<div class="fgs">${fg("Default work order values", lkf("Work order group", "wog"))}${fg("", ro("Type", "") + ro("Status", ""))}${fg("", ro("Priority", ""))}${fg("Default work centre values", lkf("Resource group", "wowrg", "f-wowrg"))}${fg("", lkf("Resource", "wowres", "f-wowres") + ro("Property", ""))}${fg("Default responsible values", ro("Responsible in charge", f.resp ? nm() : "") + ro("Co-responsible", "Lars Ravn"))}</div>`)}
    ${ftb("Warehouse setup", `<div class="linkbar"><button>${ic("add", "i16")}New</button><button>${ic("delete", "i16")}Delete</button></div><div class="gridwrap" style="max-width:520px"><table class="g gsm"><tr><th>Warehouse</th><th>Primary</th></tr><tr><td colspan="2" class="empty">We didn’t find anything to show here.</td></tr></table></div>`)}`
    : `<div class="fgs" style="padding:0 4px 4px">${fg("", ro("Worker", cur.n))}${fg("", ro("Work type", cur.t))}</div>${ftb("Administration", `<div class="fgs">${fg("", ro("Workshop", "241003MECH"))}</div>`)}${ftb("Default values", `<div class="fgs">${fg("Default work centre values", ro("Resource group", "241003MECH") + ro("Resource", "241003MECH"))}</div>`)}`;
  return apane(ab("Save", "save-wow", { icon: "save", g: "save-wow" }) + ab("New", "wow-new", { icon: "add", g: "new-wow", dis: !!S.wow.form }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Options</button>`) + msgBar() +
    `<div class="pgb"><div class="lcol"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label><div class="litems">${list.map(l => `<button class="litem ${l.id === cur.id ? "sel" : ""}" data-a="wowsel" data-x="${l.id}">${esc(l.n)}<small>${l.t}</small></button>`).join("")}</div></div>
    <div class="rcol"><div class="ph2" style="padding-left:4px"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h1>Work order workers</h1></div>${body}</div></div>`;
};
V.ws = () => {
  const cur = WSS.find(w => w[0] === S.ws.sel), isM = cur[0] === "241003MECH";
  const res = (isM ? [["01247", "Bo Kjeldsen"], ["01283", "David Lund"], ["01347", "Henrik Brandt"], ["01388", "Lars Ravn"]] : [["01262", "Camilla Dahl"]]).map(r => ({ id: r[0], n: r[1] }));
  if (isM && S.ws.added) res.push({ id: R.no, n: nm(), nw: 1 });
  return apane(ab("Save", "save-ws", { icon: "save", g: "save-ws" }) + ab("Edit", "", { icon: "draw_text" }) + ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + `<button class="abtn tab">Workshop</button><button class="abtn tab">Options</button>`) + msgBar() +
    `<div class="pgb"><div class="lcol"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label><div class="litems">${WSS.map(w => `<button class="litem ${w[0] === cur[0] ? "sel" : ""}" data-a="wssel" data-x="${w[0]}" data-g="ws-${w[0]}">${w[0]}<small>${esc(w[1])}</small></button>`).join("")}</div></div>
    <div class="rcol"><div class="ph2" style="padding-left:4px"><div class="cap">Standard view ${ic("chevron_down", "i16")}</div><h1>Workshop</h1><div class="fgs">${fg("", ro("Workshop", cur[0]))}${fg("w2", ro("Name", cur[1]))}</div></div>
    ${ftb("General", `<div class="fgs">${fg("General", ro("Person in charge", "Lars Ravn", "", 1))}${fg("", ro("Calendar", "Service", "", 1))}${fg("", ro("Location", "") + ro("Business operation", cur[0], "", 1))}${fg("Scheduling", ro("Planning strategy", "Resource pool") + ro("Planning horizon", "14"))}${fg("Warehouse", ro("Default warehouse", R.wh, "", 1))}</div>`)}
    ${ftb("Contact information", "", { closed: 1 })}${ftb("Timeslots", "", { closed: 1 })}${ftb("Active reception", "", { closed: 1 })}${ftb("Resource pools", "", { closed: 1 })}
    ${ftb("Resources", `<div class="linkbar"><button data-a="ws-add" data-g="ws-add" ${isM && !S.ws.added ? "" : 'aria-disabled="true"'}>${ic("add", "i16")}Add</button><button>${ic("delete", "i16")}Remove</button></div><div class="gridwrap" style="max-width:560px"><table class="g gsm"><tr><th class="rc"><span class="rd"></span></th><th>Resource</th><th>Name</th></tr>${res.map(r => `<tr class="row ${r.nw ? "newrow" : ""}"><td class="rc"><span class="rd"></span></td><td>${r.id}</td><td>${esc(r.n)}</td></tr>`).join("")}</table></div>`)}
    </div></div>`;
};
const USERS = [["ABECH", "Anders Bech", "01207"], ["AVESTERGAARD", "Anne Vestergaard", "01217"], ["BKJELDSEN", "Bo Kjeldsen", "01247"], ["CDAHL", "Camilla Dahl", "01262"], ["DLUND", "David Lund", "01283"], ["EKROGH", "Emil Krogh", ""], ["FTHORSEN", "Frederik Thorsen", "01317"], ["HBRANDT", "Henrik Brandt", "01347"], ["LRAVN", "Lars Ravn", "01388"]];
V.users = () => apane(ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + ab("Import users", "") + ab("Maintain versions", "") + ab("Batch import", "") + ab("User statistics", "") + `<button class="abtn tab">SecurityPIN</button><button class="abtn tab">Options</button>`) + msgBar() +
  `<div class="pg"><div class="ph2"><div class="cap">Users | Standard view ${ic("chevron_down", "i16")}</div><h1>Users</h1></div><div class="pgb one">
  <div class="filterrow"><label class="filter">${ic("search", "i16")}<input placeholder="Filter"></label><label class="chk"><input type="checkbox" checked> Enabled only</label></div>
  <div class="gridwrap"><table class="g"><tr><th class="rc"><span class="rd"></span></th><th>User ID</th><th>User name</th><th>Enabled</th><th>Company</th><th>Person</th><th>Provider</th><th>Email</th></tr>
  ${USERS.map(u => { const me = u[0] === R.user, person = me ? (S.usr.person ? nm() : "") : u[1]; return `<tr class="row ${me ? "sel" : ""}"><td class="rc"><span class="rd"></span></td><td><a class="lnk" style="cursor:pointer" data-a="usr-open" data-x="${u[0]}" data-g="usr-${u[0]}">${u[0]}</a></td><td>${esc(u[1])}</td><td>✓</td><td>${R.co}</td><td ${me ? `data-g="usr-person-col"` : ""}>${esc(person)}</td><td>https://sts.windows.net/</td><td>${mail(u[1])}</td></tr>`; }).join("")}</table></div></div></div>`;
V.user = () => apane(ab("Save", "save-user", { icon: "save", g: "save-user" }) + ab("New", "", { icon: "add" }) + ab("Delete", "", { icon: "delete" }) + ab("Import users", "") + ab("Maintain versions", "") + ab("Batch import", "") + `<button class="abtn tab">SecurityPIN</button><button class="abtn tab">Options</button>`) + msgBar() +
  `<div class="pg" style="overflow:auto"><div class="ph2"><div class="cap">Users | Standard view ${ic("chevron_down", "i16")}</div><h1>${R.user} : ${esc(nm())}</h1></div><div style="padding:0 16px 16px">
  ${ftb("User details", `<div class="fgs">${fg("", ro("User ID", R.user))}${fg("", ro("User name", nm()))}${fg("", ro("Provider", "https://sts.windows.net/"))}${fg("", ro("Email", mail(nm())))}${fg("", ro("Telemetry ID", "7c1e0a52-3d9b-4f61-a0c8-1b2f6e9d4a07"))}${fg("", ro("Company", R.co))}${fg("", fld("Person", `<div class="ctl w lk" data-lk="person" data-g="f-person"><input value="${esc(LK.person.get())}"><span class="dd">${ic("chevron_down", "i16")}</span></div>`) + sw("Enabled", true))}</div>`)}
  ${ftb("User's roles", `<div class="linkbar"><button>${ic("add", "i16")}Assign roles</button><button>${ic("delete", "i16")}Remove roles</button><button data-a="oa-open" data-g="usr-assignorg" ${S.usr.roleSel ? "" : 'aria-disabled="true"'}>Assign organizations</button><button>Role audit trail</button><button>${ic("add", "i16")}Get default roles</button><button>Remove default roles</button><button>Default user roles ${ic("chevron_down", "i16")}</button><button>${ic("add", "i16")}Manually assignments</button></div>
    <div class="tree" data-g="roles-tree" style="max-width:520px"><div class="tn">${ic("chevron_down", "i16")}<b>Roles</b></div>${FO_ROLES.map(r => `<div class="tn l1 ${S.usr.roleSel === r ? "sel" : ""}" data-a="rolesel" data-x="${r}" data-g="role-${r === "System user" ? "sys" : "mech"}">${esc(r)}${S.grants[r] ? `<span class="pillok" style="margin-left:auto">${ic("checkmark_circle", "i16")}Org: ${R.co}</span>` : ""}</div>`).join("")}</div>`)}
  </div></div>`;
V.oa = () => {
  const o = S.oa, g = S.grants[o.role];
  return apane(ab("Close", "back", { icon: "dismiss", g: "oa-close" }) + `<button class="abtn tab">Options</button>`) + msgBar() +
    `<div class="pg" style="overflow:auto"><div class="ph2"><div class="cap">Assign organizations</div><h1>${R.user} : ${esc(o.role)}</h1></div><div style="padding:0 16px 16px;max-width:980px">
    <div class="ecard2" style="margin:0 0 10px"><div class="radios"><button class="radio ${o.mode === "all" ? "on" : ""}" data-a="oa-mode" data-x="all"><i></i>Grant access to all organizations</button><button class="radio ${o.mode === "specific" ? "on" : ""}" data-a="oa-mode" data-x="specific" data-g="oa-specific"><i></i>Grant access to specific organizations</button></div></div>
    ${o.mode === "specific" ? `<div class="linkbar"><button data-a="oa-grant" data-x="kids" data-g="oa-gwc" ${o.sel ? "" : 'aria-disabled="true"'}>Grant with children</button><button data-a="oa-grant" data-x="grant" data-g="oa-grant" ${o.sel ? "" : 'aria-disabled="true"'}>Grant</button><button ${g ? "" : 'aria-disabled="true"'} data-a="oa-revoke">Revoke</button></div>
    <div class="gridwrap"><table class="g"><tr><th class="rc">${ic("arrow_clockwise", "i16")}</th><th>Organization type</th><th>Operating unit types</th><th>Organization name</th><th>Organization ID</th><th>Hierarchy</th><th>Access</th></tr>
    ${COMPANIES.map(c => `<tr class="row ${o.sel === c[0] ? "sel" : ""}" data-a="oa-sel" data-x="${c[0]}" data-g="oa-${c[0]}"><td class="rc"><span class="rd"></span></td><td>Legal entity</td><td>None</td><td class="lnk">${c[1]}</td><td>${c[0]}</td><td></td><td>${g && g === c[0] ? `<span class="pillok">${ic("checkmark_circle", "i16")}Granted</span>` : ""}</td></tr>`).join("")}</table></div>` : `<div class="empty">The role applies to all organizations.</div>`}
    </div></div>`;
};
function msgBar() { return S.msg && S.msg.v === S.v ? `<div class="msgs"><div class="msg ${S.msg.k}">${ic(S.msg.k === "ok" ? "checkmark_circle" : "info")}<span>${S.msg.t}</span><button class="x" data-a="msgx">${ic("dismiss", "i16")}</button></div></div>` : ""; }
const say = (k, t) => { S.msg = { k, t, v: S.v }; };

/* ---------- CE ---------- */
const CEUSERS = [["Anders Bech", "ABECH", "Mechanic"], ["Anne Vestergaard", "AVESTERGAARD", "Service advisor"], ["Camilla Dahl", "CDAHL", "Service advisor"], ["Emil Krogh", "EKROGH", "Workshop mechanic"], ["Frederik Thorsen", "FTHORSEN", "Mechanic"], ["Gitte Rasmussen", "GRASMUSSEN", "Service advisor"], ["Lars Ravn", "LRAVN", "Workshop manager"]];
function ceTop(app) {
  return `<header class="ce-top"><button class="waffle" data-a="waffle" data-g="tb-waffle-ce" aria-label="App launcher">${ic("grid_dots")}</button><div class="an">${app === "ce-svc" ? `<span>Dynamics 365</span>Service Center` : "Admin Management"}</div><div class="ce-search">${ic("search", "i16")} Search</div>${app === "ce-svc" ? `<span class="env">SANDBOX</span>` : ""}<button class="tbtn">${ic("sparkle")}</button><button class="tbtn">${ic("add")}</button><button class="tbtn">${ic("filter")}</button><button class="tbtn">${ic("question_circle")}</button><button class="tbtn">${ic("settings")}</button><span class="avatar">HA</span></header>`;
}
function renderCE() {
  const c = S.ce;
  if (S.app === "ce-admin") {
    const nav = `<nav class="ce-nav"><div class="navs"><button class="ni">${ic("home", "i16")}Home</button><button class="ni">${ic("history", "i16")}Recent</button><button class="ni">${ic("pin", "i16")}Pinned</button><div class="nh">Users &amp; Teams</div><button class="ni cur" data-a="ce-users">${ic("people_i", "i16")}Users</button><button class="ni">Teams</button><button class="ni">Business Units</button><button class="ni">Security Roles</button><div class="nh">Contoso</div><button class="ni">Business Entitlements</button><button class="ni">Business Operations</button><button class="ni">Facilities</button></div>
      <div class="ce-area"><button><span class="sq">AM</span>Admin Management<span class="ar">${ic("chevron_up", "i16")}</span></button></div></nav>`;
    let main;
    if (c.view === "users") {
      main = `<div class="ce-cmd"><button>${ic("board")}Show Chart</button><button>${ic("add")}New</button><button>${ic("delete")}Delete</button><button>${ic("arrow_clockwise")}Refresh</button><button>${ic("open")}Email a Link</button><button>${ic("document_sync")}Flow</button><button>${ic("document_data")}Run Report</button><button>${ic("arrow_download")}Export to Excel</button></div>
      <div class="ce-scroll"><div class="ce-card"><div class="ce-listh"><h2>Enabled Users ${ic("chevron_down", "i16")}</h2><label class="q">${ic("search", "i16")}<input placeholder="Filter by keyword"></label></div>
      <table class="ce-g"><tr><th style="width:30px"><span class="ck"></span></th><th>Full Name ↑</th><th>Business Unit</th><th>Title</th><th>Primary Email</th><th>Main Phone</th></tr>${CEUSERS.map(u => `<tr class="row"><td><span class="ck"></span></td><td><a data-a="ce-open" data-x="${u[1]}" data-g="ceu-${u[1]}">${u[0]}</a></td><td>${R.co}</td><td>${u[2]}</td><td>${mail(u[0])}</td><td>---</td></tr>`).join("")}</table></div></div>`;
    } else {
      const n = nm(), f = (l, v, cls = "", g) => `<div class="ce-f"${g_(g)}><label>${l}</label><div class="v ${cls}">${v || "---"}</div></div>`;
      main = `<div class="ce-cmd"><button data-a="ce-users" aria-label="Back">${ic("arrow_left")}</button><button data-a="ce-save" data-g="ce-save">${ic("save")}Save</button><button>${ic("save")}Save &amp; Close</button><button>${ic("add")}New</button><div class="sep"></div><button data-a="ce-roles" data-g="ce-roles">${ic("lock_closed")}Manage Roles</button><button data-a="ce-teams" data-g="ce-jointeams">${ic("people_i")}Join Teams</button><div class="sep"></div><button>${ic("checkmark_circle")}Approve Email</button><button>${ic("dismiss")}Reject Email</button><button>${ic("open")}Open Mailbox</button><button>${ic("delete")}Delete</button><button>${ic("arrow_clockwise")}Refresh</button><button>${ic("search")}Check Access</button><button>${ic("arrow_redo")}Reassign Records</button><button>${ic("more_horizontal")}</button></div>
      <div class="ce-scroll"><div class="ce-hdr"><div class="row"><div class="rimg">${ini(n)}</div><div><h2>${esc(n)}<small>- ${c.saved ? "Saved" : "Unsaved"}</small></h2><div class="et">User · User ${ic("chevron_down", "i16")}</div></div></div><div class="ce-tabs"><button class="on">Summary</button><button>Details</button><button>Administration</button><button>Related ${ic("chevron_down", "i16")}</button></div></div>
      <div class="ce-cols"><div><div class="ce-card"><h3>User Information</h3>${f("First Name", esc(S.emp ? S.emp.first : R.first))}${f("Last Name", esc(S.emp ? S.emp.last : R.last))}${f("Nickname")}${f("Title", "Workshop mechanic")}${f("Primary Email", mail(n), "lnk")}${f("Mobile Phone")}${f("Main Phone")}</div>
        <div class="ce-card" data-g="ce-rolescard"><h3>Security Roles</h3><div class="ce-teams">${c.roles.map(r => `<div class="t ${r !== "Basic User" ? "new" : ""}">${ic("lock_closed", "i16")}<span>${esc(r)}</span></div>`).join("")}</div></div></div>
      <div><div class="ce-card"><h3>Timeline <span class="acts"><button>${ic("add")}</button><button>${ic("filter")}</button></span></h3><div class="ce-tl"><div class="it"><i>FO</i><div>Worker <a>${R.no} ${esc(n)}</a> synchronised from Finance and Operations (dual-write)<br><span style="color:#9E9E9E">${TODAY_S.replace(/\//g, "-")} 09:12</span></div></div><div class="it"><i>FO</i><div>Bookable resource <a>${esc(n)}</a> created with calendar <a>${R.cal}</a><br><span style="color:#9E9E9E">${TODAY_S.replace(/\//g, "-")} 09:12</span></div></div><div class="it"><i>SYS</i><div>User account created by <a>Microsoft Entra ID sync</a><br><span style="color:#9E9E9E">11-28-2026 14:03</span></div></div></div></div>
        <div class="ce-card" data-g="ce-entcard"><h3>Business Entitlements <span class="acts"><button data-a="ce-newent" data-g="ce-newent">${ic("add")}New Business Entitlement</button><button>${ic("more_vertical")}</button></span></h3>
        <table class="ce-g"><tr><th><span class="ck"></span></th><th>Business Operation ↑</th><th>Name</th><th>Created On</th><th>Default</th></tr>${c.ents.length ? c.ents.map(e => `<tr class="row" style="background:#F1FAF1"><td><span class="ck"></span></td><td><a>${e.bo}</a></td><td><a>${esc(n)} – ${e.bo}</a></td><td>${TODAY_S.replace(/\//g, "-")} 09:31</td><td>${e.def ? "Yes" : "No"}</td></tr>`).join("") : `<tr><td colspan="5" style="text-align:center;color:#616161;height:60px">No data available.</td></tr>`}</table><div style="font-size:12px;color:#616161;margin-top:6px">Rows: ${c.ents.length}</div></div></div>
      <div><div class="ce-card" data-g="ce-teamscard"><h3>Teams <span class="acts"><button>${ic("more_vertical")}</button></span></h3><div class="ce-teams">${c.teams.map(t => `<div class="t ${t === R.team ? "new" : ""}"><span class="ck"></span><a>${esc(t)}</a></div>`).join("")}</div><div style="font-size:12px;color:#616161;margin-top:4px">Rows: ${c.teams.length}</div></div>
        <div class="ce-card"><h3>Organization Information</h3>${f("Site")}${f("Territory")}${f("Business Unit", R.co, "lnk")}${f("Manager", "Lars Ravn", "lnk")}${f("Position")}${f("Company to default on forms", R.co, "lnk")}${f("Currency", "Danish Krone", "lnk")}</div>
        <div class="ce-card"><h3>Business Management</h3>${f("Business", R.co, "lnk")}${f("Business Facility", R.site, "lnk")}${f("Business Operation", c.ents.length ? R.bo : "", "lnk")}${f("Last Known Business Operation Sales")}${f("Weekend helper")}</div></div></div></div>`;
    }
    return ceTop("ce-admin") + `<div class="ce-body">${nav}<div class="ce-main">${main}</div></div>` + ceDialogs();
  }
  /* Service Center */
  const area = c.area;
  const items = area === "Scheduling" ? [["Planning", [["Schedule Board", "sb"], ["Planning Board"], ["Bookings"], ["Time Off Requests"], ["Absence Registrations"]]], ["Resources", [["Resources"], ["Timesheets"], ["Roles"], ["Skills"]]], ["Requirements", [["Resource Requirements"], ["Requirement Groups"]]], ["Ratings", [["Rating Models"], ["Rating Values"]]], ["Settings", [["Planning Boards"], ["Planning Pools"]]]]
    : [["My Work", [["Dashboards", "home"], ["Activities"]]], ["Service", [["Service Orders"], ["Service Appointments"], ["Customers"], ["Devices"]]]];
  const nav = `<nav class="ce-nav"><div class="navs"><button class="ni">${ic("home", "i16")}Home</button><button class="ni">${ic("history", "i16")}Recent</button><button class="ni">${ic("pin", "i16")}Pinned</button>${items.map(([h, l]) => `<div class="nh">${h}</div>` + l.map(([t, v]) => `<button class="ni ${v && c.sv === v ? "cur" : ""}" ${v ? `data-a="ce-sv" data-x="${v}" data-g="ce-${v}"` : ""}>${t}</button>`).join("")).join("")}</div>
    <div class="ce-area">${AREAM ? `<div class="ce-areamenu"><div class="mh">Change area</div>${["Service", "Business", "Scheduling", "Inspections", "Devices", "Models", "Settings", "Help and Support"].map(a => `<button data-a="ce-area" data-x="${a}" data-g="ce-area-${a.replace(/ /g, "_")}">${a === area ? "✓" : "&nbsp;&nbsp;"} ${a}</button>`).join("")}</div>` : ""}<button data-a="ce-areamenu" data-g="ce-areaswitch"><span class="sq">${area[0]}</span>${area}<span class="ar">${ic("chevron_down", "i16")}</span></button></div></nav>`;
  let main;
  if (c.sv === "sb") {
    const rows = c.sbRes.map(id => RS_ALL.find(r => r[1] === id) || [id, id]);
    const hours = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
    main = `<div class="sb-tabs"><span class="on">241003_MECH</span><span>Initial public view</span><span>Software Updates</span><span>Service Plus</span><span>Tyre Change</span><span>Diagnostics</span><span>+</span></div>
    <div class="sb-tool"><button data-a="sb-filters" data-g="sb-filters">${ic("filter")}Filters</button><button>Hourly ${ic("chevron_down", "i16")}</button><button>${ic("board")}Gantt ${ic("chevron_down", "i16")}</button><button>Today</button><button>${ic("chevron_left", "i16")}</button><button>04-12-2026 – 04-12-2026</button><button>${ic("chevron_right", "i16")}</button><button>Book</button><button>${ic("more_horizontal")}</button></div>
    <div class="sb-main ${c.sbFilt ? "" : "nofilt"}">${c.sbFilt ? `<div class="sb-filt"><div class="fh">Resource filters <span>×</span></div><div class="fa"><button>${ic("arrow_undo", "i16")}Reset to default</button><button data-a="sb-savedef" data-g="sb-savedef">${ic("save", "i16")}Save as default</button></div><div style="color:#616161">Filtered by selected resources (${c.sbRes.length})</div>${["Characteristics - Rating", "Roles", "Territories", "Organizational Units", "Resource Types", "Pool Types"].map(l => `<div class="fl">${l}</div><div class="fi"></div>`).join("")}<div class="apply"><button class="btn pri">Apply</button></div></div>` : "<div></div>"}
      <div class="sb-res"><div class="rh"><div class="q">${ic("search", "i16")} Search resources</div></div><div class="sel"><button data-a="sb-selres" data-g="sb-selres" style="border:0;background:none;color:#0F6CBD;cursor:pointer;display:flex;gap:4px;align-items:center;padding:0;font-size:12px">${ic("people_i", "i16")}Select Resources</button></div>
      <div class="sb-r"><div class="ra" style="background:#E8DAEF;color:#5C2E91">PL</div><div>241003_Diagnostics<small>0 Resources</small></div></div>${rows.map(r => `<div class="sb-r ${r[1] === R.user && c.sbNew ? "new" : ""}" ${r[1] === R.user ? `data-g="sbrow-${R.user}"` : ""}><div class="ra">${ini(r[0])}</div><div>${esc(r[0])}<small>(${r[1] === "VHOLM" ? "1h 30m" : "0m"} booked) ${r[1] === "VHOLM" ? "17" : "0"}%</small></div></div>`).join("")}</div>
      <div class="sb-grid"><div class="sb-hours"><div class="day">fredag · 04-12-2026</div>${hours.map(h => `<div>${h}</div>`).join("")}</div><div class="sb-sel0"></div><div class="sb-row">${hours.map(() => "<div></div>").join("")}</div>${rows.map(r => `<div class="sb-row">${hours.map((h, k) => `<div class="${k > 10 ? "off" : ""}"></div>`).join("")}${r[1] === "VHOLM" ? `<div class="sb-bk" style="left:34%;width:12%">SO-102994<br>Service + oil change</div>` : ""}</div>`).join("")}</div></div>
    <div class="sb-bot"><div class="bt"><span class="on">Waitrow</span><span>Service Orders Planned Today</span><span>Spillover</span><span>Unscheduled Service Orders</span><span>Waitrow Sales (PDI)</span></div><div class="cols"><span>Service Order</span><span>Service Appointment</span><span>Service Status</span><span>Customer</span><span>Primary Contact</span><span>Device Registration</span><span>Arrival Expected On</span><span>Duration</span></div><div class="nd">No data available.</div></div>`;
  } else {
    main = `<div class="ce-cmd"><button>${ic("arrow_clockwise")}Refresh All</button><button>${ic("add")}New</button></div><div class="ce-scroll"><div class="ce-card"><div class="ce-listh"><h2>Service Advisor Dashboard ${ic("chevron_down", "i16")}</h2></div><table class="ce-g"><tr><th>Service Order</th><th>Customer</th><th>Device Registration</th><th>Status</th><th>Arrival</th></tr>${[["SO-102994", "Mette Juhl", "CX 41 882", "Planned", "09:30"], ["SO-102997", "Aarhus Taxa ApS", "DF 12 305", "Arrived", "08:05"], ["SO-103001", "Niels Friis", "AB 77 140", "Waiting", "10:45"]].map(r => `<tr class="row">${r.map((v, k) => `<td>${k ? v : `<a>${v}</a>`}</td>`).join("")}</tr>`).join("")}</table></div></div>`;
  }
  return ceTop("ce-svc") + `<div class="ce-body">${nav}<div class="ce-main">${main}</div></div>` + ceDialogs();
}
function ceDialogs() {
  const c = S.ce;
  if (c.dlg === "roles") return `<div class="ce-scrim"><div class="ce-dlg"><h3>Manage user roles <button data-a="ce-dlgx">${ic("dismiss")}</button></h3><div class="b"><div style="color:#616161;margin-bottom:8px">${esc(nm())} · Business unit ${R.co}. Select the roles this user needs.</div>${CE_ROLES.map(([r, d]) => `<div class="ce-chk ${c.dlgRoles.includes(r) ? "on" : ""}" data-a="ce-rolechk" data-x="${esc(r)}" data-g="ce-role-${slug(r)}"><span class="ck">${c.dlgRoles.includes(r) ? "✓" : ""}</span>${esc(r)}<small>${d}</small></div>`).join("")}</div><div class="f"><button class="btn pri" data-a="ce-roles-save" data-g="ce-roles-save">Save</button><button class="btn" data-a="ce-dlgx">Cancel</button></div></div></div>`;
  if (c.dlg === "teams") return `<div class="ce-scrim"><div class="ce-dlg"><h3>Join teams <button data-a="ce-dlgx">${ic("dismiss")}</button></h3><div class="b"><div style="color:#616161;margin-bottom:8px">Select the teams ${esc(nm())} should join.</div>${CE_TEAMS.filter(t => !c.teams.includes(t[0])).map(([t, d]) => `<div class="ce-chk ${c.teamPick === t ? "on" : ""}" data-a="ce-teampick" data-x="${t}" data-g="ce-team-${slug(t)}"><span class="ck">${c.teamPick === t ? "✓" : ""}</span>${esc(t)}<small>${d}</small></div>`).join("")}</div><div class="f"><button class="btn pri" data-a="ce-join" data-g="ce-join" ${c.teamPick ? "" : 'aria-disabled="true"'}>Join</button><button class="btn" data-a="ce-dlgx">Cancel</button></div></div></div>`;
  if (c.qc) return `<div class="ce-qc" role="dialog" aria-label="Quick create"><h3>Quick Create: Business Entitlement</h3><div class="b">
    <div class="ce-qf"><label>Business Operation <span style="color:#B10E1C">*</span></label><div class="in ${c.qc.bo ? "" : "ph"}" data-lk="bo" data-g="f-bo">${esc(c.qc.bo || "Look for Business Operation")}${ic("search", "i16")}</div></div>
    <div class="ce-qf"><label>Name</label><div class="in ro">${c.qc.bo ? `${esc(nm())} – ${c.qc.bo}` : "---"}</div></div>
    <div class="ce-qf"><label>User</label><div class="in ro" style="color:#0F6CBD">${esc(nm())}</div></div>
    <div class="ce-qf"><label>Default</label><button class="sw ${c.qc.def ? "on" : ""}" data-a="ce-entdef" data-g="ce-ent-default"><i></i>${c.qc.def ? "Yes" : "No"}</button></div>
    </div><div class="f"><button class="btn pri" data-a="ce-entsave" data-g="ce-ent-save" ${c.qc.bo ? "" : 'aria-disabled="true"'}>Save and Close</button><button class="btn" data-a="ce-entx">Cancel</button></div></div>`;
  if (c.sbDlg) {
    const d = c.sbDlg, q = (d.q || "").toLowerCase(), all = RS_ALL.filter(r => !d.sel.includes(r[1]) && (!q || r[0].toLowerCase().includes(q)));
    return `<div class="ce-scrim"><div class="ce-dlg wide"><h3>Resources <button data-a="sb-dlgx">${ic("dismiss")}</button></h3><div class="b">
    <div class="rs-top"><div><label>Search</label><div class="in">${ic("search", "i16")}<input data-sbq placeholder="Filter resources by name..." value="${esc(d.q || "")}"></div></div><div><label>Resource Types</label><div class="in">[Any Resource Type] </div></div><div><label>Service Territory</label><div class="in">[Any Territory]</div></div></div>
    <div class="rs"><div class="box"><div class="bh">All Resources <span>${ic("arrow_clockwise", "i16")}</span></div><div class="bb"><table><tr><th>Name</th><th>Resource Type</th><th>Territory</th></tr>${all.map(r => `<tr class="row ${d.mark === r[1] ? "sel" : ""}" data-a="rs-mark" data-x="${r[1]}" data-g="rs-all-${r[1]}"><td><a>${esc(r[0])}</a></td><td>User</td><td>&lt;Unspecified&gt;</td></tr>`).join("")}</table></div><div class="pager">«  ‹  Page 1 of 1  ›  »</div></div>
    <div class="arrows"><button data-a="rs-add" data-g="rs-add" ${d.mark ? "" : 'aria-disabled="true"'} aria-label="Add">›</button><button aria-disabled="true" aria-label="Remove">‹</button><button aria-label="Remove all">«</button></div>
    <div class="box"><div class="bh">Selected Resources</div><div class="bb"><table><tr><th>Name</th><th>Resource Type</th><th>Territory</th></tr><tr class="row"><td><a>241003_Diagnostics</a></td><td>Pool</td><td>&lt;Unspecified&gt;</td></tr>${d.sel.map(id => { const r = RS_ALL.find(x => x[1] === id); return `<tr class="row ${id === R.user ? "new" : ""}"><td><a>${esc(r[0])}</a></td><td>User</td><td>&lt;Unspecified&gt;</td></tr>`; }).join("")}</table></div></div></div>
    </div><div class="f"><button class="btn pri" data-a="rs-apply" data-g="rs-apply">Apply</button><button class="btn" data-a="sb-dlgx">Cancel</button></div></div></div>`;
  }
  return "";
}

/* ---------- render ---------- */
function render() {
  const sk = {}; document.querySelectorAll(".rcol,.pgb.one,.pg,.ce-scroll,.litems").forEach((e, k) => sk[k] = e.scrollTop);
  $("#tb-co").textContent = S.co; $("#hero-co").textContent = (COMPANIES.find(c => c[0] === S.co) || [, ""])[1];
  const home = S.v === "home";
  $("#v-home").classList.toggle("on", home); $("#v-page").classList.toggle("on", !home); $("#frame").classList.toggle("home", home);
  if (!home) $("#v-page").innerHTML = V[S.v]();
  $("#crumbs").innerHTML = home ? "" : CR[S.v].map((t, k) => (k ? ic("chevron_right", "i16") : "") + `<button>${esc(t)}</button>`).join("");
  const ce = $("#ce"); ce.hidden = S.app === "fo"; if (S.app !== "fo") ce.innerHTML = renderCE(); else ce.innerHTML = "";
  document.querySelectorAll(".rcol,.pgb.one,.pg,.ce-scroll,.litems").forEach((e, k) => { if (sk[k] != null) e.scrollTop = sk[k]; });
  stampIds(); persist(); gTick(true);
}
function show(v) { if (v === "home") { goHome(); return; } closeNav(); closePops(); S.hire = null; S.resNew = null; S.v = v; S.msg = null; if (v === "reslist") S.ribbon = "projres"; else if (v !== "emp") S.ribbon = null; busy(); render(); }

/* ---------- actions ---------- */
const A = {
  go: v => show(v), dead: t => goHome(t), back: () => show(BACK[S.v] || "home"), refresh: () => busy(),
  ribbon: k => { S.ribbon = S.ribbon === k ? null : k; render(); }, ftb: (x, el) => el.closest(".ftb").classList.toggle("closed"), msgx: () => { S.msg = null; render(); },
  "hire-open": () => { S.hire = { first: "", middle: "", prefix: "", last: "", known: "", start: TODAY_S }; render(); },
  "hire-cancel": () => { S.hire = null; render(); },
  "hire-add": () => { const h = S.hire; if (!h.first.trim() || !h.last.trim()) { toast("First name and Last name are required."); return; }
    if (!parseD(h.start) || parseD(h.start) >= TODAY) { toast("Employment start date must be in the past."); return; }
    S.emp = { first: h.first.trim(), last: h.last.trim(), no: R.no, start: h.start.trim() }; S.hire = null; S.empTab = "profile"; S.v = "emp"; S.msg = { k: "ok", t: `Worker ${esc(nm())} (${R.no}) was hired in ${R.co}.`, v: "emp" }; busy(); render(); },
  emptab: k => { S.empTab = k; render(); }, empsub: k => { S.empSub = k; render(); },
  "save-emp": () => { busy(); if (S.grp.val) S.grp.saved = true; say("ok", "Record saved."); render(); },
  "save-def": () => { busy(); S.def.saved = !!(S.def.site && S.def.wh); say("ok", "Employee default values saved."); render(); },
  ressel: id => { S.resSel = id; render(); },
  "res-open": () => { S.resNew = { worker: "" }; render(); }, "res-cancel": () => { S.resNew = null; render(); },
  "res-create": () => { const w = S.resNew && S.resNew.worker; if (!w) { toast("Select a worker first."); return; } if (w !== R.no) { toast("This worker already has a resource."); return; } S.res = { id: R.no, role: "", cal: "Service" }; S.resNew = null; S.resSel = R.no; busy(); say("ok", `Resource ${R.no} created with calendar Service.`); render(); },
  "role-new": () => { if (!S.roleLines || !S.roleLines.length) S.roleLines = [{ eff: TODAY_S, role: "" }]; render(); },
  "save-role": () => { if (S.roleLines && S.roleLines[0] && S.roleLines[0].role) { S.roleSaved = true; S.res.role = S.roleLines[0].role; say("ok", "Resource role saved."); } busy(); render(); },
  orgsel: id => { S.orgRes.sel = id; render(); },
  "cal-view": (x, el) => openMenu(el, "calview", [{ label: "Current", g: "m-current", act: () => S.orgRes.view = "Current" }, { label: "All", g: "m-all", act: () => S.orgRes.view = "All" }]),
  "cal-add": () => { if (S.orgRes.sel !== R.no) { toast(`Select resource ${R.no} first.`); return; } if (S.orgRes.newRow) { toast("A calendar line has already been added."); return; } S.orgRes.newRow = { cal: "" }; render(); },
  "save-orgres": () => { if (S.orgRes.newRow && S.orgRes.newRow.cal) { S.orgRes.saved = true; say("ok", `Calendar ${esc(S.orgRes.newRow.cal)} added. It syncs to CE with the employee.`); } busy(); render(); },
  rgsel: id => { S.rg.sel = id; render(); },
  "rg-add": () => { if (S.rg.sel !== R.rg) { toast(`Select resource group ${R.rg} first.`); return; } if (S.rg.newRow || S.rg.added) { toast("The resource line has already been added."); return; } S.rg.newRow = { res: "" }; render(); },
  "save-rg": () => { if (S.rg.newRow && S.rg.newRow.res === R.no) { S.rg.added = true; S.rg.newRow = null; S.rg.saved = true; say("ok", `${esc(nm())} added to resource group ${R.rg}.`); } busy(); render(); },
  wowsel: id => { S.wow.sel = id; render(); },
  "wow-new": () => { if (S.wow.form) { S.wow.sel = "new"; render(); return; } S.wow.form = { worker: "", ws: "", rg: "", res: "", resp: "" }; S.wow.sel = "new"; render(); },
  "save-wow": () => { const f = S.wow.form; if (f && f.worker && f.ws && f.rg && f.res === f.rg) { S.wow.saved = true; say("ok", "Work order worker saved."); } else if (f) { say("info", "Fill in Worker, Workshop, Resource group and Resource before saving."); } busy(); render(); },
  wssel: id => { S.ws.sel = id; render(); },
  "ws-add": (x, el) => { if (S.ws.sel !== R.ws) { toast(`Select workshop ${R.ws} first.`); return; } if (S.ws.added) { toast("The worker is already in this workshop."); return; } openLookup(el, "wsadd"); },
  "save-ws": () => { if (S.ws.added) { S.ws.saved = true; say("ok", `${esc(nm())} added to workshop ${R.ws}.`); } busy(); render(); },
  "usr-open": id => { if (id !== R.user) { toast("Open EKROGH for this walkthrough."); return; } show("user"); },
  rolesel: r => { S.usr.roleSel = r; render(); },
  "oa-open": () => { if (!S.usr.roleSel) { toast("Select a role first."); return; } S.oa = { role: S.usr.roleSel, mode: "all", sel: null }; show("oa"); },
  "oa-mode": m => { S.oa.mode = m; render(); }, "oa-sel": c => { S.oa.sel = c; render(); },
  "oa-grant": how => { if (!S.oa.sel) { toast("Select an organization first."); return; } if (how === "kids") { toast("Use Grant – the SOP grants specific organizations individually."); return; } S.grants[S.oa.role] = S.oa.sel; busy(); render(); },
  "oa-revoke": () => { delete S.grants[S.oa.role]; render(); },
  "save-user": () => { busy(); if (S.usr.person) S.usr.saved = true; say("ok", "User saved."); render(); },
  waffle: (x, el) => openWaffle(el),
  app: a => { closePops(); S.app = a; if (a === "fo") closeNav(); busy(); render(); },
  "ce-users": () => { S.ce.view = "users"; render(); }, "ce-open": id => { if (id !== R.user) { toast("Open Emil Krogh for this walkthrough."); return; } S.ce.view = "user"; render(); },
  "ce-roles": () => { S.ce.dlg = "roles"; S.ce.dlgRoles = S.ce.roles.slice(); render(); },
  "ce-rolechk": r => { const l = S.ce.dlgRoles; S.ce.dlgRoles = l.includes(r) ? l.filter(x => x !== r) : l.concat(r); render(); },
  "ce-roles-save": () => { S.ce.roles = S.ce.dlgRoles.slice(); S.ce.dlg = null; S.ce.saved = false; render(); },
  "ce-dlgx": () => { S.ce.dlg = null; render(); },
  "ce-teams": () => { S.ce.dlg = "teams"; S.ce.teamPick = null; render(); }, "ce-teampick": t => { S.ce.teamPick = S.ce.teamPick === t ? null : t; render(); },
  "ce-join": () => { if (!S.ce.teamPick) { toast("Tick a team first."); return; } S.ce.teams.push(S.ce.teamPick); S.ce.dlg = null; S.ce.saved = false; render(); },
  "ce-newent": () => { S.ce.qc = { bo: "", def: false }; render(); }, "ce-entdef": () => { S.ce.qc.def = !S.ce.qc.def; render(); },
  "ce-entsave": () => { if (!S.ce.qc.bo) { toast("Business Operation is required."); return; } S.ce.ents.push({ bo: S.ce.qc.bo, def: S.ce.qc.def }); S.ce.qc = null; S.ce.saved = false; render(); }, "ce-entx": () => { S.ce.qc = null; render(); },
  "ce-save": () => { S.ce.saved = true; busy(); render(); },
  "ce-areamenu": () => { AREAM = !AREAM; render(); }, "ce-area": a => { AREAM = false; S.ce.area = a; S.ce.sv = a === "Scheduling" ? "none" : "home"; render(); },
  "ce-sv": v => { S.ce.sv = v; render(); },
  "sb-filters": () => { S.ce.sbFilt = !S.ce.sbFilt; render(); },
  "sb-selres": () => { S.ce.sbDlg = { sel: S.ce.sbRes.slice(), mark: null, q: "" }; render(); },
  "sb-dlgx": () => { S.ce.sbDlg = null; render(); },
  "rs-mark": id => { S.ce.sbDlg.mark = id; render(); }, "rs-add": () => { const d = S.ce.sbDlg; if (d.mark) { d.sel.push(d.mark); d.mark = null; } render(); },
  "rs-apply": () => { S.ce.sbRes = S.ce.sbDlg.sel.slice(); S.ce.sbNew = S.ce.sbRes.includes(R.user); S.ce.sbDlg = null; busy(); render(); },
  "sb-savedef": () => { S.ce.sbSaved = true; toast(`${ic("checkmark_circle", "i16")} Saved as default. The board opens with these resources next time.`); render(); }
};
function openWaffle(anchor) {
  closePops(); WAF = true; const m = document.createElement("div"); m.className = "waffle-menu";
  m.innerHTML = `<h4>Apps</h4><button class="wapp" data-a="app" data-x="fo" data-g="app-fo"><span class="wi2" style="background:#0F6CBD">FO</span><span>Finance and Operations<small>Dynamics 365 · company ${S.co}</small></span></button><button class="wapp" data-a="app" data-x="ce-admin" data-g="app-admin"><span class="wi2" style="background:#5C2E91">AM</span><span>Admin Management<small>Dynamics 365 CE · users, roles, teams</small></span></button><button class="wapp" data-a="app" data-x="ce-svc" data-g="app-svc"><span class="wi2" style="background:#C43E1C">SC</span><span>Service Center<small>Dynamics 365 CE · scheduling</small></span></button>`;
  document.body.appendChild(m); m.onclick = e => e.stopPropagation(); stampIds();
  m.querySelectorAll("[data-a]").forEach(b => b.onclick = e => { e.stopPropagation(); A.app(b.dataset.x); });
  gTick();
}
document.addEventListener("click", e => {
  if (e.target.closest(".wb,.wb-resume,.wb-modal")) return;
  const lk = e.target.closest("[data-lk]");
  if (lk) { e.stopPropagation(); if (LKO === lk.dataset.lk) { if (!e.target.matches("input")) closePops(); } else openLookup(lk, lk.dataset.lk); gTick(); return; }
  if (!e.target.closest(".lkp,.menu,.waffle-menu")) { const had = LKO || MENU || WAF; closePops(); if (had) gTick(); }
  if (NAVO && !e.target.closest("#navpane,#flyout,#modbtn,#hamb")) closeNav();
  if (AREAM && !e.target.closest(".ce-area")) { AREAM = false; if (S.app === "ce-svc") render(); }
  const a = e.target.closest("[data-a]");
  if (a && !a.disabled && A[a.dataset.a]) { if (a.dataset.a !== "ce-areamenu" && a.dataset.a !== "ce-area") AREAM = AREAM && false; A[a.dataset.a](a.dataset.x, a, e); }
  else if (!a) fallbackClick(e);
  gTick();
});
document.addEventListener("input", e => {
  const lkc = e.target.matches("input") && e.target.closest("[data-lk]");
  if (lkc) { const k = lkc.dataset.lk; if (LKO !== k) openLookup(lkc, k); if (LKDRAW) LKDRAW(e.target.value); return; }
  const f = e.target.dataset && e.target.dataset.f; if (f) { setP(f, e.target.value); persist(); gTick(); }
  if (e.target.matches("[data-sbq]")) { S.ce.sbDlg.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $("[data-sbq]"); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
});
/* ---------- stable ids: every interactive element gets a unique, readable id ----------
   Format: <scope>--<name>, e.g. #emps-panel--hire-add (Hire and add details),
   #emps-panel--hire-add-hire (Hire), #top--tb-co, #nav--navsec-modules, #dap--next.
   Ids are derived from the element's role and label, so they're the same on every render. */
const IDSEL = 'button, a, input, select, textarea, [role="button"], [data-a], [data-lk], [data-gd], [data-mod], [data-navsec], [data-flyg], [data-flyall], [data-ws], .litem, .tn, tr.row, .ce-chk, .ftab, .radio, .sw, .tile, .rlink, .fly-a, .navitem, .sb-r, .lkp tr[data-v]';
const idSlug = t => String(t).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
function idScope(el) {
  const lk = el.closest(".lkp");
  return el.closest("#gd-root") ? "dap" : lk ? "lookup-" + (lk.dataset.key || "") : el.closest(".menu") ? "menu" : el.closest(".waffle-menu") ? "apps"
    : el.closest("#navpane") ? "nav" : el.closest("#flyout") ? "nav-" + idSlug(FLYM || "flyout") : el.closest(".ce-scrim,.ce-qc") ? "ce-dialog"
    : el.closest("#ce") ? S.app : el.closest(".sdlg") ? S.v + "-panel" : el.closest("#v-page") ? S.v : el.closest("#v-home") ? "home"
    : el.closest(".top") ? "top" : el.closest(".rail,.rrail") ? "rail" : "page";
}
function idName(el) {
  const d = el.dataset;
  if (d.g) return d.g; if (d.gd) return d.gd; if (d.lk) return "field-" + d.lk; if (d.navsec) return "navsec-" + d.navsec; if (d.flyg) return "group-" + d.flyg;
  if (d.flyall) return d.flyall === "1" ? "expand-all" : "collapse-all"; if (d.mod) return "module-" + d.mod; if (d.ws) return "workspace-" + d.ws; if (d.v) return d.v;
  if (d.a && d.x) return d.a + "-" + d.x;
  const lab = el.matches("input,select,textarea,.sw") && el.closest(".fld") && el.closest(".fld").querySelector("label");
  if (lab) return lab.textContent + (el.matches(".sw") ? " toggle" : "");
  const t = String(el.getAttribute("aria-label") || el.getAttribute("title") || (el.matches("input,select,textarea") ? (d.f || el.placeholder || "input") : el.textContent) || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
  return d.a && !idSlug(d.a).includes(idSlug(t)) ? d.a + "-" + t : d.a || t;
}
function stampIds() {
  document.body.querySelectorAll(IDSEL).forEach(el => {
    if (el.id && !el.hasAttribute("data-autoid")) return;
    const base = idSlug(idScope(el)) + "--" + idSlug(idName(el)); let id = base, n = 2;
    while (true) { const o = document.getElementById(id); if (!o || o === el) break; id = base + "-" + n++; }
    if (el.id !== id) { el.id = id; el.setAttribute("data-autoid", ""); }
  });
}
let stampQ = false;
new MutationObserver(() => { if (stampQ) return; stampQ = true; queueMicrotask(() => { stampQ = false; stampIds(); }); }).observe(document.body, { childList: true, subtree: true });
stampIds();

/* ---------- every clickable element does something ----------
   Buttons with a screen in this prototype open it. Everything else returns to
   the home page of the current app and discards unsaved dialog input. */
/* Going home resets everything: all screens and form data go back to their
   initial state, any automated step stops, and a flow that was running starts
   again from step 1. */
function goHome(label) {
  const wasRunning = S.started && S.step < STEPS.length && !S.paused && !S.hideFlow;
  gRun++; clearTimeout(gAdvT); gAdvT = null; gLastStep = -1; gNudge = ""; gLostAt = 0; gBackNav = false;
  const hide = !!S.hideFlow; S = fresh(); S.hideFlow = hide; closeNav(); closePops(); AREAM = false;
  if (wasRunning) S.started = true;
  persist(); $("#gd-root").innerHTML = ""; busy(); render();
  toast(label ? `${esc(String(label).trim().slice(0, 40))} has no screen in this prototype. Back to home: everything was reset${wasRunning ? " and the flow restarted" : ""}.`
              : `Back to home: everything was reset${wasRunning ? " and the flow restarted from step 1" : ""}.`);
}
const FB_SEL = 'button, a, [role="button"], tr.row, .rlink, .navitem, .fly-a, .ftab, .tn, .sb-tabs span, .ce-tabs button, td.dy, .navb, .wih, .navpin, .sw, .sb-r, .ce-g a, .ebar span, .ico3 span, .lsel, .sb-filt .fh span, .sb-bot .bt span, .rs .pager, .ce-search, .people';
const FO_PAGES = { "home": "home", "employees": "emps", "resource list": "reslist", "resource groups": "rg", "users": "users" };
function fallbackClick(e) {
  const t = e.target.closest(FB_SEL);
  if (!t || t.onclick || t.closest("[data-gd],#gd-root,.lkp,.menu,.waffle-menu,.wb")) return;
  /* elements whose behaviour is local UI */
  if (t.matches("tr.row")) { const tb = t.closest("table"); tb && tb.querySelectorAll("tr.row.sel").forEach(r => r.classList.remove("sel")); t.classList.add("sel"); return; }
  if (t.matches(".sw")) { const on = !t.classList.contains("on"); t.classList.toggle("on", on); t.lastChild.textContent = on ? "Yes" : "No"; return; }
  if (t.matches("td.dy")) { document.querySelectorAll("#cal td.today").forEach(x => x.classList.remove("today")); t.classList.add("today"); return; }
  if (t.matches(".wih")) { t.closest(".wi").classList.toggle("closed"); return; }
  if (t.matches(".navpin")) { t.classList.toggle("on"); return; }
  if (t.matches(".tn,.sb-r")) { t.classList.toggle("sel"); return; }
  if (t.matches(".sb-filt .fh span")) { S.ce.sbFilt = false; render(); return; }
  if (t.matches(".people,.ce-search")) return; /* search boxes: typing is their action */
  if (t.id === "rl-fav" || t.id === "rl-rec" || t.id === "rl-ws") { e.stopPropagation(); closePops(); openNav(); NAVSEC.add(t.id === "rl-fav" ? "Favorites" : t.id === "rl-rec" ? "Recent" : "Workspaces"); drawNav(); return; }
  const label = String(t.getAttribute("aria-label") || t.textContent || "").trim().replace(/\s+/g, " "), L = label.toLowerCase();
  if (S.app === "fo" && FO_PAGES[L]) { show(FO_PAGES[L]); return; }
  if (S.app !== "fo") {
    if (L === "refresh" || L === "refresh all") { busy(); render(); return; }
    if (L === "save & close") { S.ce.saved = true; S.ce.view = "users"; busy(); render(); return; }
    if (S.app === "ce-admin" && L === "users") { S.ce.view = "users"; render(); return; }
    if (S.app === "ce-svc" && L === "schedule board") { S.ce.area = "Scheduling"; S.ce.sv = "sb"; render(); return; }
  }
  goHome(label || "This button");
}

/* typed lookup values commit on Enter or when the field loses focus */
document.addEventListener("keydown", e => { const lkc = e.target.matches && e.target.matches("input") && e.target.closest("[data-lk]"); if (lkc && e.key === "Enter") { e.preventDefault(); if (!lkCommit(lkc.dataset.lk, e.target.value)) toast(`No match for “${esc(e.target.value)}”.`); } }, true);
document.addEventListener("change", e => { const lkc = e.target.matches && e.target.matches("input") && e.target.closest("[data-lk]"); if (lkc) lkCommit(lkc.dataset.lk, e.target.value); });

/* reset */
let clicks = 0, clickT; $("#brand").onclick = () => { clicks++; clearTimeout(clickT); clickT = setTimeout(() => clicks = 0, 600); if (clicks >= 3) { clicks = 0; resetAll(); } };
$("#proto").ondblclick = () => { if (confirm("Reset the prototype and restart the guide?")) resetAll(); };
function resetAll() { gRun++; clearTimeout(gAdvT); gAdvT = null; gLastStep = -1; gNudge = ""; gLostAt = 0; const hide = !!S.hideFlow; S = fresh(); S.hideFlow = hide; closeNav(); closePops(); AREAM = false; persist(); $("#gd-root").innerHTML = ""; render(); }

/* calendar on the home page */
(function () { const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]; const m = 11, y = 2026, first = new Date(y, m, 1).getDay(), days = 31;
  let h = `<div class="hd"><button class="navb">${ic("chevron_left", "i16")}</button><b>${MONTHS[m]}<span>${y}</span></b><button class="navb">${ic("chevron_right", "i16")}</button></div><table><tr>${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => `<td class="dow">${d}</td>`).join("")}</tr><tr>`;
  let d = 1; for (let k = 0; k < 42 && d <= days; k++) { if (k && k % 7 === 0) h += "</tr><tr>"; if (k < first) { h += "<td></td>"; continue; } h += `<td class="dy ${d === 4 ? "today" : ""}">${d}</td>`; d++; }
  $("#cal").innerHTML = h + "</tr></table>"; })();
document.querySelectorAll("[data-tile]").forEach(t => t.onclick = e => { e.stopPropagation(); if (t.dataset.tile === "Human Resources") show("emps"); else goHome(t.dataset.tile); });

