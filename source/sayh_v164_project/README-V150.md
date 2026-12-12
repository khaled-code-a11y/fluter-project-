# SAYH V150 — employee selection at booking creation

Single-service `customerBookingCreate` now accepts `employeeId`; multi-service `customerMultiBookingCreate` accepts `employeeIds` in service order. Advance requests require employee selection. Direct queue requests may omit it. The server validates the employee's active status and supported service from `salons/{salonId}/employees/{employeeId}` within the same transaction before writing a pending booking. IDs and UID are not trusted from the caller. This is a preparatory backend change; no Flutter UI or Firebase Emulator integration has been completed. Existing employee documents must be provisioned by authorized salon management; do not grant clients write access to employee metadata.

V149 approval still requires a provisioned employee day ledger and valid duration. There is no automatic ledger provisioning, and existing pending advance bookings without employee assignments require an authorized migration/assignment workflow.
