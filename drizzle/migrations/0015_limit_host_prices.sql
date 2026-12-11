CREATE OR REPLACE FUNCTION public.validar_precio_hora() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v numeric;
BEGIN
  IF TG_TABLE_NAME = 'profesor_detalles' THEN v := NEW.precio_hora; ELSE v := NEW.precio_hora_ensayo; END IF;
  IF v IS NOT NULL AND (v < 1 OR v > 300 OR v <> round(v, 2)) THEN
    RAISE EXCEPTION 'El precio por hora debe estar entre 1 y 300 euros';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validar_precio_profesor BEFORE INSERT OR UPDATE ON public.profesor_detalles FOR EACH ROW EXECUTE FUNCTION public.validar_precio_hora();
CREATE TRIGGER validar_precio_local BEFORE INSERT OR UPDATE ON public.local_detalles FOR EACH ROW EXECUTE FUNCTION public.validar_precio_hora();