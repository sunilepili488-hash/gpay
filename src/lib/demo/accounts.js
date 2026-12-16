// Three demo bank accounts. Balances are fake; the first one follows the live
// demo balance, the other two are fixed so each row shows its own number.
export const ACCOUNTS = [
  {
    id: "-2020",
    last4: "2020",
    type: "Savings account",
    color: "#0B57D0",
    letter: "D",
    live: true,
    balance: 24580.5,
  },
  {
    id: "-5602",
    last4: "5602",
    type: "Savings account",
    color: "#1E8E3E",
    letter: "D",
    balance: 84120,
  },
  {
    id: "-4066",
    last4: "4066",
    type: "Savings account",
    color: "#C5221F",
    letter: "D",
    balance: 12340.75,
  },
];

export function findAccount(last4) {
  return ACCOUNTS.find((account) => account.last4 === String(last4)) || ACCOUNTS[0];
}

export const CREDIT_SCORE = { value: 791, label: "Excellent" };
