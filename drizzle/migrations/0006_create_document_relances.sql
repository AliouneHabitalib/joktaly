CREATE TABLE public.document_relances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entreprise_id uuid NOT NULL REFERENCES public.entreprises(id) ON DELETE CASCADE,
  devis_id uuid REFERENCES public.devis(id) ON DELETE CASCADE,
  facture_id uuid REFERENCES public.factures(id) ON DELETE CASCADE,
  date_relance date NOT NULL DEFAULT current_date,
  canal text NOT NULL DEFAULT 'autre' CHECK (canal IN ('whatsapp', 'email', 'telephone', 'autre')),
  note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT document_relances_one_document CHECK (
    (devis_id IS NOT NULL AND facture_id IS NULL)
    OR (devis_id IS NULL AND facture_id IS NOT NULL)
  )
);

REVOKE ALL ON public.document_relances FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.document_relances TO authenticated;
GRANT ALL ON public.document_relances TO service_role;

ALTER TABLE public.document_relances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their company relances"
ON public.document_relances FOR SELECT TO authenticated
USING (
  entreprise_id IN (
    SELECT id FROM public.entreprises WHERE user_id = (select auth.uid())
  )
);

CREATE POLICY "Users can record their company relances"
ON public.document_relances FOR INSERT TO authenticated
WITH CHECK (
  entreprise_id IN (
    SELECT id FROM public.entreprises WHERE user_id = (select auth.uid())
  )
  AND (
    (
      devis_id IS NOT NULL AND facture_id IS NULL
      AND EXISTS (
        SELECT 1 FROM public.devis
        WHERE id = devis_id AND entreprise_id = document_relances.entreprise_id
      )
    )
    OR (
      facture_id IS NOT NULL AND devis_id IS NULL
      AND EXISTS (
        SELECT 1 FROM public.factures
        WHERE id = facture_id AND entreprise_id = document_relances.entreprise_id
      )
    )
  )
);

CREATE INDEX document_relances_entreprise_date_idx
ON public.document_relances (entreprise_id, date_relance DESC);
CREATE INDEX document_relances_devis_idx ON public.document_relances (devis_id);
CREATE INDEX document_relances_facture_idx ON public.document_relances (facture_id);