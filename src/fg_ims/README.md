# FG IMS Frontend

Replace only the existing frontend `fg_ims` folder with this folder. It uses the existing Axios instance, React Router, AuthContext, Tailwind styles, and react-hot-toast from the host application.

The dispatch page searches the Dispatch Inbox server-side and loads only the selected order. IN/OUT supports multiple product rows, Received From options, and a paginated register. Not In Stock remains server-paginated.

## UI refresh (December 2026)
- Dispatch page restored to the spreadsheet-style split layout with a searchable dropdown; typing filters the already-loaded pending order list locally and does not issue an API request per character or require a Search button.
- Ledger page restored to the sheet-style batch entry layout and paginated movement register.
- CRM Orders combines ordered, dispatched, and not-in-stock daily quantities into one comparison chart.
