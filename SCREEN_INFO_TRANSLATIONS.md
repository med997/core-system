# Screen Info Translations

هذا الملف يحتوي على جميع مفاتيح الترجمة المطلوبة لإضافة زر المعلومات لكل شاشة.

## كيفية الإضافة

1. أضف المفاتيح إلى `apps/web/src/assets/i18n/en.json`
2. أضف المفاتيح إلى `apps/web/src/assets/i18n/ar.json`
3. أضف المكون `ScreenInfoDialogComponent` لكل شاشة
4. أضف `screenInfo` من `SCREEN_INFO_DATA` لكل شاشة

## المفاتيح المطلوبة

### COMMON
```json
"SCREEN_INFO": "Screen Information",
"CLOSE": "Close"
```

### SCREEN_INFO (General)
```json
"SCREEN_INFO": {
    "DESCRIPTION": "Description",
    "HOW_TO_USE": "How to Use",
    "RELATED_SCREENS": "Related Screens",
    "GO_TO_SCREEN": "Go to Screen",
    "BUSINESS_PROCESS": "Business Process",
    "TIPS": "Tips & Recommendations"
}
```

### INVENTORY.PURCHASE_REQUESTS.INFO
```json
"INFO": {
    "DESCRIPTION": "Create and manage purchase requests for inventory items. Purchase requests are the first step in the procurement process, allowing departments to request items that need to be purchased.",
    "USAGE_1": "Click 'New Request' to create a purchase request",
    "USAGE_2": "Fill in the request date, priority, department, and purpose",
    "USAGE_3": "Add items with quantities, estimated prices, and specifications",
    "USAGE_4": "Select preferred suppliers if available",
    "USAGE_5": "Submit the request for approval",
    "RELATED_PO": "Create purchase orders from approved requests",
    "RELATED_QUOTATIONS": "Request quotations from suppliers for requested items",
    "RELATED_ITEMS": "Manage inventory items that can be requested",
    "BUSINESS_PROCESS": "Purchase requests initiate the procurement cycle:\n\n1. Department creates a purchase request\n2. Request is reviewed and approved by management\n3. Approved requests can be converted to purchase orders\n4. Purchase orders are sent to suppliers\n5. Goods are received via GRN\n6. Invoices are matched and paid\n\nThis ensures proper authorization and budget control before purchases are made.",
    "TIP_1": "Always specify the purpose of the request to help with approval decisions",
    "TIP_2": "Include estimated prices to help with budget planning",
    "TIP_3": "Set appropriate priority levels (low, normal, high, urgent) based on business needs",
    "TIP_4": "Link requests to projects or work orders when applicable for better tracking"
}
```

### INVENTORY.PURCHASE_ORDERS.INFO
```json
"INFO": {
    "DESCRIPTION": "Create and manage purchase orders sent to suppliers. Purchase orders formalize the purchase agreement and specify quantities, prices, and delivery terms.",
    "USAGE_1": "Click 'New Order' to create a purchase order",
    "USAGE_2": "Select supplier and link to purchase request or quotation if applicable",
    "USAGE_3": "Add items with quantities, unit prices, discounts, and taxes",
    "USAGE_4": "Set payment terms, delivery terms, and expected delivery date",
    "USAGE_5": "Review totals and submit for approval",
    "RELATED_PR": "Create orders from approved purchase requests",
    "RELATED_GRN": "Receive goods against purchase orders",
    "RELATED_INVOICES": "Match supplier invoices with purchase orders",
    "RELATED_QUOTATIONS": "Link orders to selected quotations",
    "BUSINESS_PROCESS": "Purchase orders are created after purchase requests are approved:\n\n1. Select supplier based on quotations or preferred supplier\n2. Create purchase order with agreed prices and terms\n3. Order is approved and sent to supplier\n4. Supplier delivers goods (tracked via GRN)\n5. Supplier sends invoice\n6. Three-way matching (PO, GRN, Invoice) is performed\n7. Invoice is paid after matching\n\nThis ensures proper documentation and control of all purchases.",
    "TIP_1": "Always link purchase orders to purchase requests for better traceability",
    "TIP_2": "Compare quotations before creating orders to get the best prices",
    "TIP_3": "Set clear delivery terms and expected dates to manage supplier expectations",
    "TIP_4": "Review all discounts and taxes before approval to ensure accurate totals"
}
```

### INVENTORY.PURCHASE_INVOICES.INFO
```json
"INFO": {
    "DESCRIPTION": "Manage purchase invoices received from suppliers. Purchase invoices are matched with purchase orders and GRNs to ensure accuracy before payment.",
    "USAGE_1": "Click 'New Invoice' to create a purchase invoice",
    "USAGE_2": "Link to purchase order and/or GRN if applicable",
    "USAGE_3": "Enter invoice amounts (subtotal, discount, tax, total)",
    "USAGE_4": "Submit for three-way matching verification",
    "RELATED_PO": "Link invoices to purchase orders",
    "RELATED_GRN": "Link invoices to goods received notes",
    "RELATED_MATCHING": "Perform three-way matching to verify accuracy",
    "BUSINESS_PROCESS": "Purchase invoices complete the procurement cycle:\n\n1. Supplier delivers goods (GRN created)\n2. Supplier sends invoice\n3. Invoice is entered into the system\n4. Three-way matching is performed:\n   - Compare PO quantities/prices with invoice\n   - Compare GRN quantities with invoice\n   - Verify all amounts match\n5. If matched, invoice is approved for payment\n6. If variances exist, they are investigated and resolved\n7. Invoice is paid via payment vouchers\n\nThis ensures you only pay for goods actually received at agreed prices.",
    "TIP_1": "Always perform three-way matching before approving invoices for payment",
    "TIP_2": "Investigate any variances between PO, GRN, and invoice amounts",
    "TIP_3": "Keep supplier invoice numbers for reference and audit purposes"
}
```

### INVENTORY.GRN.INFO
```json
"INFO": {
    "DESCRIPTION": "Manage Goods Received Notes (GRN) to track inventory received from suppliers. GRNs update inventory levels and are used in three-way matching.",
    "USAGE_1": "Click 'New GRN' to create a goods received note",
    "USAGE_2": "Link to purchase order if applicable (auto-fills items)",
    "USAGE_3": "Enter received quantities for each item",
    "USAGE_4": "Record accepted and rejected quantities with reasons",
    "USAGE_5": "Add batch numbers, expiry dates, and location details",
    "RELATED_PO": "Link GRN to purchase order for tracking",
    "RELATED_INVOICES": "Match invoices with GRN in three-way matching",
    "RELATED_MATCHING": "Verify GRN matches purchase order and invoice",
    "BUSINESS_PROCESS": "GRN (Goods Received Notes) track physical receipt of goods:\n\n1. Goods arrive from supplier\n2. GRN is created to record receipt\n3. Quantities are verified (ordered vs received)\n4. Quality checks are performed\n5. Accepted and rejected quantities are recorded\n6. Inventory is updated with accepted quantities\n7. GRN is used in three-way matching with PO and invoice\n8. Rejected items are returned or replaced\n\nThis ensures accurate inventory tracking and proper matching with invoices.",
    "TIP_1": "Always verify received quantities against purchase order quantities",
    "TIP_2": "Record rejection reasons for rejected items to track quality issues",
    "TIP_3": "Update batch numbers and expiry dates for perishable items",
    "TIP_4": "Complete GRN promptly after goods are received to keep inventory accurate"
}
```

### INVENTORY.QUOTATIONS.INFO
```json
"INFO": {
    "DESCRIPTION": "Manage supplier quotations for price comparison and supplier selection. Compare multiple quotations to select the best offer.",
    "USAGE_1": "Click 'New Quotation' to create a quotation entry",
    "USAGE_2": "Select supplier and enter quotation date and validity period",
    "USAGE_3": "Add items with quantities and unit prices",
    "USAGE_4": "Use 'Compare' feature to compare multiple quotations",
    "RELATED_PR": "Request quotations for items in purchase requests",
    "RELATED_PO": "Create purchase orders from selected quotations",
    "RELATED_SUPPLIERS": "Manage supplier information",
    "BUSINESS_PROCESS": "Quotations help in supplier selection:\n\n1. Purchase request is created\n2. Quotations are requested from multiple suppliers\n3. Suppliers submit quotations with prices\n4. Quotations are entered into the system\n5. Quotations are compared (price, quality, delivery terms)\n6. Best quotation is selected\n7. Purchase order is created from selected quotation\n\nThis ensures competitive pricing and supplier selection based on multiple factors.",
    "TIP_1": "Always request quotations from multiple suppliers for better pricing",
    "TIP_2": "Compare not just prices but also delivery terms and quality",
    "TIP_3": "Check quotation validity dates before creating purchase orders"
}
```

### BILLING.INFO
```json
"INFO": {
    "DESCRIPTION": "Manage customer information, subscriptions, and accounts. Customers are the end users of your services.",
    "USAGE_1": "Click 'New Customer' to add a new customer",
    "USAGE_2": "Fill in customer details (name, type, contact information)",
    "USAGE_3": "Set service details (meter, tariff, credit limit)",
    "USAGE_4": "Configure subsidy information if applicable",
    "RELATED_SUBSCRIPTION": "Create new subscriptions for customers",
    "RELATED_INVOICES": "View and manage customer invoices",
    "RELATED_SUBSIDIES": "Manage subsidy programs and quotas",
    "BUSINESS_PROCESS": "Customer management is the foundation of billing:\n\n1. New customer is registered with basic information\n2. Customer location and service details are configured\n3. Meter is assigned and tariff is set\n4. Subscription is activated\n5. Consumption is tracked and billed\n6. Invoices are generated and sent to customers\n7. Payments are collected and recorded\n8. Subsidies are applied if customer is eligible\n\nThis ensures accurate customer data and proper service delivery.",
    "TIP_1": "Always verify customer identity documents before registration",
    "TIP_2": "Set appropriate credit limits based on customer type and history",
    "TIP_3": "Keep customer contact information updated for billing and communication",
    "TIP_4": "Link customers to correct branches for proper service delivery"
}
```

### PROJECTS.WBS.INFO
```json
"INFO": {
    "DESCRIPTION": "Manage Work Breakdown Structure (WBS) for project planning. Break down projects into phases, plans, and tasks for better organization and tracking.",
    "USAGE_1": "Click 'Add Plan' to create a new project phase or plan",
    "USAGE_2": "Add tasks to each plan with durations and assignments",
    "USAGE_3": "Set start and end dates for tasks",
    "USAGE_4": "Track task status (Pending, In Progress, Completed)",
    "RELATED_DASHBOARD": "View project overview and progress",
    "RELATED_GANTT": "Visualize project timeline in Gantt chart",
    "BUSINESS_PROCESS": "WBS helps in project management:\n\n1. Project is broken down into phases (plans)\n2. Each phase contains multiple tasks\n3. Tasks are assigned to team members\n4. Task durations and dependencies are defined\n5. Progress is tracked as tasks are completed\n6. Project timeline is visualized in Gantt chart\n7. Resource allocation is planned based on tasks\n\nThis ensures organized project execution and better resource management.",
    "TIP_1": "Break down large projects into manageable phases and tasks",
    "TIP_2": "Set realistic durations based on past experience",
    "TIP_3": "Regularly update task status to keep project timeline accurate"
}
```

## الخطوات التالية

1. إضافة المفاتيح إلى ملفات الترجمة
2. إضافة المكون لكل شاشة
3. اختبار الزر على كل شاشة

