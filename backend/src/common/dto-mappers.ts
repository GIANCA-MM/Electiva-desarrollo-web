// Prisma devuelve las columnas DATE como Date; el frontend espera 'YYYY-MM-DD'.
export const fechaISO = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

export const toProjectDto = (p: any) => ({
  ...p,
  fecha_inicio: fechaISO(p.fecha_inicio),
  fecha_fin: fechaISO(p.fecha_fin),
});

export const toTaskDto = (t: any) => ({
  ...t,
  fecha_creacion: fechaISO(t.fecha_creacion),
  fecha_limite: fechaISO(t.fecha_limite),
});
