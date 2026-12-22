# FG IMS Frontend

- Overview: daily dispatch trend, top moving products, party performance, CRM performance and latest transaction activity.
- Dispatch Orders: order lookup and partial/over-dispatch workflow.
- Dispatch Register: unified Dispatch, IN and OUT transaction history with pagination and search. ADMIN-only Excel template download, import and export controls; edit/delete is available to ADMIN and the owning CRM.
- IN / OUT: stock movement entry form only. Register rows are not duplicated here.
- Sampling: independent product configuration, existing cached product hook, paginated report and explicit recalculation.
- CRM Orders Intelligence and Not In Stock pages are removed. No Hindi UI labels are used in this module.

Replace only the existing `src/fg_ims` folder. Keep the main application router mounting this module at `/fg-ims`.
