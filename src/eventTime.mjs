// Dates and times for the home page event list, always as they read in Jerseyville.
const CHURCH_TIME_ZONE = "America/Chicago";

// Google Calendar sends either an exact moment ("2027-01-03T10:00:00-06:00") or,
// for all-day events, a bare date ("2027-01-03"). The built-in sample events are
// church wall-clock times with no offset ("2027-01-03T10:00:00"). Bare dates and
// wall-clock times are read and shown in UTC so that nothing shifts them.
function read(value) {
  const text = String(value);
  if (/(Z|[+-]\d\d:?\d\d)$/.test(text) && text.includes("T")) return [new Date(text), CHURCH_TIME_ZONE];
  return [new Date(text.includes("T") ? `${text}Z` : text), "UTC"];
}

export function churchEventTime(value) {
  const [date, timeZone] = read(value);
  const show = (options) => date.toLocaleString("en-US", { ...options, timeZone });
  return {
    month: show({ month: "short" }).toUpperCase(),
    day: Number(show({ day: "numeric" })),
    dow: show({ weekday: "long" }),
    time: show({ hour: "numeric", minute: "2-digit", hour12: true }),
    monthYear: show({ month: "long", year: "numeric" }),
  };
}
