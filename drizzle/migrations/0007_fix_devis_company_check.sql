CREATE OR REPLACE FUNCTION public.check_document_same_entreprise()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = NEW.client_id AND c.entreprise_id = NEW.entreprise_id
  ) THEN
    RAISE EXCEPTION 'Client introuvable pour cette entreprise' USING ERRCODE = 'check_violation';
  END IF;

  IF TG_TABLE_NAME = 'factures' THEN
    IF NEW.devis_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.devis d
      WHERE d.id = NEW.devis_id AND d.entreprise_id = NEW.entreprise_id
    ) THEN
      RAISE EXCEPTION 'Devis introuvable pour cette entreprise' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.check_document_same_entreprise() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_document_same_entreprise() TO service_role;