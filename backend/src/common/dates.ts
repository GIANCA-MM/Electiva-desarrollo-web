const dos = (n: number) => String(n).padStart(2, '0');

// Fecha de hoy (hora local del servidor) como 'YYYY-MM-DD'.
export const hoyISO = () => {
  const n = new Date();
  return `${n.getFullYear()}-${dos(n.getMonth() + 1)}-${dos(n.getDate())}`;
};

export const aFecha = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

// Comprueba formato y que la fecha exista en el calendario (rechaza 2026-02-31).
export const fechaValida = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = aFecha(iso);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
};
