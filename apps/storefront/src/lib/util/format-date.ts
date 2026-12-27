// Fixed time zone so the server and the browser print the same day.
export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  })
