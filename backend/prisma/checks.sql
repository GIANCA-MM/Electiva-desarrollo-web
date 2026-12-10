-- Restricciones CHECK que Prisma no puede expresar en schema.prisma.
-- Es idempotente: se puede ejecutar varias veces (npm run db:checks).
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_projects_fechas') THEN
    ALTER TABLE projects ADD CONSTRAINT chk_projects_fechas CHECK (fecha_fin >= fecha_inicio);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_tasks_fechas') THEN
    ALTER TABLE tasks ADD CONSTRAINT chk_tasks_fechas CHECK (fecha_limite >= fecha_creacion);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_tasks_titulo') THEN
    ALTER TABLE tasks ADD CONSTRAINT chk_tasks_titulo CHECK (char_length(btrim(titulo)) >= 3);
  END IF;
END $$;
