# Whisk Bliss Staff-Side Testing Report

**Run date:** 2026-12-23  
**Frontend:** `http://localhost:4200`  
**Backend:** `https://localhost:7102`  
**Browser:** Chromium, visible session  
**Database:** User-confirmed isolated QA database  
**Original QA run:** No application source changes were made during testing. The user later approved a narrowly scoped remediation; its changes and post-fix verification are recorded below.

## Summary

These counts cover the original end-to-end staff QA run; the post-remediation verification below is reported separately.

| Result | Count |
|---|---:|
| PASS | 13 |
| FAIL | 1 |
| BLOCKED | 3 |

The Manage Orders filters passed. The original run found that unauthenticated requests could read the order list and individual orders; the approved remediation and live post-fix checks below now show HTTP 401 for unauthenticated order requests. No existing order was changed or deleted.

## Previous versus current

| Area | Previous report | Current run |
|---|---|---|
| Manage Orders status filters | FAIL — controls absent | PASS — All, Pending, Confirmed, and Cancelled all sent the expected requests and displayed matching results |
| Backend endpoint inventory | BLOCKED — backend source was not in the frontend workspace | Controllers were inspected in the sibling backend repository and safe live requests were executed |
| Staff UI route protection | PASS | PASS — all three restricted staff routes redirected to login after logout |
| Order API authorization | Not established; the prior check only covered menu API authentication | Original run: FAIL. Post-remediation: unauthenticated order requests return HTTP 401; see verification below. |
| Menu/category temporary CRUD | PASS in prior run | PASS again; new temporary records were removed |

## Original staff QA results (before remediation)

| Test | Result | Actual result |
|---|---|---|
| Staff login | PASS | Visible sign-in form submitted `POST /api/staff/login`, returned HTTP 200, stored a staff session token, and redirected to `/staff/menu`. Credentials are intentionally omitted. |
| Staff landing page and navigation | PASS | `/staff/menu` loaded 7 items. Manage Categories opened `/staff/categories` (3 existing categories); Back to menu returned to `/staff/menu`; Manage Orders opened `/staff/orders` (5 orders). |
| Menu validation and temporary CRUD | PASS | Empty form submission showed category, name, and price validation messages. Temporary item ID 1011 was created, edited, and removed; API and refreshed UI list confirmed it was absent afterward. |
| Category validation and temporary CRUD | PASS | Empty category name showed validation. Temporary category ID 5 was created, edited, confirmed to have no dependent menu items, and deleted. The API list returned to the original 3 categories. |
| Manage Orders filters | PASS | See the filter results below; all four requests and UI results matched. |
| Refresh button | PASS | While Cancelled was selected, Refresh repeated the Cancelled query and retained `aria-pressed=true`. |
| Browser reload | PASS | Reload fetched the unfiltered order list and rendered 5 cards. The in-memory selection resets to All after a full browser reload; the Refresh button itself preserves the selection. |
| Empty and error UI states | PASS (simulated) | A test-only HTTP 200 `[]` response displayed “No orders found.” A test-only HTTP 500 response displayed “Unable to load orders. Please try again.” Live requests were restored afterward. |
| Authenticated staff API reads | PASS | With the staff token, `/api/staff`, `/api/staff/attendance/me`, `/api/menu-items/all`, `/api/categories`, and `/api/orders` returned HTTP 200. Only counts/statuses were recorded for personal-data-bearing responses. |
| Logout and frontend guards | PASS | `POST /api/staff/logout` returned HTTP 204, removed the staff token, and redirected to `/staff/login`. Direct navigation to `/staff/menu`, `/staff/categories`, and `/staff/orders` then redirected to login. |
| Unauthenticated staff-only reads | PASS | Protected menu, category, staff-list, attendance, and staff-by-ID GET endpoints returned HTTP 401. |
| Unauthenticated order API | FAIL — HIGH | `GET /api/orders` returned HTTP 200 with 5 records, and `GET /api/orders/{id}` returned HTTP 200 without an Authorization header. These responses include customer order details; no customer details are copied into this report. |
| Safe order API validation/method checks | PASS | Invalid/empty or nonexistent requests returned 400/404/405 without changing any order. No valid order create/update/delete was attempted. |
| Staff account API temporary CRUD | PASS | A uniquely named QA staff record (ID 3) was created (201), read (200), updated (200), and deactivated (204). A follow-up GET returned 200 with `isActive=false`. The backend retains deactivated staff records; the QA record remains inactive. |
| Customer token against staff-only APIs | BLOCKED | No customer token was available in this browser session. A new customer OTP was not requested, per instruction. |
| Valid order write lifecycle | BLOCKED | No dedicated isolated customer/order fixture was available. Existing orders were not used for POST/PUT/DELETE success-path testing. |
| Artificial delayed-response completion | BLOCKED (test harness) | The loading indicator and disabled filter buttons were observed while a delayed route was held, but the route helper timed out. Removing the interceptor and reloading restored the live page and HTTP 200 response. This was not a backend failure. |

## Manage Orders filter results

The actual button was clicked for each filter. `aria-pressed`, visible card count, request URL, response status, and response statuses were checked.

| Filter | Actual request | HTTP | Response and UI result | Result |
|---|---|---:|---|---|
| All | `GET /api/orders` (no query) | 200 | 5 records/cards; statuses included Pending, Confirmed, and Cancelled; All pressed | PASS |
| Pending | `GET /api/orders?status=Pending` | 200 | 3 records/cards, all Pending; Pending pressed | PASS |
| Confirmed | `GET /api/orders?status=Confirmed` | 200 | 1 record/card, Confirmed; Confirmed pressed | PASS |
| Cancelled | `GET /api/orders?status=Cancelled` | 200 | 1 record/card, Cancelled; Cancelled pressed | PASS |
| Refresh while Cancelled selected | `GET /api/orders?status=Cancelled` | 200 | 1 record/card; Cancelled remained pressed | PASS |
| Full browser reload | `GET /api/orders` | 200 | 5 records/cards loaded; filter reset to All | PASS with behavior note |

No order update or delete buttons were activated.

## Menu and category API results

| Method and endpoint | Request/result | Outcome |
|---|---|---|
| `GET /api/menu-items/all` | Authenticated staff request; 7 existing items | HTTP 200 |
| `GET /api/categories/active` | Authenticated staff request; category list included the temporary category for the menu form | HTTP 200 |
| `POST /api/categories` | Temporary QA category, display order 9999 | HTTP 201; ID 5 |
| `PUT /api/categories/5` | Updated name, description, display order 9998 | HTTP 200; response matched |
| `GET /api/menu-items/all` | Checked before category deletion; zero items referenced category 5 | HTTP 200 |
| `DELETE /api/categories/5` | Deleted only after confirming no dependent items | HTTP 204; subsequent category GET showed it absent |
| `POST /api/menu-items` | Temporary item ID 1011, category 5, price 199 | HTTP 201; item appeared in the refreshed staff list |
| `PUT /api/menu-items/1011` | Updated name, description, price to 249 | HTTP 200; response and refreshed UI list matched |
| `DELETE /api/menu-items/1011` | Confirmed deletion of the temporary item only | HTTP 204; subsequent GET omitted ID 1011 |

**Original-run wording mismatch (remediated below):** the menu UI said an unused item “was deactivated,” while the API permanently removed it if no past order referenced it. The confirmation and success text now describe that behavior, and the backend conflict message was corrected.

## Order API method checks

These were safe no-write requests, not successful order lifecycle tests:

| Method and endpoint | Request | Result |
|---|---|---|
| `GET /api/orders` | No Authorization header | HTTP 200; 5 records |
| `GET /api/orders/{id}` | No Authorization header; existing ID selected from the list without recording customer data | HTTP 200 |
| `POST /api/orders` | `{"customerId":1,"items":[]}` | HTTP 400, `Order must contain at least one item.` |
| `PUT /api/orders/2147483647/status` | Invalid status, nonexistent ID | HTTP 400, `Invalid status. Use 'Pending', 'Confirmed', or 'Cancelled'.` |
| `PATCH /api/orders/2147483647/status` | Empty body | HTTP 405; no PATCH action is configured |
| `DELETE /api/orders/2147483647` | Nonexistent ID | HTTP 404, `Order with ID 2147483647 not found.` |

No existing order was mutated. The POST and PUT validation checks reached the unauthenticated controller action but returned before creating or updating data. A valid order POST and any successful order update/delete remain blocked without a dedicated isolated order fixture.

## Authorization findings

The backend registers separate customer and staff JWT schemes in `Program.cs`. Menu and category staff operations are protected with the staff scheme. The current `OrdersController` has no `[Authorize]` attribute on the controller or its GET/write actions. Runtime checks confirmed unauthenticated GET access.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | [OrdersController.cs](<../Whisk&Bliss/Whisk&Bliss/Controllers/OrdersController.cs>) | 316-331, 407-489 | Order endpoints lack authorization. Unauthenticated GET list and GET-by-ID requests returned HTTP 200 and exposed order data. Invalid unauthenticated POST/PUT reached action validation; valid writes were not attempted. | 10/10 |

The requested customer-token-to-staff-endpoint check is **BLOCKED**, not passed: no customer token was available, and no OTP was requested. Source configuration and runtime checks did confirm unauthenticated requests to staff-scheme menu/category/staff reads receive HTTP 401; staff-token reads succeeded.

## Screenshots and diagnostics

- [Historical screenshot of the old missing-filter state](./staff-orders-no-filters.png) is retained from the previous run; it does not represent the current page.
- No screenshot was saved for the unauthenticated order response because it contained customer details and addresses. This avoided creating another copy of sensitive data.
- Opening Add Menu emitted an Angular warning about setting `disabled` on a reactive-form control in the template. The form still opened and CRUD succeeded.
- The simulated HTTP 500 intentionally produced `Failed to load resource: the server responded with a status of 500 (Internal Server Error)` in Chromium; the live API was restored afterward.
- The delayed-route attempt produced `page.waitForResponse: Timeout 10000ms exceeded`; this came from the test interceptor. A reload without interception returned HTTP 200 and restored the page.
- One browser helper attempt produced `ReferenceError: URL is not defined`; the route check was rerun using the page URL string and all three guards redirected correctly.
- The browser reported `DELETE request ... /api/staff/3 failed: net::ERR_ABORTED` while the fetch result was HTTP 204 and the following GET verified the record inactive. The HTTP response and persisted state are recorded above.
- Initial curl payload quoting caused JSON parser errors (`'c' is an invalid start of a property name` / `'s' is an invalid start of a property name`). The requests were retried with correctly piped JSON and returned the expected validation responses. No data was written by the malformed requests.

## User-approved remediation and post-fix verification

The user approved fixing all issues identified in the QA report. The following minimal changes were built:

| File | Change |
|---|---|
| `Whisk&Bliss/Controllers/OrdersController.cs` | Requires customer authentication for order creation and verifies the submitted customer ID matches the signed-in customer; restricts the all-orders list, status updates, and deletion to staff; permits customer or staff authentication for order-by-ID, enforcing ownership for customer tokens. The existing customer-orders endpoint remains customer-authenticated and customer-scoped. |
| `Whisk&Bliss/Controllers/MenuItemsController.cs` | Corrects stale delete comments and the past-order conflict message to match the actual delete behavior. |
| `src/app/pages/staff-menu/staff-menu.ts` | The confirmation explains permanent deletion when no past order references the item; the success message says it was deleted. |

**Builds:** Angular build passed (with the existing customer-menu and customer-cart SCSS budget warnings). ASP.NET Core build passed with 0 warnings and 0 errors.

**Backend startup:** The API was restarted with the `https` launch profile because the default `http` profile does not bind HTTPS port 7102. HTTPS `https://localhost:7102/openapi/v1.json` returned HTTP 200; HTTP `http://localhost:5087/openapi/v1.json` redirected with HTTP 307. The API is listening on both configured ports.

| Post-fix test | Actual result | Result |
|---|---|---|
| Unauthenticated `GET /api/orders` | HTTP 401 | PASS |
| Unauthenticated `GET /api/orders?status=Pending` | HTTP 401 | PASS |
| Unauthenticated `GET /api/orders/2147483647` | HTTP 401 | PASS |
| Unauthenticated `POST /api/orders` with `{}` | HTTP 401; authorization rejected the request before order creation | PASS |
| Unauthenticated `PUT /api/orders/1/status` with `{}` | HTTP 401; no order was updated | PASS |
| Unauthenticated `DELETE /api/orders/1` | HTTP 401; no order was deleted | PASS |
| OpenAPI security metadata | Bearer security is present for the order list, customer-orders, order-by-ID, status update, and delete operations | PASS |
| Staff-token order reads and status updates after remediation | No staff token was available after the earlier logout; not retried with invented credentials | BLOCKED |
| Customer-token order creation and ownership checks after remediation | No customer token was available; no OTP was requested | BLOCKED |
| Visual confirmation of revised menu-delete wording | Source text was inspected, but the staff UI was at the login page and no credentials were available to sign in again | BLOCKED |

All post-fix order requests were read-only or were rejected before reaching order mutation logic. No customer order, menu item, or category was changed during this verification. The inactive QA staff record ID 3 from the earlier test remains inactive as previously reported.

## Data safety and cleanup

- Temporary menu item ID 1011 was removed and verified absent.
- Temporary category ID 5 was removed after confirming it had no dependent menu items.
- Temporary staff record ID 3 was deactivated and verified `isActive=false`. The API’s DELETE semantics retain this inactive record; it cannot be physically removed through the available endpoint.
- No existing menu items, categories, or customer orders were modified or deleted.
- No valid order was created, no payment was made, and no OTP was sent.
- No Angular or ASP.NET Core source, functionality, or database schema was changed.
