// All Pay data. Fully fake: no bank, no UPI network, no real money.

export const DEMO_USER = {
  name: "User",
  upiId: "demouser@demobank",
  phone: "+91 98765 43210",
  color: "#3F51B5",
};

export const DEMO_BANK = {
  name: "Bank",
  last4: "2020",
  balance: 24580.5,
};

const RAW_CONTACTS = [
  { id: "devilal", name: "Devilal Balaji ice cream", phone: "+91 98450 11223", color: "#3E8E41" },
  { id: "aryan", name: "Aryan", phone: "+91 99001 23456", color: "#3F51B5" },
  { id: "irfan", name: "IRFAN", phone: "+91 99002 34567", color: "#6D4C41" },
  { id: "santosha", name: "Santosha", phone: "+91 99003 45678", color: "#2E7D32" },
  { id: "veeresh", name: "VEERESH SAHU", phone: "+91 99004 56789", color: "#F4511E" },
  { id: "jan", name: "Jan Bahadur", phone: "+91 99005 67890", color: "#FB8C00" },
  { id: "aman", name: "Aman", phone: "+91 99006 78901", color: "#EF6C00" },
  { id: "ravi", name: "Ravi Kumar", phone: "+91 99007 89012", color: "#00897B" },
  { id: "meena", name: "Meena Iyer", phone: "+91 99008 90123", color: "#8E24AA" },
  { id: "kavya", name: "Kavya Reddy", phone: "+91 99009 01234", color: "#D81B60" },
  { id: "suresh", name: "Suresh Patil", phone: "+91 99010 12345", color: "#3949AB" },
  { id: "priya", name: "Priya Nair", phone: "+91 99011 23456", color: "#00838F" },
  { id: "arjun", name: "Arjun Menon", phone: "+91 99012 34567", color: "#558B2F" },
  { id: "rohit", name: "Rohit Verma", phone: "+91 99013 45678", color: "#6D4C41" },
  { id: "neha", name: "Neha Gupta", phone: "+91 99014 56789", color: "#AD1457" },
  { id: "adrian", name: "Adrian Cole", phone: "+91 85845 46858", color: "#1565C0" },
  { id: "james", name: "James Vaccaro", phone: "+91 85845 46859", color: "#00897B" },
  { id: "alice", name: "Alice Morgan", phone: "+91 85845 46860", color: "#5E35B1" },
  { id: "caleb", name: "Caleb Turner", phone: "+91 85845 46861", color: "#C2185B" },
  { id: "claire", name: "Claire Benson", phone: "+91 85845 46862", color: "#2E7D32" },
  { id: "daniel", name: "Daniel Harris", phone: "+91 85845 46863", color: "#EF6C00" },
  { id: "diana", name: "Diana Collin", phone: "+91 85845 46864", color: "#00695C" },
  { id: "gavin", name: "Gavin Brooks", phone: "+91 85845 46865", color: "#3F51B5" },
  { id: "henry", name: "Henry Dalton", phone: "+91 85845 46866", color: "#6D4C41" },
  { id: "hannah", name: "Hannah Reid", phone: "+91 85845 46867", color: "#8E24AA" },
  { id: "kevin", name: "Kevin Parker", phone: "+91 85845 46868", color: "#00838F" },
  { id: "nolan", name: "Nolan Korsgaard", phone: "+91 85845 46858", color: "#00695C" },
  { id: "sanjay", name: "Sanjay Jayprakash Sharma", phone: "+91 85845 46869", color: "#3F51B5" },
  { id: "novelty", name: "Novelty Store", phone: "+91 85845 46870", color: "#3E8E41" },
  { id: "freshmart", name: "Fresh Mart ()", phone: "+91 85845 46871", color: "#00897B" },
  { id: "tpsodl", name: "TP Southern Odisha (TPSODL)", phone: "+91 85845 46872", color: "#1565C0" },
  { id: "gasagency", name: "Gas Agency ()", phone: "+91 85845 46873", color: "#EF6C00" },
  { id: "mom", name: "Mom", phone: "+91 85845 46874", color: "#D81B60" },
];

// Fictional full names shown as the "Banking name" on the pay flow.
const BANKING_NAMES = {
  devilal: "Devilal Balaji",
  aryan: "Aryan Mehta",
  irfan: "Irfan Sheikh",
  santosha: "Santosha Rao",
  veeresh: "Veeresh Sahu",
  jan: "Jan Bahadur Thapa",
  aman: "Aman Gupta",
  ravi: "Ravi Kumar",
  meena: "Meena Iyer",
  kavya: "Kavya Reddy",
  suresh: "Suresh Patil",
  priya: "Priya Nair",
  arjun: "Arjun Menon",
  rohit: "Rohit Verma",
  neha: "Neha Gupta",
  adrian: "Adrian Cole",
  james: "James Vaccaro",
  alice: "Alice Morgan",
  caleb: "Caleb Turner",
  claire: "Claire Benson",
  daniel: "Daniel Harris",
  diana: "Diana Collin",
  gavin: "Gavin Brooks",
  henry: "Henry Dalton",
  hannah: "Hannah Reid",
  kevin: "Kevin Parker",
  nolan: "Nolan Korsgaard",
  sanjay: "Sanjay Jayprakash Sharma",
  novelty: "Novelty Store",
  freshmart: "Fresh Mart",
  tpsodl: "TP Southern Odisha",
  gasagency: "Gas Agency",
  mom: "Marcus Mercer",
};

export const CONTACTS = RAW_CONTACTS.map((contact) => ({
  ...contact,
  fullBankingName: BANKING_NAMES[contact.id] || contact.name,
}));

export const HOME_PEOPLE = ["devilal", "aryan", "irfan", "santosha", "veeresh", "jan", "aman"];
export const HOME_PEOPLE_MORE = ["ravi", "meena", "kavya", "suresh", "priya", "arjun", "rohit", "neha"];
export const RECENT_PEOPLE = ["adrian", "james"];

// The demo clock: the seed data is written around December 2026.
export const DEMO_TODAY = { y: 2026, m: 12, d: 12 };

const BILL_CONTACTS = ["tpsodl", "gasagency"];

const tx = (id, contactId, amount, direction, dateISO, extra = {}) => ({
  id,
  contactId,
  amount,
  direction,
  dateISO,
  status: "Completed",
  title: direction === "in" ? "Received" : "Paid",
  type: BILL_CONTACTS.includes(contactId) ? "bill" : "person",
  note: "",
  ...extra,
});

export const SEED_TRANSACTIONS = [
  // December 2026 – these four match the reference screenshot exactly.
  tx("t1001", "devilal", 100, "out", "2026-12-09T18:42:00+05:30"),
  tx("t1002", "sanjay", 350, "in", "2026-12-09T11:05:00+05:30"),
  tx("t1003", "novelty", 20, "out", "2026-12-07T09:12:00+05:30"),
  tx("t1004", "tpsodl", 84, "out", "2026-12-05T20:15:00+05:30", { title: "Bill payment" }),

  // November 2026
  tx("t1005", "devilal", 100, "out", "2026-11-28T19:30:00+05:30"),
  tx("t1006", "hannah", 500, "in", "2026-11-26T13:10:00+05:30"),
  tx("t1007", "aman", 350, "out", "2026-11-23T21:05:00+05:30"),
  tx("t1008", "nolan", 3000, "out", "2026-11-21T20:24:00+05:30"),
  tx("t1009", "novelty", 45, "out", "2026-11-19T08:50:00+05:30"),
  tx("t1010", "mom", 1000, "out", "2026-11-17T18:26:00+05:30"),
  tx("t1011", "nolan", 3000, "in", "2026-11-16T21:40:00+05:30"),
  tx("t1012", "alice", 250, "in", "2026-11-12T10:15:00+05:30"),
  tx("t1013", "freshmart", 640, "out", "2026-11-09T19:05:00+05:30", { title: "Groceries" }),
  tx("t1014", "adrian", 120, "out", "2026-11-05T08:40:00+05:30"),
  tx("t1015", "kavya", 899, "out", "2026-11-03T21:10:00+05:30"),
  tx("t1016", "priya", 45, "in", "2026-11-02T12:00:00+05:30"),

  // October 2026
  tx("t1017", "aryan", 450, "out", "2026-10-28T18:20:00+05:30"),
  tx("t1018", "claire", 1200, "in", "2026-10-24T16:45:00+05:30"),
  tx("t1019", "tpsodl", 1560, "out", "2026-10-20T21:00:00+05:30", { title: "Bill payment" }),
  tx("t1020", "devilal", 60, "out", "2026-10-15T20:10:00+05:30"),
  tx("t1021", "daniel", 300, "out", "2026-10-11T11:30:00+05:30"),
  tx("t1022", "meena", 90, "in", "2026-10-08T09:25:00+05:30"),
  tx("t1023", "irfan", 220, "out", "2026-10-03T22:05:00+05:30"),

  // September 2026
  tx("t1024", "veeresh", 500, "out", "2026-09-29T19:15:00+05:30"),
  tx("t1025", "santosha", 150, "in", "2026-09-25T14:40:00+05:30"),
  tx("t1026", "gasagency", 1100, "out", "2026-09-21T10:05:00+05:30", { title: "Bill payment" }),
  tx("t1027", "aryan", 75, "out", "2026-09-17T17:20:00+05:30"),
  tx("t1028", "nolan", 3000, "out", "2026-09-12T20:00:00+05:30"),
  tx("t1029", "henry", 260, "in", "2026-09-06T12:15:00+05:30"),
  tx("t1030", "jan", 40, "out", "2026-09-02T08:35:00+05:30"),
];

export const SEED_MESSAGES = [
  {
    id: "m1",
    contactId: "nolan",
    text: "Sent this month's rent, please check.",
    dateISO: "2026-11-21T20:26:00+05:30",
  },
  {
    id: "m2",
    contactId: "nolan",
    text: "Got it, thank you!",
    dateISO: "2026-11-21T20:31:00+05:30",
  },
];

// Bar chart data for the transactions insight card (Jul → Dec).
export const SPEND_BARS = [
  { label: "Jul", value: 18, navy: false },
  { label: "Aug", value: 40, navy: false },
  { label: "Sept", value: 44, navy: false },
  { label: "Oct", value: 62, navy: false },
  { label: "Nov", value: 84, navy: false },
  { label: "Dec", value: 20, navy: true },
];
