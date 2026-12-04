# Service resource setup: guided F&O + CE prototype

A clickable prototype of the SOP *How to set up a resource in FnO and CE for Service*, with a Seek guide that walks the viewer through every click. It mimics Dynamics 365 Finance and Operations and two Dynamics 365 CE apps (Admin Management and Service Center). All data is synthetic, and only the happy path is covered.

**Live:** https://himalayajhala.github.io/d365-fo-resource-setup-prototype/

It's a single static `index.html`. There's no backend and nothing is sent anywhere.

## Running it

Open `index.html` in Chrome, Edge, Safari or Firefox, or serve the folder:

```
python3 -m http.server 8000
```

## The walkthrough

There are 13 guided flows, one per SOP section, with 91 steps between them. They cover all 23 SOP checks: 9 rules, 8 checks and 6 decisions. Each step is a navy balloon attached to the element it describes. The balloon shows the overall step number (1/91 to 91/91), the flow name, the instruction and the value to use, and any rule, check or decision that applies. The wording is explicit enough for an AI agent to follow.

| # | Flow | Steps | Where |
|---|---|---|---|
| 1 | Log on to the dealer | 2 | F&O company picker |
| 2 | Hire the employee | 6 | Human resources › Workers › Employees |
| 3 | Employee default values | 6 | Employee › General › Employee default values |
| 4 | Employee group | 4 | Employee › Work history › Employment details |
| 5 | Project resource | 6 | Project management and accounting › Resource list |
| 6 | Mechanic: resource role | 5 | Resource list › Resource role |
| 7 | Mechanic: workshop calendar | 6 | Organization administration › Resources › Resources |
| 8 | Resource group | 5 | Organization administration › Resources › Resource groups |
| 9 | Work order worker | 7 | Work order management › Setup › Work orders › Workers |
| 10 | Workshop | 4 | Work order management › Setup › Work orders › Workshop |
| 11 | User, person and organizations | 17 | System administration › Users |
| 12 | CE: user rights | 13 | Admin Management app |
| 13 | CE: Schedule Board | 10 | Service Center › Scheduling › Schedule Board |

To start, click **Start guided flow** next to **Finance and Operations** in the top bar. The same button changes to **Resume guided flow** after a pause, and to **Restart guided flow** when the walkthrough is finished.

**Hide flow** next to it turns the guide off: no balloons, no highlights and no automated steps, so the app behaves like the plain invoice prototype. Click **Show flow** to turn it back on. The flow then continues from wherever the screens are.

How the balloons work:

- A bold **A** next to the step number marks a mechanical step, such as opening a menu, a tab or a dialog, or clicking Save. These need no judgement and can be automated. 55 of the 91 steps are marked A.
- Click steps move on by themselves once the click is done.
- Data-entry steps check the value as it's entered, and **Next** unlocks only when the value is valid.
- Check and decision steps always show **Next**.
- **×** pauses the flow and leaves a **Resume flow** button behind. While the flow is paused, you can do the step yourself or run your own flow. When you resume, the guide picks up from the current state.
- Keyboard shortcuts for presenting: **Alt+→** performs the current step, **Alt+←** goes back one step, and **Enter** in a field moves to the next step.

## CSS selectors

Every clickable element and field has a unique, stable `id` in the form `<scope>--<name>`. The scope is the screen or overlay the element is on: `top`, `nav`, `nav-<module>`, `emps`, `emps-panel`, `reslist`, `ce-admin`, `ce-svc`, `ce-dialog`, `lookup-<field>`, `dap` and so on. The name comes from the element's role or label. Ids stay the same on every render, so they work as selectors for building flows. Examples:

| Element | Selector |
|---|---|
| Company picker | `#tb-co` |
| Modules section in the navigation pane | `#nav--navsec-modules` |
| Collapse all in a module flyout | `#nav-work-order-management--fly-collapse-all` |
| Employment start date field | `#emps-panel--employment-start-date` |
| Hire | `#emps-panel--hire-submit` |
| Hire and add details | `#emps-panel--hire-add` |
| Next in a flow balloon | `#dap--next` |

The navigation pane opens with every section collapsed, and each module's flyout opens with all groups collapsed. Both reset every time the pane opens.

## Happy-path data sheet

`happy-path-data.xlsx` and `happy-path-data.csv` hold every value used in the happy path on one line: 45 attributes, one column each. The **Field map** tab of the workbook lists each attribute's value, system, screen, field, flow step numbers and source. To regenerate both files after changing the `R` object in `src/app.js`, run `python3 export_happy_path.py`.

## Resetting

Triple-click **Finance and Operations** in the top bar, double-click the **Prototype** badge, or use **Restart** on the final screen. Progress is kept in local storage, so a page reload resumes where you left off.

## Editing

The source is in `src/`. Run `python3 build.py` to regenerate `index.html`.

```
src/app.js     data and screens (F&O and CE)
src/guide.js   guided flows: the step script (STEPS) and balloon engine
src/app.css    styles for the F&O screens and the CE shell
src/guide.css  balloon styles
src/body.html  page shell
src/assets/    fonts, icons, tiles and splash copied from d365-fo-invoice-prototype
build.py       assembles index.html
```

To change the synthetic data, edit the `R` object at the top of `src/app.js`. Every screen and every step reads from it.
