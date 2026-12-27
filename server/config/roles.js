const ROLES = {
    ADMIN: 'admin',
    CASHIER: 'cashier',
    WAITER: 'waiter',
    KITCHEN: 'kitchen'
};

const PERMISSIONS = {
    // Admin Permissions
    MANAGE_USERS: 'manage_users',
    MANAGE_ROLES: 'manage_roles',
    MANAGE_SETTINGS: 'manage_settings',
    VIEW_GLOBAL_REPORTS: 'view_global_reports',
    MANAGE_PRODUCTS: 'manage_products',
    VIEW_AUDIT_LOGS: 'view_audit_logs',

    // Cashier Permissions
    PROCESS_PAYMENTS: 'process_payments',
    CLOSE_ORDERS: 'close_orders',
    MANAGE_OWN_SESSION: 'manage_own_session',
    PRINT_RECEIPTS: 'print_receipts',
    ISSUE_REFUNDS: 'issue_refunds',

    // Waiter Permissions
    CREATE_ORDERS: 'create_orders',
    MODIFY_ORDERS: 'modify_orders',
    VIEW_TABLES: 'view_tables',

    // Kitchen Permissions
    VIEW_KITCHEN_ORDERS: 'view_kitchen_orders',
    UPDATE_ORDER_STATUS: 'update_order_status'
};

const ROLE_PERMISSIONS = {
    [ROLES.ADMIN]: [
        PERMISSIONS.MANAGE_USERS,
        PERMISSIONS.MANAGE_ROLES,
        PERMISSIONS.MANAGE_SETTINGS,
        PERMISSIONS.VIEW_GLOBAL_REPORTS,
        PERMISSIONS.MANAGE_PRODUCTS,
        PERMISSIONS.VIEW_AUDIT_LOGS,
        PERMISSIONS.PROCESS_PAYMENTS,
        PERMISSIONS.CLOSE_ORDERS,
        PERMISSIONS.MANAGE_OWN_SESSION,
        PERMISSIONS.PRINT_RECEIPTS,
        PERMISSIONS.ISSUE_REFUNDS,
        PERMISSIONS.VIEW_TABLES,
        PERMISSIONS.CREATE_ORDERS,
        PERMISSIONS.MODIFY_ORDERS,
        PERMISSIONS.VIEW_KITCHEN_ORDERS,
        PERMISSIONS.UPDATE_ORDER_STATUS,
    ],
    [ROLES.CASHIER]: [
        PERMISSIONS.PROCESS_PAYMENTS,
        PERMISSIONS.CLOSE_ORDERS,
        PERMISSIONS.MANAGE_OWN_SESSION,
        PERMISSIONS.PRINT_RECEIPTS,
        PERMISSIONS.ISSUE_REFUNDS,
        PERMISSIONS.VIEW_TABLES, // Need to see orders
        PERMISSIONS.CREATE_ORDERS,
        PERMISSIONS.UPDATE_ORDER_STATUS,
    ],
    [ROLES.WAITER]: [
        PERMISSIONS.CREATE_ORDERS,
        PERMISSIONS.MODIFY_ORDERS,
        PERMISSIONS.VIEW_TABLES,
        PERMISSIONS.PRINT_RECEIPTS, // Might need to print a pre-bill
        PERMISSIONS.UPDATE_ORDER_STATUS,
        PERMISSIONS.VIEW_KITCHEN_ORDERS,
        PERMISSIONS.PROCESS_PAYMENTS,
    ],
    [ROLES.KITCHEN]: [
        PERMISSIONS.VIEW_KITCHEN_ORDERS,
        PERMISSIONS.UPDATE_ORDER_STATUS
    ]
};

module.exports = {
    ROLES,
    PERMISSIONS,
    ROLE_PERMISSIONS
};
