# Implementation Plan: Restro POS System Repairs & Optimization

This plan details the steps to fix all identified bugs, resolve security vulnerabilities, correct package bloat, and verify that the system runs smoothly.

## User Review Required

> [!IMPORTANT]
> - Database seeder files will remain unchanged, but the server will now boot up with a secure token validator endpoint `/api/auth/me`.
> - Redundant backend packages listed in the React frontend's `package.json` will be removed. We will run `npm install` in the client directory afterward to prune them.

---

## Proposed Changes

### Component 1: Server Authentication & Security

#### [MODIFY] [authRoutes.js](file:///c:/systme_pos/server/routes/authRoutes.js)
* Register a new GET route at `/me` that points to `authController.getMe`.

#### [MODIFY] [authController.js](file:///c:/systme_pos/server/controllers/authController.js)
* Implement `getMe` to retrieve the currently logged-in user profile from `req.user.id` (omitting the sensitive password hash) and return it to the client.

---

### Component 2: Server Waiter Authorization Lockdown

#### [MODIFY] [orderController.js](file:///c:/systme_pos/server/controllers/orderController.js)
* Update `getAllOrders` to inspect the user's role. If the requester has the `waiter` role, automatically force the filter to query only their own orders (`whereClause.user_id = req.user.id`), preventing information leakage.

---

### Component 3: Client Dashboard Repairs & Analytics

#### [MODIFY] [Dashboard.jsx](file:///c:/systme_pos/client/src/pages/Dashboard.jsx)
* **Loading Bug Fix:** Turn the raw expression statement on line 180 into a proper conditional block (`if (loading) return <LoadingComponent />`) to block invalid rendering during data fetch.
* **Weekly Chart Analytics:** Replace hardcoded weekly revenue charts with dynamic aggregations. The chart will parse the loaded orders and calculate the total daily revenue of the last 7 days ending today.

---

### Component 4: Receipt Order ID Integrity

#### [MODIFY] [ReceiptModal.jsx](file:///c:/systme_pos/client/src/components/ReceiptModal.jsx)
* Replace the randomized receipt ID `#ORD-{Math.random()}` with the actual `order?.id` or `receiptData?.orderId` value passed via props.

#### [MODIFY] [POS.jsx](file:///c:/systme_pos/client/src/pages/POS.jsx)
* Pass the actual active or completed order information to `<ReceiptModal />` inside the props structure.

#### [MODIFY] [CashierDashboard.jsx](file:///c:/systme_pos/client/src/pages/CashierDashboard.jsx)
* Pass the `selectedOrder` object to `<ReceiptModal />` so that receipts reprinted or completed by the cashier display the correct, traceable DB index.

---

### Component 5: Client Package Pruning

#### [MODIFY] [package.json](file:///c:/systme_pos/client/package.json)
* Remove server-side dependencies (`sequelize`, `pg`, `express`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`, `helmet`, `morgan`, `multer`) from the `dependencies` list.

---

## Verification Plan

### Automated & Manual Verification
1. **Server Integrity:** Boot up the server (`npm run dev` in `server`) and ensure the database synchronizes and routes load successfully without any syntax errors.
2. **Prune Packages:** Run `npm install` inside the `client` directory and verify that client boots up correctly and build outputs are free of errors.
3. **UI Validation:**
   * Log into the Admin Dashboard and verify that the "Chargement..." screen shows up correctly, and that the weekly chart reflects the aggregated sales database seeder values.
   * Take an order in the POS, request an invoice, complete the payment, and confirm that the receipt displays the exact matching DB order ID instead of a random number.
   * Log in as a waiter and try to query all orders, checking that the system limits results to their assigned orders.
