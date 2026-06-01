import clsx from "clsx";
export const cn = (...args) => clsx(...args);
export const fmtMoney = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n || 0));
export const fmtDate = (d) => new Date(d).toLocaleDateString();
