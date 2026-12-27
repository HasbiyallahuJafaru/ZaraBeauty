/*
 * The visitor's answer about optional cookies, kept in one small cookie.
 *
 * The shop sets no optional cookies today. Before adding any analytics script,
 * load it only while `getConsent()` is "accepted" (use `subscribe` to react to
 * changes), and remove its cookies when the answer becomes "declined". The
 * answer covers visit statistics only: for any other purpose, such as adverts,
 * change the wording in the notice and raise VERSION so everyone is asked again.
 */
export type Consent = "accepted" | "declined"

const NAME = "zb_cookie_consent"
const VERSION = "1"
const MAX_AGE = 60 * 60 * 24 * 180

const listeners = new Set<() => void>()
let reopened = false

export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const notify = () => listeners.forEach((listener) => listener())

/** Null until the visitor has answered the current version. Browser only. */
export const getConsent = (): Consent | null => {
  const value = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${NAME}=`))
    ?.slice(NAME.length + 1)
  const [version, answer] = value?.split(".") ?? []
  return version === VERSION && (answer === "accepted" || answer === "declined")
    ? answer
    : null
}

export const setConsent = (answer: Consent) => {
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${NAME}=${VERSION}.${answer}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${secure}`
  reopened = false
  notify()
}

export const reopenConsent = () => {
  reopened = true
  notify()
}

export const getNoticeState = (): "hidden" | "first" | "reopened" =>
  reopened ? "reopened" : getConsent() ? "hidden" : "first"
