/*
 * COPY: Review before shipping.
 * Every number the policy pages promise, in one place. Change one here and it
 * changes on every page. The change-of-mind window is not here: it comes from
 * the region's `return_window_days` in the admin.
 *
 * FAULTY_MONTHS is the law (Federal Competition and Consumer Protection Act
 * 2018, section 132). It can go up, never down.
 */
export const POLICIES_UPDATED = "25 December 2026"

/** Working days to send a first reply to a message. */
export const REPLY_DAYS = 2
/** Working days to decide a return or complaint, once we have what we need. */
export const DECISION_DAYS = 10
/** Working days to send an approved refund. */
export const REFUND_DAYS = 10
/** Days we hold a pick-up order before getting in touch about cancelling it. */
export const PICKUP_DAYS = 14
/** Hours in which we ask people to report damage they can see. */
export const DAMAGE_HOURS = 48
/** Months to return a faulty item. Set by law. */
export const FAULTY_MONTHS = 3
/** Days to answer a request about personal data. */
export const PRIVACY_DAYS = 30
/** Years we keep order records. */
export const RECORD_YEARS = 6
/** Months we keep messages that did not lead to an order. */
export const MESSAGE_MONTHS = 24
