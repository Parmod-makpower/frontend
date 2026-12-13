export const fmt = (value) => Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const daysAgoISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
};
export const dateLabel = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" }) : "—";
export const roleOf = (user) => String(user?.role || user?.user_type || "").toUpperCase();
export const isAdmin = (user) => roleOf(user) === "ADMIN" || !!user?.is_superuser;
export const canDispatch = (user) => isAdmin(user) || roleOf(user) === "DIS";
export const canManualMove = (user) => isAdmin(user) || ["AC", "PUR", "RW", "REJ"].includes(roleOf(user));
export const canTransfer = (user) => isAdmin(user) || ["DIS", "AC", "PUR", "RW", "REJ"].includes(roleOf(user));
export const canReport = (user) => isAdmin(user) || roleOf(user) === "CRM";

export function exportRowsToCsv(headers, rows, filename) {
  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
