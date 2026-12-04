/* =====================================================================
   GUIDED FLOWS (DAP balloon style)
   One flow per SOP section. Each step tells a person (or an AI agent)
   exactly what to click or enter, what value to use, and what to verify.
   a: 1  marks a mechanical step (navigation, opening tabs/dialogs, Save)
         that needs no judgement and can be automated. Shown as a bold "A".
   kind: "click"  advances by itself once the click is done
         "input"  value is checked live; Next unlocks when it's valid
         "check"  verification or decision; Next is always available
   ===================================================================== */
const FL = ["Log on to the dealer", "Hire the employee", "Employee default values", "Employee group", "Project resource", "Mechanic: resource role", "Mechanic: workshop calendar", "Resource group", "Work order worker", "Workshop", "User, person and organizations", "CE: user rights", "CE: Schedule Board"];
const CE_FL = new Set([11, 12]);
const EMP = `${R.first} ${R.last}`;
const navAt = (mod, link, view) => () => {
  if (S.app !== "fo") return { g: WAF ? "app-fo" : "tb-waffle-ce" };
  if (!NAVO) return { g: "modbtn" };
  if (!NAVSEC.has("Modules")) return { g: "navsec-Modules" };
  if (FLYM !== mod) return { g: "mod-" + slug(mod) };
  for (const k of flyPath(mod, view)) if (!FLYOPEN.has(k)) return { g: "flyg-" + slug(k) };
  return { g: "lnk-" + view };
};
const lkAt = (key, val, g) => () => LKO === key ? { g: "lk-" + slug(val) } : { g };
const T = g => () => ({ g });
const NAV = (f, mod, path, view, t) => ({ f, a: 1, kind: "click", t, say: `<p>Go to <b>Modules › ${mod} › ${path}</b>.</p>`, at: navAt(mod, path.split(" › ").pop(), view), done: () => S.v === view && S.app === "fo" });
const SAVE = (f, g, done, extra = "") => ({ f, a: 1, kind: "click", t: "<b>Save</b> the record", say: `<p>Click <b>Save</b> in the action pane.${extra}</p>`, at: T(g), done });
const isRole = r => S.ce.dlgRoles && S.ce.dlgRoles.includes(r);
const sysOa = () => S.v === "oa" && S.oa && S.oa.role === "System user";
const NEXT = "<p>Then click <b>Next</b>.</p>";

const STEPS = [
  /* 1 Log on to the dealer */
  { f: 0, a: 1, kind: "click", t: "Open the <b>Company</b> picker", say: "<p>Click the company code <b>2400</b> in the top bar.</p>", at: T("tb-co"), done: () => LKO === "co" || S.co === R.co },
  { f: 0, kind: "click", t: `Log on to dealer <b>${R.co}</b>`, say: `<p>Select <b>${R.co} ${R.coName}</b>, the dealer where the employee is to be placed (from the request).</p><p>Everything in this SOP is created in this company.</p>`,
    at: () => LKO === "co" ? { g: "lk-" + R.co } : { g: "tb-co" }, done: () => S.co === R.co, chk: [["rule", `Correct dealer selected (legal entity ${R.co})`]] },

  /* 2 Hire the employee */
  NAV(1, "Human resources", "Workers › Employees", "emps", "Open <b>Employees</b>"),
  { f: 1, a: 1, kind: "click", t: "Create a new <b>Employee</b>", say: "<p>Click <b>+ New</b> in the action pane to open <b>Hire new worker</b>.</p>", at: T("new-emp"), done: () => !!S.hire || !!S.emp },
  { f: 1, kind: "input", t: "Enter the <b>First name</b>", say: `<p>Type <b>${R.first}</b> in <b>First name</b>.</p>` + NEXT, at: T("hire-first"),
    check: () => S.emp ? { ok: 1 } : S.hire && S.hire.first.trim() ? { ok: 1, m: "First name entered." } : null, fill: () => { S.hire.first = R.first; } },
  { f: 1, kind: "input", t: "Enter the <b>Last name</b>", say: `<p>Type <b>${R.last}</b> in <b>Last name</b>.</p><p>Leave Middle name, Last name prefix and Known as empty.</p>` + NEXT, at: T("hire-last"),
    check: () => S.emp ? { ok: 1 } : S.hire && S.hire.last.trim() ? { ok: 1, m: "Last name entered." } : null, fill: () => { S.hire.last = R.last; } },
  { f: 1, kind: "input", t: "Set the <b>Employment start date</b> in the past", say: `<p>Replace today's date with <b>${R.start}</b>.</p><p>Known bug: the hire fails when the start date is today or later, so always start the employee back in time.</p>` + NEXT, at: T("hire-start"),
    check: () => { if (S.emp) return { ok: 1 }; if (!S.hire) return null; const d = parseD(S.hire.start); if (!d) return { ok: 0, m: "Use the format M/D/YYYY, for example 11/3/2026." }; return d < TODAY ? { ok: 1, m: `${S.hire.start} is in the past.` } : { ok: 0, m: "The start date must be before today (12/4/2026)." }; },
    fill: () => { S.hire.start = R.start; }, chk: [["rule", "Employment start date is in the past"]] },
  { f: 1, a: 1, kind: "click", t: "Click <b>Hire and add details</b>", say: "<p><b>Sales origin</b> is not needed and not mandatory, so leave it empty.</p><p>Click <b>Hire and add details</b> to hire the employee and open the record.</p>", at: T("hire-add"), done: () => !!S.emp },

  /* 3 Employee default values */
  { f: 2, a: 1, kind: "click", t: "Open the <b>General</b> tab", say: "<p>Click <b>General</b> in the action pane.</p>", at: T("tab-general"), done: () => S.ribbon === "general" || S.v === "empdef" },
  { f: 2, a: 1, kind: "click", t: "Open <b>Employee default values</b>", say: "<p>Under <b>Set up</b>, click <b>Employee default values</b>.</p>", at: T("rb-empdef"), done: () => S.v === "empdef" },
  { f: 2, kind: "input", t: "Set the <b>Sales site</b>", say: `<p>Open <b>Sales site</b> and select <b>${R.site}</b>.</p><p>The sales site must match the employee's organization unit on the request (${R.orgUnit}).</p>` + NEXT, at: lkAt("site", R.site, "f-site"),
    check: () => S.def.site ? (S.def.site === R.site ? { ok: 1, m: `Site ${R.site} matches the org unit.` } : { ok: 0, m: `Site ${S.def.site} doesn't match org unit ${R.site}.` }) : null, fill: () => LK.site.set(R.site), chk: [["rule", "Sales site and warehouse match the employee's org unit"]] },
  { f: 2, kind: "input", t: "Set the <b>Warehouse</b>", say: `<p>Open <b>Warehouse</b> and select <b>${R.wh}</b>.</p><p>For a service employee the warehouse must end in <b>PART</b> or <b>PARTS</b>. If the site has no PARTS warehouse, change the sales site.</p>` + NEXT, at: lkAt("wh", R.wh, "f-wh"),
    check: () => !S.def.wh ? null : !/PARTS?$/.test(S.def.wh) ? { ok: 0, m: `${S.def.wh} doesn't end in PART(S). Select the parts warehouse.` } : { ok: 1, m: `${S.def.wh} ends in PART.` }, fill: () => LK.wh.set(R.wh),
    chk: [["rule", "Warehouse ends in PART(S)"], ["decision", "A PARTS warehouse exists for the site, so the sales site stays"]] },
  SAVE(2, "save-def", () => S.def.saved),
  { f: 2, a: 1, kind: "click", t: "Go back to the <b>employee</b>", say: "<p>Click the <b>back arrow</b> in the action pane.</p>", at: T("back"), done: () => S.v === "emp" },

  /* 4 Employee group */
  { f: 3, a: 1, kind: "click", t: "Open <b>Work history</b>", say: "<p>Click the <b>Work history</b> tab on the employee.</p>", at: T("etab-work"), done: () => S.empTab === "work" },
  { f: 3, a: 1, kind: "click", t: "Open <b>Employment details</b>", say: "<p>Click <b>Employment details</b> on the active employment.</p>", at: T("sub-empdet"), done: () => S.empSub === "det" },
  { f: 3, kind: "input", t: `Set <b>Employee group</b> to <b>${R.group}</b>`, say: `<p>Under <b>Administration</b>, open <b>Employee group</b> and select <b>${R.group}</b>.</p><p>Only employees in group Service are sent to CE.</p>` + NEXT, at: lkAt("group", R.group, "f-group"),
    check: () => S.grp.val ? (S.grp.val === R.group ? { ok: 1, m: "The employee will be sent to CE." } : { ok: 0, m: `Group ${S.grp.val} isn't sent to CE. Select Service.` }) : null, fill: () => LK.group.set(R.group), chk: [["rule", "Employee group is Service (required for the CE sync)"]] },
  SAVE(3, "save-emp", () => S.grp.saved),

  /* 5 Project resource */
  NAV(4, "Project management and accounting", "Project resources › Resource list", "reslist", "Open the <b>Resource list</b>"),
  { f: 4, a: 1, kind: "click", t: "Create a <b>New resource</b>", say: "<p>Click <b>+ New resource</b> in the action pane.</p>", at: T("new-res"), done: () => !!S.resNew || !!S.res },
  { f: 4, kind: "input", t: "Find the <b>Worker</b>", say: `<p>Open <b>Worker</b> and select <b>${EMP} (${R.no})</b>.</p><p><b>Resource name</b> fills in automatically.</p>` + NEXT, at: lkAt("resworker", R.no, "f-resworker"),
    check: () => S.res ? { ok: 1 } : S.resNew && S.resNew.worker ? (S.resNew.worker === R.no ? { ok: 1, m: "Worker selected." } : { ok: 0, m: "That worker already has a resource. Select the new employee." }) : null, fill: () => { if (S.resNew) S.resNew.worker = R.no; } },
  { f: 4, a: 1, kind: "click", t: "Click <b>Create</b>", say: "<p>Click <b>Create</b> to create the resource.</p>", at: T("res-create"), done: () => !!S.res },
  { f: 4, kind: "check", t: "Verify the <b>Calendar</b>", say: "<p>Check that <b>Calendar</b> shows <b>Service</b>. All workers get Service as the default calendar.</p><p>If it shows anything else, change it to Service.</p><p>Click <b>Next</b> to continue.</p>", at: T("f-rescal"), chk: [["verify", "Calendar defaulted to Service"]] },
  { f: 4, kind: "check", t: "Is the employee a <b>Mechanic</b>?", say: `<p>The request says <b>Mechanic</b>, so continue with the two mechanic flows (resource role and workshop calendar).</p><p>If not a mechanic, skip to <b>Resource group</b>.</p><p>Click <b>Next</b> to continue.</p>`, at: T("f-resrole"),
    chk: [["decision", "Role is Mechanic, so the mechanic steps apply"]] },

  /* 6 Mechanic: resource role */
  { f: 5, kind: "check", t: "Check the <b>Role ID</b>", say: "<p>If <b>Role ID</b> already has a value, do nothing and skip this flow.</p><p>Here it's empty, so a resource role must be assigned.</p><p>Click <b>Next</b> to continue.</p>", at: T("f-resrole"), chk: [["verify", "Role ID is empty, so a resource role is assigned"]] },
  { f: 5, a: 1, kind: "click", t: "Open <b>Resource role</b>", say: "<p>On the <b>Project resource</b> tab, click <b>Resource role</b>.</p>", at: () => S.ribbon === "projres" ? { g: "rb-role" } : { g: "tab-projres" }, done: () => S.v === "resrole" },
  { f: 5, a: 1, kind: "click", t: "Add a <b>New</b> line", say: "<p>Click <b>+ New</b> to get a new line.</p>", at: T("new-roleline"), done: () => !!(S.roleLines && S.roleLines.length) },
  { f: 5, kind: "input", t: "Choose the mechanic <b>Role ID</b>", say: `<p>Open <b>Role ID</b> and select <b>${R.role}</b> (from the request).</p><p>The role sets the hour price for the mechanic.</p>` + NEXT, at: lkAt("roleid", R.role, "f-roleid"),
    check: () => S.roleSaved ? { ok: 1 } : S.roleLines && S.roleLines[0] && S.roleLines[0].role ? (S.roleLines[0].role === R.role ? { ok: 1, m: `${R.role} selected.` } : { ok: 0, m: `The request says ${R.role}.` }) : null, fill: () => LK.roleid.set(R.role) },
  SAVE(5, "save-role", () => S.roleSaved),

  /* 7 Mechanic: workshop calendar */
  NAV(6, "Organization administration", "Resources › Resources", "orgres", "Open <b>Resources</b>"),
  { f: 6, kind: "click", t: "Select the <b>resource</b>", say: `<p>Select resource <b>${R.no}</b> (${EMP}) in the list.</p>`, at: T("orgres-" + R.no), done: () => S.orgRes.sel === R.no },
  { f: 6, a: 1, kind: "click", t: "Show the <b>current</b> calendars", say: "<p>In <b>Calendars</b>, click <b>View</b> and choose <b>Current</b> to see which calendar has been set up, if any.</p>", at: () => MENU === "calview" ? { g: "m-current" } : { g: "cal-view" }, done: () => S.orgRes.view === "Current", chk: [["verify", "Current calendars checked (View › Current)"]] },
  { f: 6, a: 1, kind: "click", t: "<b>Add</b> a calendar", say: "<p>Only the default <b>Service</b> calendar is current.</p><p>Click <b>+ Add</b> in <b>Calendars</b>.</p>", at: T("cal-add"), done: () => !!S.orgRes.newRow },
  { f: 6, kind: "input", t: "Choose the <b>workshop calendar</b>", say: `<p>Open <b>Calendar</b> and select <b>${R.cal}</b>.</p><p>The expiration date must be in the future. It's set to <b>Never</b>.</p>` + NEXT, at: lkAt("calnew", R.cal, "f-calnew"),
    check: () => S.orgRes.saved ? { ok: 1 } : S.orgRes.newRow && S.orgRes.newRow.cal ? (S.orgRes.newRow.cal === R.cal ? { ok: 1, m: `${R.cal} expires Never.` } : { ok: 0, m: `The request says ${R.cal}.` }) : null, fill: () => LK.calnew.set(R.cal), chk: [["rule", "Calendar expiration is in the future"]] },
  SAVE(6, "save-orgres", () => S.orgRes.saved, " The calendar is synced to CE with the employee."),

  /* 8 Resource group */
  NAV(7, "Organization administration", "Resources › Resource groups", "rg", "Open <b>Resource groups</b>"),
  { f: 7, kind: "click", t: "Choose the <b>workshop</b>", say: `<p>Select resource group <b>${R.rg}</b> (from the request).</p>`, at: T("rg-" + R.rg), done: () => S.rg.sel === R.rg },
  { f: 7, a: 1, kind: "click", t: "<b>Add</b> a resource", say: "<p>In <b>Resources</b>, click <b>+ Add</b>.</p>", at: T("rg-add"), done: () => !!S.rg.newRow || S.rg.added },
  { f: 7, kind: "input", t: "Choose the <b>Resource</b>", say: `<p>Open <b>Resource</b> and select <b>${R.no}</b> (${EMP}).</p>` + NEXT, at: lkAt("rgres", R.no, "f-rgres"),
    check: () => S.rg.added ? { ok: 1 } : S.rg.newRow && S.rg.newRow.res ? (S.rg.newRow.res === R.no ? { ok: 1, m: `${R.no} selected.` } : { ok: 0, m: `Select ${R.no}.` }) : null, fill: () => { if (S.rg.newRow) S.rg.newRow.res = R.no; } },
  SAVE(7, "save-rg", () => S.rg.saved),

  /* 9 Work order worker */
  NAV(8, "Work order management", "Setup › Work orders › Workers", "wow", "Open <b>Work order workers</b>"),
  { f: 8, a: 1, kind: "click", t: "Add a <b>New</b> worker", say: "<p>Click <b>+ New</b> in the action pane.</p>", at: T("new-wow"), done: () => !!S.wow.form },
  { f: 8, kind: "input", t: "Choose the <b>Worker</b>", say: `<p>Open <b>Worker</b> and select <b>${EMP}</b>.</p>` + NEXT, at: lkAt("wowworker", R.no, "f-wowworker"),
    check: () => S.wow.form && S.wow.form.worker ? (S.wow.form.worker === R.no ? { ok: 1, m: "Worker selected." } : { ok: 0, m: "Select the new employee." }) : null, fill: () => LK.wowworker.set(R.no) },
  { f: 8, kind: "input", t: "Set the <b>Workshop</b>", say: `<p>Under <b>Administration</b>, open <b>Workshop</b> and select <b>${R.ws}</b>.</p>` + NEXT, at: lkAt("wowws", R.ws, "f-wowws"),
    check: () => S.wow.form && S.wow.form.ws ? (S.wow.form.ws === R.ws ? { ok: 1, m: "Workshop set." } : { ok: 0, m: `The request says ${R.ws}.` }) : null, fill: () => LK.wowws.set(R.ws) },
  { f: 8, kind: "input", t: "Set the <b>Default work order centre</b>", say: `<p>Under <b>Default work centre values</b>, open <b>Resource group</b> and select <b>${R.rg}</b>.</p>` + NEXT, at: lkAt("wowrg", R.rg, "f-wowrg"),
    check: () => S.wow.form && S.wow.form.rg ? (S.wow.form.rg === R.rg ? { ok: 1, m: "Resource group set." } : { ok: 0, m: `The request says ${R.rg}.` }) : null, fill: () => LK.wowrg.set(R.rg) },
  { f: 8, kind: "input", t: "Set the <b>Resource</b>", say: `<p>Open <b>Resource</b> and select <b>${R.rg}</b>, the same value as the default work order centre.</p>` + NEXT, at: lkAt("wowres", R.rg, "f-wowres"),
    check: () => S.wow.form && S.wow.form.res ? (S.wow.form.res === S.wow.form.rg ? { ok: 1, m: "Resource matches the resource group." } : { ok: 0, m: `Resource must equal the resource group (${S.wow.form.rg || R.rg}).` }) : null, fill: () => LK.wowres.set(R.rg), chk: [["rule", "Resource equals the default work order centre value"]] },
  SAVE(8, "save-wow", () => S.wow.saved),

  /* 10 Workshop */
  NAV(9, "Work order management", "Setup › Work orders › Workshop", "ws", "Open <b>Workshop</b>"),
  { f: 9, kind: "click", t: "Choose the <b>workshop</b>", say: `<p>Select workshop <b>${R.ws}</b> (from the request).</p>`, at: T("ws-" + R.ws), done: () => S.ws.sel === R.ws },
  { f: 9, kind: "click", t: "<b>Add</b> the worker", say: `<p>In <b>Resources</b>, click <b>+ Add</b> and select <b>${R.no}</b> (${EMP}).</p>`, at: () => LKO === "wsadd" ? { g: "lk-" + R.no } : { g: "ws-add" }, done: () => S.ws.added },
  SAVE(9, "save-ws", () => S.ws.saved),

  /* 11 User, person and organizations */
  NAV(10, "System administration", "Users › Users", "users", "Open <b>Users</b>"),
  { f: 10, kind: "click", t: `Find user <b>${R.user}</b>`, say: `<p>Find <b>${R.user}</b> and check the <b>Person</b> column.</p><p>The user exists (SOP precondition), but <b>Person</b> is empty, so it must be linked.</p><p>Click <b>${R.user}</b> to open the user.</p>`, at: T("usr-" + R.user), done: () => S.v === "user" || S.v === "oa",
    chk: [["verify", "Precondition: the user exists in the dealer"], ["verify", "Person column checked: empty, so it gets linked"]] },
  { f: 10, kind: "input", t: "Link the <b>Person</b>", say: `<p>Open <b>Person</b> and select <b>${EMP}</b>.</p>` + NEXT, at: lkAt("person", R.no, "f-person"),
    check: () => S.usr.person ? (S.usr.person === R.no ? { ok: 1, m: "User linked to the employee." } : { ok: 0, m: "Select the new employee." }) : null, fill: () => LK.person.set(R.no) },
  { f: 10, kind: "check", t: "Verify the <b>roles</b>", say: `<p>Check that <b>User's roles</b> contains <b>${R.foRole}</b> and <b>System user</b>.</p><p>If a role is wrong or missing, have it corrected before you continue.</p><p>Click <b>Next</b> to continue.</p>`, at: T("roles-tree"), chk: [["verify", "The user has the correct role"]] },
  { f: 10, a: 1, kind: "click", t: `Select <b>${R.foRole}</b>`, say: `<p>Click <b>${R.foRole}</b> in the roles list.</p>`, at: T("role-mech"), done: () => S.usr.roleSel === R.foRole || S.v === "oa" },
  { f: 10, a: 1, kind: "click", t: "Click <b>Assign organizations</b>", say: "<p>Click <b>Assign organizations</b> above the roles list.</p>", at: T("usr-assignorg"), done: () => S.v === "oa" },
  { f: 10, a: 1, kind: "click", t: "Grant <b>specific organizations</b>", say: "<p>Choose <b>Grant access to specific organizations</b>.</p>", at: T("oa-specific"), done: () => S.oa && S.oa.mode === "specific" },
  { f: 10, kind: "click", t: `Select legal entity <b>${R.co}</b>`, say: `<p>Select the row <b>${R.coName}</b> (${R.co}).</p>`, at: T("oa-" + R.co), done: () => S.oa && S.oa.sel === R.co },
  { f: 10, kind: "click", t: "Click <b>Grant</b>", say: "<p>Click <b>Grant</b>, not Grant with children. The user gets access to each organization individually.</p>", at: T("oa-grant"), done: () => S.grants[R.foRole] === R.co, chk: [["rule", `Organization assignment: Grant for ${R.co}, not with children`]] },
  { f: 10, a: 1, kind: "click", t: "<b>Close</b> the page", say: "<p>Click <b>Close</b> to return to the user.</p>", at: T("oa-close"), done: () => S.v === "user" },
  { f: 10, a: 1, kind: "click", t: "Select <b>System user</b>", say: "<p>Settings must be identical for <b>System user</b>.</p><p>Click <b>System user</b> in the roles list.</p>", at: T("role-sys"), done: () => S.usr.roleSel === "System user" || sysOa() },
  { f: 10, a: 1, kind: "click", t: "Click <b>Assign organizations</b>", say: "<p>Click <b>Assign organizations</b> above the roles list.</p>", at: T("usr-assignorg"), done: () => sysOa() },
  { f: 10, a: 1, kind: "click", t: "Grant <b>specific organizations</b>", say: "<p>Choose <b>Grant access to specific organizations</b>.</p>", at: T("oa-specific"), done: () => sysOa() && S.oa.mode === "specific" },
  { f: 10, kind: "click", t: `Select legal entity <b>${R.co}</b>`, say: `<p>Select the row <b>${R.coName}</b> (${R.co}).</p>`, at: T("oa-" + R.co), done: () => sysOa() && S.oa.sel === R.co },
  { f: 10, kind: "click", t: "Click <b>Grant</b>", say: "<p>Click <b>Grant</b>, not Grant with children.</p>", at: T("oa-grant"), done: () => S.grants["System user"] === R.co, chk: [["rule", "System user has identical organization settings"]] },
  { f: 10, a: 1, kind: "click", t: "<b>Close</b> the page", say: "<p>Click <b>Close</b> to return to the user.</p>", at: T("oa-close"), done: () => S.v === "user" },
  SAVE(10, "save-user", () => S.usr.saved),

  /* 12 CE: user rights */
  { f: 11, a: 1, kind: "click", t: "Moving to <b>CE</b>", say: "<p>F&amp;O sends the employee to CE because the employee group is Service.</p><p>As system administrator, open the <b>app launcher</b> and choose <b>Admin Management</b>.</p>", at: () => S.app === "ce-admin" ? {} : WAF ? { g: "app-admin" } : { g: S.app === "fo" ? "tb-waffle" : "tb-waffle-ce" }, done: () => S.app === "ce-admin" },
  { f: 11, kind: "click", t: "Open the <b>user</b>", say: `<p>In <b>Enabled Users</b>, click <b>${EMP}</b>.</p>`, at: T("ceu-" + R.user), done: () => S.ce.view === "user" },
  { f: 11, a: 1, kind: "click", t: "Open <b>Manage Roles</b>", say: "<p>Click <b>Manage Roles</b> in the command bar.</p>", at: T("ce-roles"), done: () => S.ce.dlg === "roles" || R.ceRoles.every(r => S.ce.roles.includes(r)) },
  { f: 11, kind: "input", t: "Assign the <b>Service Advisor</b> rights", say: "<p>Tick <b>700 DocumentsCorePack</b>, <b>600 GlobalServiceContract</b> and <b>Contoso Service Advisor</b>.</p><p>Tick <b>601 AbsenceApprover</b> only if the user approves absence. The request says no.</p><p>Workshop manager: also Service Advisor. Service manager: also Service Advisor and Workshop Manager.</p>" + NEXT,
    at: () => { if (S.ce.dlg !== "roles") return {}; const miss = R.ceRoles.find(r => !isRole(r)); return miss ? { g: "ce-role-" + slug(miss) } : { g: "ce-roles-save" }; },
    check: () => { if (R.ceRoles.every(r => S.ce.roles.includes(r))) return { ok: 1 }; if (S.ce.dlg !== "roles") return null; const n = R.ceRoles.filter(isRole).length; return n === 3 ? { ok: 1, m: "All three roles are ticked." } : n ? { ok: 0, m: `${n} of 3 roles ticked.` } : null; },
    fill: () => { if (S.ce.dlg === "roles") R.ceRoles.forEach(r => { if (!isRole(r)) S.ce.dlgRoles.push(r); }); },
    chk: [["decision", "Persona is Service Advisor: 700, 600 and Contoso Service Advisor"], ["decision", "Doesn't approve absence, so 601 is left out"]] },
  { f: 11, a: 1, kind: "click", t: "<b>Save</b> the roles", say: "<p>Click <b>Save</b> in the dialog.</p>", at: T("ce-roles-save"), done: () => S.ce.dlg !== "roles" && R.ceRoles.every(r => S.ce.roles.includes(r)) },
  { f: 11, a: 1, kind: "click", t: "Open <b>Join Teams</b>", say: "<p>Click <b>Join Teams</b> in the command bar.</p>", at: T("ce-jointeams"), done: () => S.ce.dlg === "teams" || S.ce.teams.includes(R.team) },
  { f: 11, kind: "click", t: "Choose the <b>facility team</b>", say: `<p>Tick <b>${R.team}</b>, the facility used on the schedule board.</p><p>Service advisors and managers always get the facility team.</p>`, at: T("ce-team-" + R.team), done: () => S.ce.teamPick === R.team || S.ce.teams.includes(R.team), chk: [["decision", "Service advisor, so the facility team is added for the Schedule Board"]] },
  { f: 11, a: 1, kind: "click", t: "Click <b>Join</b>", say: "<p>Click <b>Join</b>.</p>", at: T("ce-join"), done: () => S.ce.teams.includes(R.team) },
  { f: 11, a: 1, kind: "click", t: "Add a <b>Business Entitlement</b>", say: "<p>The user must have a default Business Entitlement.</p><p>Click <b>+ New Business Entitlement</b>.</p>", at: T("ce-newent"), done: () => !!S.ce.qc || S.ce.ents.length > 0 },
  { f: 11, kind: "input", t: "Choose the <b>Business Operation</b>", say: `<p>Open <b>Business Operation</b> and select <b>${R.bo}</b>, the employee's workshop.</p>` + NEXT, at: lkAt("bo", R.bo, "f-bo"),
    check: () => S.ce.ents.length ? { ok: 1 } : S.ce.qc && S.ce.qc.bo ? (S.ce.qc.bo === R.bo ? { ok: 1, m: "Business operation set." } : { ok: 0, m: `The request says ${R.bo}.` }) : null, fill: () => { if (S.ce.qc) S.ce.qc.bo = R.bo; } },
  { f: 11, kind: "click", t: "Set <b>Default</b> to <b>Yes</b>", say: "<p>Switch <b>Default</b> to <b>Yes</b>.</p>", at: T("ce-ent-default"), done: () => (S.ce.qc && S.ce.qc.def) || S.ce.ents.some(e => e.def) },
  { f: 11, a: 1, kind: "click", t: "Click <b>Save and Close</b>", say: "<p>Click <b>Save and Close</b>.</p>", at: T("ce-ent-save"), done: () => S.ce.ents.some(e => e.def), chk: [["verify", "The user has a default Business Entitlement"]] },
  { f: 11, a: 1, kind: "click", t: "<b>Save</b> the user", say: "<p>Click <b>Save</b> in the command bar.</p>", at: T("ce-save"), done: () => S.ce.saved },

  /* 13 CE: Schedule Board */
  { f: 12, a: 1, kind: "click", t: "Open <b>Service Center</b>", say: "<p>As Service Manager, open the <b>app launcher</b> and choose <b>Service Center</b>.</p>", at: () => S.app === "ce-svc" ? {} : WAF ? { g: "app-svc" } : { g: S.app === "fo" ? "tb-waffle" : "tb-waffle-ce" }, done: () => S.app === "ce-svc" },
  { f: 12, a: 1, kind: "click", t: "Change area to <b>Scheduling</b>", say: "<p>Click the area switcher at the bottom left and choose <b>Scheduling</b>.</p>", at: () => AREAM ? { g: "ce-area-Scheduling" } : { g: "ce-areaswitch" }, done: () => S.ce.area === "Scheduling" },
  { f: 12, a: 1, kind: "click", t: "Open the <b>Schedule Board</b>", say: "<p>Under <b>Planning</b>, click <b>Schedule Board</b>.</p>", at: T("ce-sb"), done: () => S.ce.sv === "sb" },
  { f: 12, a: 1, kind: "click", t: "Open <b>Filters</b>", say: "<p>Click <b>Filters</b> in the board toolbar.</p>", at: T("sb-filters"), done: () => S.ce.sbFilt },
  { f: 12, a: 1, kind: "click", t: "Click <b>Select Resources</b>", say: "<p>Click <b>Select Resources</b> above the resource list.</p>", at: T("sb-selres"), done: () => !!S.ce.sbDlg || S.ce.sbRes.includes(R.user) },
  { f: 12, kind: "click", t: "Find the <b>bookable resource</b>", say: `<p>In <b>All Resources</b>, find <b>${EMP}</b> and mark the row.</p><p>Use <b>Search</b> if the list is long.</p>`, at: T("rs-all-" + R.user), done: () => S.ce.sbDlg && (S.ce.sbDlg.mark === R.user || S.ce.sbDlg.sel.includes(R.user)) || S.ce.sbRes.includes(R.user) },
  { f: 12, a: 1, kind: "click", t: "Move to <b>Selected Resources</b>", say: "<p>Click the <b>›</b> arrow to move the resource to <b>Selected Resources</b>.</p>", at: T("rs-add"), done: () => S.ce.sbDlg && S.ce.sbDlg.sel.includes(R.user) || S.ce.sbRes.includes(R.user) },
  { f: 12, a: 1, kind: "click", t: "Click <b>Apply</b>", say: "<p>Click <b>Apply</b>.</p>", at: T("rs-apply"), done: () => S.ce.sbRes.includes(R.user) && !S.ce.sbDlg },
  { f: 12, kind: "check", t: "Verify the <b>Schedule Board</b>", say: `<p>Check that <b>${EMP}</b> now appears on the schedule board.</p><p>Click <b>Next</b> to continue.</p>`, at: T("sbrow-" + R.user), chk: [["verify", "The resource is on the Schedule Board"]] },
  { f: 12, a: 1, kind: "click", t: "<b>Save as default</b>", say: "<p>Click <b>Save as default</b> so the board opens with this view next time.</p>", at: T("sb-savedef"), done: () => S.ce.sbSaved, chk: [["decision", "View saved as default for next time"]] }
];
const ALLCHK = STEPS.flatMap(s => s.chk || []);
const FLOWPOS = STEPS.map((s, k) => ({ n: STEPS.slice(0, k + 1).filter(x => x.f === s.f).length, of: STEPS.filter(x => x.f === s.f).length }));

/* ---------- engine ---------- */
let gRun = 0, gLostAt = 0, gNudge = "", gBackNav = false, gSig = "", gEnteredDone = false, gAdvT = null, gLastStep = -1, gScrolledFor = "";
const ring = document.createElement("div"); ring.className = "wb-ring"; ring.hidden = true; document.body.appendChild(ring);
const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
const findG = g => { if (!g) return null; return [...document.querySelectorAll(`[data-g="${g}"]`)].find(e => e.getBoundingClientRect().width > 0) || null; };
function stepState(s) {
  if (s.kind === "check") return { ok: 1 };
  if (s.kind === "input") { const c = s.check(); return c ? { ok: !!c.ok, m: c.m, bad: !c.ok } : { ok: 0 }; }
  return { ok: !!s.done() };
}
function gTick(force) {
  const root = $("#gd-root");
  updateLauncher();
  if (S.hideFlow) { ring.hidden = true; clearTimeout(gAdvT); gAdvT = null; if (root.innerHTML) root.innerHTML = ""; return; }
  if (!S.started) { ring.hidden = true; if (S.req) { if (!root.querySelector(".wb-req")) { root.innerHTML = reqHtml(); wire(); } } else if (root.innerHTML) root.innerHTML = ""; return; }
  if (S.step >= STEPS.length) { ring.hidden = true;
    if (S.explore) { if (!root.querySelector(".wb-resume")) { root.innerHTML = `<button class="wb-resume" data-gd="reopen">Walkthrough complete <span>Show summary</span></button>`; wire(); } }
    else if (!root.querySelector(".wb-sum")) { root.innerHTML = summaryHtml(); wire(); }
    return; }
  if (S.paused) { ring.hidden = true; if (!root.querySelector(".wb-resume")) { const s = STEPS[S.step], p = FLOWPOS[S.step]; root.innerHTML = `<button class="wb-resume" data-gd="resume">Resume flow <span>${esc(FL[s.f])} · ${S.step + 1}/${STEPS.length}</span></button>`; wire(); } return; }
  const s = STEPS[S.step];
  if (gLastStep !== S.step) { gLastStep = S.step; gEnteredDone = gBackNav && s.kind === "click" && !!s.done(); gBackNav = false; gNudge = ""; clearTimeout(gAdvT); gAdvT = null; gScrolledFor = ""; }
  const st = stepState(s);
  if (s.kind === "click" && st.ok && !gEnteredDone && !gAdvT) gAdvT = setTimeout(() => { gAdvT = null; if (STEPS[S.step] === s && s.done()) next(); }, 550);
  const at = s.at ? s.at() : {}, el = findG(at.g), lost = !!(s.at && at.g && !el);
  /* if a click discarded what this step needs (e.g. Cancel on a dialog), step back to the first unfinished step of this flow */
  if (lost && !st.ok) { if (!gLostAt) gLostAt = Date.now(); else if (Date.now() - gLostAt > 700) { gLostAt = 0; const k = recoverStep(); if (k !== null) { S.step = k; gLastStep = -1; persist(); gTick(true); return; } } } else gLostAt = 0;
  if (st.ok || st.bad) gNudge = "";
  const sig = [S.step, st.ok, st.m, lost, S.req, gNudge].join("|");
  if (force || sig !== gSig || !root.querySelector(".wb:not(.big)")) { gSig = sig; root.innerHTML = balloonHtml(s, st, lost) + (S.req ? reqHtml() : ""); wire(); stampIds(); }
  if (el && !visible(el) && gScrolledFor !== at.g) { gScrolledFor = at.g; el.scrollIntoView({ block: "center", inline: "nearest" }); }
  placeBalloon(el && visible(el) ? el.getBoundingClientRect() : null);
}
function placeBalloon(r) {
  const b = $("#gd-root .wb:not(.big)"); if (!b) return;
  if (!r) { ring.hidden = true; b.className = "wb pc"; b.style.left = Math.round((innerWidth - b.offsetWidth) / 2) + "px"; b.style.top = "72px"; return; }
  const pad = 4; Object.assign(ring.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" }); ring.hidden = false;
  const w = b.offsetWidth, h = b.offsetHeight, gap = 14, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let pos, x, y;
  if (r.bottom + gap + h < innerHeight - 8) { pos = "pb"; y = r.bottom + gap; x = cx - 34; }
  else if (r.top - gap - h > 8) { pos = "pt"; y = r.top - gap - h; x = cx - 34; }
  else if (r.right + gap + w < innerWidth - 8) { pos = "pr"; x = r.right + gap; y = cy - 30; }
  else { pos = "pl"; x = r.left - gap - w; y = cy - 30; }
  x = Math.max(8, Math.min(x, innerWidth - w - 8)); y = Math.max(8, Math.min(y, innerHeight - h - 8));
  b.className = "wb " + pos; b.style.left = x + "px"; b.style.top = y + "px";
  const car = b.querySelector(".wb-car");
  if (pos === "pb" || pos === "pt") car.style.left = Math.max(12, Math.min(w - 28, cx - x - 8)) + "px"; else car.style.left = "";
  if (pos === "pr" || pos === "pl") car.style.top = Math.max(12, Math.min(h - 28, cy - y - 8)) + "px"; else car.style.top = "";
}
function balloonHtml(s, st, lost) {
  const p = FLOWPOS[S.step];
  const status = st.bad ? `<div class="wb-st err">⚠ <span>${esc(st.m)}</span></div>`
    : gNudge ? `<div class="wb-st err">⚠ <span>${esc(gNudge)}</span></div>`
    : s.kind === "input" && st.ok && st.m ? `<div class="wb-st ok">✓ <span>${esc(st.m)}</span></div>`
    : lost ? `<div class="wb-st lost">This element isn't on the current screen.</div>` : "";
  const chk = s.chk ? `<div class="wb-chk">${s.chk.map(([t, l]) => `<div><em>${t === "rule" ? "Rule" : t === "verify" ? "Check" : "Decision"}</em>${esc(l)}</div>`).join("")}</div>` : "";
  const showNext = s.kind !== "click" || gEnteredDone;
  return `<div class="wb pc" role="dialog" aria-label="Guided flow step"><i class="wb-car"></i>
  <div class="wb-h"><span>${S.step + 1}/${STEPS.length}</span>${s.a ? `<span class="wb-a" title="Mechanical step: can be automated">A</span>` : ""}<span class="fl">${esc(FL[s.f])}</span><span class="sp"></span><button class="wb-x" data-gd="pause" aria-label="Pause the flow">×</button></div>
  <div class="wb-b"><div class="wb-t">${s.t}</div><div class="wb-s">${s.say}</div>${status}${chk}</div>
  ${showNext ? `<div class="wb-f"><button class="wb-next ${st.ok ? "" : "dim"}" data-gd="next">${S.step === STEPS.length - 1 ? "Done" : "Next"}</button></div>` : `<div class="wb-pad"></div>`}</div>`;
}
function reqHtml() {
  const row = (k, v) => `<span>${k}</span><span>${esc(v)}</span>`;
  return `<div class="wb wb-req big" role="dialog" aria-label="Employee request"><div class="wb-h"><span>Employee request ${R.id}</span><span class="sp"></span><button class="wb-x" data-gd="req" aria-label="Close">×</button></div><div class="kv">
  <span class="sh">Employee</span>${row("Name", EMP)}${row("Job", R.job)}${row("Start date", R.start)}${row("Dealer", `${R.co} ${R.coName}`)}${row("Org unit", R.orgUnit)}
  <span class="sh">Finance and Operations</span>${row("Sales site / warehouse", `${R.site} / ${R.wh}`)}${row("Employee group", R.group)}${row("Resource role", R.role)}${row("Workshop calendar", R.cal)}${row("Resource group / workshop", R.rg)}${row("User / role", `${R.user} / ${R.foRole}`)}
  <span class="sh">CE</span>${row("Persona", "Service Advisor (700, 600, Contoso Service Advisor)")}${row("Approves absence", "No")}${row("Facility team", R.team)}${row("Business entitlement", `${R.bo} (default)`)}</div></div>`;
}
function introHtml() {
  const n = t => ALLCHK.filter(c => c[0] === t).length, autos = STEPS.filter(s => s.a).length;
  return `<div class="wb-modal"><div class="wb big pc" role="dialog" aria-label="Start"><div class="wb-h"><span>Service resource setup</span><span class="sp"></span></div>
  <div class="wb-b"><div class="wb-t">Set up a service resource in <b>F&amp;O</b> and <b>CE</b></div>
  <div class="wb-s"><p>Set up <b>${EMP}</b>, a new workshop mechanic at <b>${R.coName}</b>, from hire to the schedule board. Each flow follows one section of the SOP.</p></div>
  <div class="wb-stats"><div><b>${FL.length}</b><small>flows</small></div><div><b>${STEPS.length}</b><small>steps</small></div><div><b>${autos}</b><small>automatable</small></div><div><b>${ALLCHK.length}</b><small>rules, checks, decisions</small></div></div>
  <div class="wb-leg"><span class="wb-a">A</span> marks a mechanical step (menus, tabs, Save) that can be automated.</div>
  <div class="wb-flows">${FL.map((f, k) => `<div>${esc(f)}<small>${STEPS.filter(s => s.f === k).length} steps${CE_FL.has(k) ? " · CE" : ""}</small></div>`).join("")}</div></div>
  <div class="wb-btns"><button class="wb-link" data-gd="req">View the request</button><button class="wb-next" data-gd="start">Start</button></div></div></div>` + (S.req ? reqHtml() : "");
}
function summaryHtml() {
  return `<div class="wb-modal"><div class="wb big pc" role="dialog" aria-label="Done"><div class="wb-h"><span>${STEPS.length}/${STEPS.length}</span><span class="sp"></span></div>
  <div class="wb-b"><div class="wb-t"><b>${EMP}</b> is ready to be booked</div>
  <div class="wb-s"><p>All ${FL.length} flows are complete. Every rule, check and decision in the SOP was passed:</p></div>
  <div class="wb-sum">${ALLCHK.map(([t, l]) => `<div>${esc(l)}</div>`).join("")}</div></div>
  <div class="wb-btns"><button class="wb-link" data-gd="explore">Explore the screens</button><button class="wb-next" data-gd="restart">Restart</button></div></div></div>`;
}
function next() { const s = STEPS[S.step]; if (!s) return; (s.chk || []).forEach(c => { if (!S.passed.includes(c[1])) S.passed.push(c[1]); }); S.step++; persist(); gTick(true); }
function recoverStep() {
  const f = STEPS[S.step].f;
  for (let k = 0; k < S.step; k++) { const s = STEPS[k]; if (s.f !== f) continue;
    if (s.kind === "click" && !s.done()) return k;
    if (s.kind === "input" && !(s.check() || {}).ok) return k; }
  return null;
}
function nudge(m) {
  const s = STEPS[S.step]; gNudge = m || (s.kind === "input" ? "Enter the value shown above first, then click Next." : "Do the action shown above first.");
  gTick(true); const b = $("#gd-root .wb:not(.big)"); if (b) { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
}
function back() { S.step = Math.max(0, S.step - 1); gLastStep = -1; gBackNav = true; persist(); gTick(true); }
async function doIt() {
  const s = STEPS[S.step]; if (!s) return;
  if (stepState(s).ok) { next(); return; }
  if (s.fill) { s.fill(); closePops(); render(); return; }
  const run = gRun;
  for (let k = 0; k < 8 && gRun === run && STEPS[S.step] === s && !s.done(); k++) {
    const el = findG((s.at ? s.at() : {}).g); if (!el) break;
    el.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 260)); if (gRun !== run) return; el.click(); await new Promise(r => setTimeout(r, 380));
  }
}
function wire() {
  const root = $("#gd-root");
  root.querySelectorAll("[data-gd]").forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.gd;
    if (k === "start") { S.started = true; S.req = false; persist(); root.innerHTML = ""; gTick(true); }
    else if (k === "req") { S.req = !S.req; persist(); root.innerHTML = ""; gTick(true); }
    else if (k === "next") { const s = STEPS[S.step], st = s && stepState(s); if (!s || st.ok) next(); else nudge(st.m); }
    else if (k === "pause") { S.paused = true; persist(); root.innerHTML = ""; gTick(true); }
    else if (k === "resume") { S.paused = false; persist(); root.innerHTML = ""; gTick(true); }
    else if (k === "restart") { resetAll(); root.innerHTML = ""; gTick(true); }
    else if (k === "explore") { S.explore = true; persist(); root.innerHTML = ""; gTick(true); }
    else if (k === "reopen") { S.explore = false; persist(); root.innerHTML = ""; gTick(true); }
  });
}
/* launcher button in the F&O top bar: starts, resumes or restarts the flow */
function updateLauncher() {
  const b = $("#gl-start"), l = $("#gl-label"); if (!b) return;
  const running = S.started && !S.paused && S.step < STEPS.length;
  b.hidden = running || !!S.hideFlow;
  const tg = $("#gl-flow-toggle"); if (tg) { tg.setAttribute("aria-pressed", S.hideFlow ? "true" : "false"); $("#gl-tog-label").textContent = S.hideFlow ? "Show flow" : "Hide flow"; }
  l.textContent = !S.started ? "Start guided flow" : S.step >= STEPS.length ? "Restart guided flow" : "Resume guided flow";
}
$("#gl-start").onclick = e => {
  e.stopPropagation(); closePops(); closeNav();
  if (S.started && S.step >= STEPS.length) resetAll();
  S.started = true; S.paused = false; S.req = false; S.explore = false; persist();
  $("#gd-root").innerHTML = ""; gTick(true);
};

/* Hide flow / Show flow: while hidden, nothing from the guide shows or plays.
   The app works on its own, like the first (invoice) prototype. */
$("#gl-flow-toggle").onclick = e => {
  e.stopPropagation(); gRun++; clearTimeout(gAdvT); gAdvT = null; gLastStep = -1;
  S.hideFlow = !S.hideFlow; persist(); $("#gd-root").innerHTML = ""; gTick(true);
};

/* keyboard: Enter in a field = Next; Alt+→ = do this step (presenter); Alt+← = previous step */
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closePops(); gTick(); }
  if (S.hideFlow || !S.started || S.paused || S.step >= STEPS.length) return;
  const s = STEPS[S.step];
  if (e.key === "Enter" && e.target.matches("[data-f]") && s.kind === "input" && stepState(s).ok) next();
  if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); doIt(); }
  if (e.altKey && e.key === "ArrowLeft") { e.preventDefault(); back(); }
});
setInterval(() => { if (!S.hideFlow && S.started && S.step < STEPS.length && !S.explore && !S.paused) gTick(); }, 250);
addEventListener("resize", () => gTick());
document.addEventListener("scroll", () => gTick(), true);

/* boot */
const sp = $("#splash"); setTimeout(() => { sp.classList.add("gone"); setTimeout(() => sp.remove(), 300); }, 700);
render();
