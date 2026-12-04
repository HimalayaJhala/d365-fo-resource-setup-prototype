#!/usr/bin/env python3
"""Export the happy-path data to happy-path-data.xlsx and happy-path-data.csv.

Reads the request object R straight from src/app.js, so the sheet always matches
the prototype. Run: python3 export_happy_path.py
"""
import csv, json, re, subprocess
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent
src = (ROOT / "src" / "app.js").read_text(encoding="utf-8")
m = re.search(r"const R = (\{.*?\n\});", src, re.S)
R = json.loads(subprocess.check_output(["node", "-e", f"process.stdout.write(JSON.stringify({m.group(1)}))"]))

name = f"{R['first']} {R['last']}"
email = R["user"].lower() + "@contoso.dk"
grant = f"Grant {R['co']} (specific organization, not with children)"

# attribute, value, system, screen, field, flow steps, source
ROWS = [
    ("Request ID", R["id"], "Request", "Employee request", "-", "-", "Request"),
    ("First name", R["first"], "F&O", "Hire new worker", "First name", "5", "Request"),
    ("Last name", R["last"], "F&O", "Hire new worker", "Last name", "6", "Request"),
    ("Job", R["job"], "Request", "Employee request", "-", "24", "Request"),
    ("Starting company", "2400", "F&O", "Top bar", "Company", "1", "App default"),
    ("Dealer legal entity", R["co"], "F&O", "Company picker", "Company", "2", "Request"),
    ("Dealer name", R["coName"], "F&O", "Company picker", "Name", "2", "Request"),
    ("Organization unit", R["orgUnit"], "Request", "Employee request", "Matched by Sales site", "11", "Request"),
    ("Employment start date", R["start"], "F&O", "Hire new worker", "Employment start date", "7", "Request"),
    ("Personnel number", R["no"], "F&O", "Hire new worker", "Personnel number (automatic)", "8", "App default"),
    ("Sales origin", "(empty: not mandatory)", "F&O", "Hire new worker", "Sales origin", "8", "SOP"),
    ("Sales site", R["site"], "F&O", "Employee default values", "Sales site", "11", "Request"),
    ("Warehouse", R["wh"], "F&O", "Employee default values", "Warehouse", "12", "Request"),
    ("Employee group", R["group"], "F&O", "Employment details", "Employee group", "17", "SOP"),
    ("Resource ID", R["no"], "F&O", "Resource list", "Resource ID", "21-22", "Derived"),
    ("Resource name", name, "F&O", "New resource", "Resource name", "21", "Derived"),
    ("Default calendar", "Service", "F&O", "Resource list", "Calendar", "23", "App default"),
    ("Mechanic", "Yes", "Request", "Employee request", "-", "24", "Request"),
    ("Resource role (Role ID)", R["role"], "F&O", "Resource default role", "Role ID", "28", "Request"),
    ("Workshop calendar", R["cal"], "F&O", "Resources", "Calendar", "34", "Request"),
    ("Calendar expiration", "Never", "F&O", "Resources", "Expiration", "34", "App default"),
    ("Resource group", R["rg"], "F&O", "Resource groups", "Resource group", "37", "Request"),
    ("Resource group input warehouse", R["wh"], "F&O", "Resource groups", "Input warehouse", "39", "Derived"),
    ("Work order worker", name, "F&O", "Work order workers", "Worker", "43", "Derived"),
    ("Work order workshop", R["ws"], "F&O", "Work order workers", "Workshop", "44", "Request"),
    ("Default work centre resource group", R["rg"], "F&O", "Work order workers", "Resource group", "45", "Request"),
    ("Default work centre resource", R["rg"], "F&O", "Work order workers", "Resource (same as resource group)", "46", "SOP"),
    ("Workshop", R["ws"], "F&O", "Workshop", "Workshop", "49", "Request"),
    ("Workshop resource added", R["no"], "F&O", "Workshop", "Resources", "50", "Derived"),
    ("User ID", R["user"], "F&O", "Users", "User ID", "53", "Request"),
    ("Email", email, "F&O and CE", "Users / CE user", "Email", "53", "Derived"),
    ("Person", f"{name} ({R['no']})", "F&O", "Users", "Person", "54", "Derived"),
    ("F&O role", R["foRole"], "F&O", "Users", "User's roles", "55", "Request"),
    ("F&O system role", "System user", "F&O", "Users", "User's roles", "55", "SOP"),
    ("Organization assignment: F&O role", grant, "F&O", "Assign organizations", "Grant", "58-60", "SOP"),
    ("Organization assignment: System user", grant, "F&O", "Assign organizations", "Grant", "64-66", "SOP"),
    ("CE persona", "Service Advisor", "CE", "Admin Management", "-", "72", "Request"),
    ("CE security roles", "; ".join(R["ceRoles"]), "CE", "Manage user roles", "Roles", "72", "Request"),
    ("601 AbsenceApprover", "No", "CE", "Manage user roles", "601 AbsenceApprover", "72", "Request"),
    ("Facility team", R["team"], "CE", "Join teams", "Team", "75", "Request"),
    ("Business operation", R["bo"], "CE", "Business Entitlement", "Business Operation", "78", "Request"),
    ("Business entitlement default", "Yes", "CE", "Business Entitlement", "Default", "79", "SOP"),
    ("Schedule board", "241003_MECH", "CE", "Schedule Board", "Board tab", "84", "App default"),
    ("Bookable resource", name, "CE", "Select Resources", "Selected Resources", "87-88", "Derived"),
    ("Board view saved as default", "Yes", "CE", "Schedule Board", "Save as default", "91", "SOP"),
]

FONT = "Arial"
HEAD = PatternFill("solid", start_color="1D2559")
wb = Workbook()

# Sheet 1: one line. Row 1 = attribute names, row 2 = values.
ws = wb.active
ws.title = "Happy path"
for c, (attr, val, *_rest) in enumerate(ROWS, start=1):
    h = ws.cell(row=1, column=c, value=attr)
    h.font = Font(name=FONT, bold=True, color="FFFFFF")
    h.fill = HEAD
    h.alignment = Alignment(wrap_text=True, vertical="center")
    v = ws.cell(row=2, column=c, value=str(val))
    v.font = Font(name=FONT)
    v.number_format = "@"
    v.alignment = Alignment(wrap_text=True, vertical="top")
    ws.column_dimensions[get_column_letter(c)].width = max(14, min(40, len(str(val)) + 2, len(attr) + 4))
ws.row_dimensions[1].height = 34
ws.freeze_panes = "A2"
note = ws.cell(row=4, column=1, value="Synthetic demo data for the happy path of the SOP 'How to set up a resource in FnO and CE for Service'. Values come from the R object in src/app.js. Column-by-column mapping is on the 'Field map' tab.")
note.font = Font(name=FONT, italic=True, color="616161")

# Sheet 2: where each value goes.
fm = wb.create_sheet("Field map")
heads = ["Attribute", "Value", "System", "Screen", "Field", "Flow step(s)", "Source"]
for c, h in enumerate(heads, start=1):
    x = fm.cell(row=1, column=c, value=h)
    x.font = Font(name=FONT, bold=True, color="FFFFFF")
    x.fill = HEAD
for r, row in enumerate(ROWS, start=2):
    for c, val in enumerate(row, start=1):
        x = fm.cell(row=r, column=c, value=str(val))
        x.font = Font(name=FONT)
        x.number_format = "@"
        x.alignment = Alignment(wrap_text=True, vertical="top")
for c, w in enumerate([34, 44, 12, 24, 30, 13, 12], start=1):
    fm.column_dimensions[get_column_letter(c)].width = w
fm.freeze_panes = "A2"
leg = len(ROWS) + 3
fm.cell(row=leg, column=1, value="Source: Request = from the employee request; SOP = required by the SOP; App default = set by the system; Derived = follows from other values.").font = Font(name=FONT, italic=True, color="616161")
fm.cell(row=leg + 1, column=1, value="Flow step(s) = step numbers in the guided flow (1/91 to 91/91).").font = Font(name=FONT, italic=True, color="616161")

wb.save(ROOT / "happy-path-data.xlsx")
with open(ROOT / "happy-path-data.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow([r[0] for r in ROWS])
    w.writerow([r[1] for r in ROWS])
print(f"{len(ROWS)} attributes -> happy-path-data.xlsx, happy-path-data.csv")
