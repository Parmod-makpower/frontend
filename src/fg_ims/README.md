# FG IMS frontend update

Replace the existing frontend `fg_ims` folder with this folder.

## Dispatch page
- Loads the lightweight order-number list once, with a five-minute refresh interval. The dropdown searches only the order number locally; typing does not call the backend.
- The dropdown contains only order numbers. Party name, CRM name, and product rows are fetched only after an order is selected.
- A small refresh control beside the order search explicitly refreshes the order-number list.
- The selected order and dispatch draft (quantities, location, date, and remarks) are saved in browser local storage. Switching FG IMS pages or refreshing the browser restores the draft. It is cleared after successful dispatch or replaced when another order is selected.
- Arrow Up / Arrow Down and Enter move between quantity inputs. Enter from the last quantity row moves focus to remarks.
- The currently selected order stays open while the dispatcher types a different order number; it changes only after another order is selected.

## Dispatch timeline
- Added `Dispatch Timeline` for CRM, DIS, and ADMIN.
- It shows only orders with no dispatch entry at all. Even one partial dispatch removes the entire order from the timeline.
- CRM sees assigned CRM orders; DIS and ADMIN see all orders.

## Caching and filters
- FG IMS GET requests are cached by endpoint + parameters for five minutes. Reopening a page or reusing the same filter within that period uses cached data rather than sending another request.
- Explicit Refresh controls bypass the cache. Active report pages silently refresh every five minutes; Dispatch and Timeline use React Query polling.
- Mutations clear the GET cache. Dispatch submission also invalidates the Dispatch Timeline and order-number query caches.
- Date filters on Overview, CRM Orders, Dispatch Register, Not In Stock, Reports, and Timeline use Today, Yesterday, Last 7 Days, Last 30 Days, and Custom. Date ranges are sent to the backend.
- Party, CRM, product, item, and location searches on report pages are applied to the loaded page locally and do not issue a request while typing/applying the search.

## Dependency
The FG IMS entry wraps its routes in `QueryClientProvider` and uses `@tanstack/react-query` for Dispatch and Timeline caching. If the host frontend does not already have it, install `@tanstack/react-query` in the main frontend project.

The backend must be deployed with the matching FG IMS API endpoints. No database migration is required for this update.
