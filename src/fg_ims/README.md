# FG IMS frontend update

Replace the existing frontend `fg_ims` folder with this folder.

Changes in this update:
- Dispatch History includes the legacy Excel template download and upload flow. Uploads are queued and status is polled while the Render background worker processes them.
- Dispatch order search uses smaller server-side result pages, debounce, stale-response protection, and Arrow Up / Arrow Down / Enter / Escape keyboard navigation.
- Not In Stock is a flat, paginated item table with latest-day default, custom date filtering, and search by order, party name/ID, product name/ID.
- CRM Orders uses the same shared `DataTable` style as Overview's Latest Dispatch Activity.
- Chart bars expose hover tooltips with quantities and secondary counts.

The backend must be deployed with the matching FG IMS API endpoints and migrations.
