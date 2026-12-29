// THE BARBER'S RULES
// Everything the barber told us lives in this one file.
// Change it, save it, and the whole app follows. Start here to make the shop yours.

export type Service = { id: string; name: string; minutes: number; price: number };
export type Hours = { open: string; close: string } | null;

export const shop = {
  name: "The Corner Chair",
  tagline: "Men's barbershop",
  phone: "", // shown when it is too late to cancel online, for example "01 234 567"
  timeZone: "Asia/Beirut",
  currency: "$",

  // Each service takes its own time.
  services: [
    { id: "beard", name: "Beard trim", minutes: 15, price: 5 },
    { id: "cut", name: "Full cut", minutes: 45, price: 12 },
    { id: "cut-beard", name: "Full cut and beard", minutes: 60, price: 15 },
  ] as Service[],

  // One line per day, starting with Sunday. null means closed.
  week: [
    { open: "10:00", close: "16:00" }, // Sunday
    null, // Monday
    { open: "10:00", close: "19:00" }, // Tuesday
    { open: "10:00", close: "19:00" }, // Wednesday
    { open: "10:00", close: "19:00" }, // Thursday
    { open: "10:00", close: "20:00" }, // Friday
    { open: "09:00", close: "20:00" }, // Saturday
  ] as Hours[],

  // Nobody can book during a break.
  breaks: [{ start: "13:00", end: "14:00" }],

  offerEveryMinutes: 15, // offer 10:00, 10:15, 10:30 and so on
  daysAhead: 14, // how far ahead a customer can book
  cancelHoursBefore: 2, // later than this, the customer has to call
};
