export const fmt = (value) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const todayISO = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export const dateLabel = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "2-digit",
      })
    : "—";

export const roleOf = (user) =>
  String(user?.role || user?.user_type || "").toUpperCase();
