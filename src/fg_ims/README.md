# FG IMS UI Update

Replace `frontend/src/fg_ims` with this folder.

## Key UI & Functional Improvements
- **Enterprise-Style Workspace Shell (`FGIMSShell.jsx`)**: Collapsible desktop sidebar, responsive mobile drawer + single-tap horizontal tab bar, live workspace status badge, and compact breadcrumb topbar.
- **Compact, Sharp Controls (`FGIMSUI.jsx`)**: Replaced oversized inputs and buttons with crisp `32px` (`h-8`) enterprise-grade form controls, minimal `4px` (`rounded`) borders, and structured grid-bordered data tables.
- **Upgraded Overview Dashboard (`OverviewPage.jsx`)**: Added quick search filter (party/product/location), interactive CRM selector & clickable leaderboard rows, daily average & peak KPI callouts, and CSV overview export.
- **Enhanced Reporting & History (`DispatchHistoryPage.jsx`, `ReportsPage.jsx`, `StockPage.jsx`, `LedgerPage.jsx`)**: Added page-level KPI summaries, location filters, instant table filtering, and clean CSV exports without adding any heavy third-party chart libraries.
