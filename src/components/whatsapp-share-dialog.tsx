import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Check, MessageCircle, Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { copyToClipboard, whatsappUrl } from "@/lib/whatsapp";
import { canShareDocument, downloadDocumentFile } from "@/lib/document-share";

export interface WhatsappSharePayload {
  phone: string;
  message: string;
  title?: string;
  country?: string | null;
  prepareFile?: () => Promise<File>;
}

export function WhatsappShareDialog({
  payload,
  onOpenChange,
}: {
  payload: WhatsappSharePayload | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [fileError, setFileError] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (payload) {
      setPhone(payload.phone);
      setMessage(payload.message);
      setCopied(false);
    }
    setFile(null);
    setFileError(false);
    let active = true;
    if (payload?.prepareFile) {
      setPreparing(true);
      payload.prepareFile().then((ready) => {
        if (active) setFile(ready);
      }).catch(() => {
        if (active) setFileError(true);
      }).finally(() => {
        if (active) setPreparing(false);
      });
    } else setPreparing(false);
    return () => { active = false; };
  }, [payload]);

  const handleShareFile = async () => {
    if (!file || !canShareDocument(file)) return;
    setSharing(true);
    try {
      // Call immediately from this click: iOS requires transient user activation.
      await navigator.share({ files: [file], text: message });
      onOpenChange(false);
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        toast.error("Partage indisponible. Téléchargez le PDF puis joignez-le dans WhatsApp.");
      }
    } finally { setSharing(false); }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(message);
    if (ok) {
      setCopied(true);
      toast.success("Message copié");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Copie impossible sur cet appareil");
    }
  };

  const handleSend = () => {
    window.open(whatsappUrl(phone, message, payload?.country), "_blank", "noopener");
    onOpenChange(false);
  };

  return (
    <Dialog open={!!payload} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{payload?.title ?? "Envoyer sur WhatsApp"}</DialogTitle>
          <DialogDescription>
            {file && canShareDocument(file)
              ? "Partagez le PDF et choisissez WhatsApp dans le menu de votre téléphone. Le destinataire et l’envoi restent à confirmer."
              : "Téléchargez le PDF ici, puis ouvrez WhatsApp et joignez le document au message."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {payload?.prepareFile && <div className="space-y-2 border-b pb-4">
            {preparing && <p role="status" className="text-sm text-muted-foreground">Préparation du PDF…</p>}
            {fileError && <p role="alert" className="text-sm text-destructive">Le PDF n’a pas pu être préparé. Fermez cette fenêtre puis réessayez.</p>}
            {file && <div className="flex flex-wrap gap-2">
              {canShareDocument(file) && <Button className="min-h-11" onClick={handleShareFile} disabled={sharing}>
                <Share2 className="size-4" /> {sharing ? "Partage…" : "Partager le PDF"}
              </Button>}
              <Button variant="outline" className="min-h-11" onClick={() => downloadDocumentFile(file)}>
                <Download className="size-4" /> Télécharger le PDF
              </Button>
            </div>}
          </div>}
          <div>
            <Label htmlFor="share-phone" className="text-xs">Numéro WhatsApp</Label>
            <Input
              id="share-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex. +221 77 123 45 67"
              inputMode="tel"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Le pays du client sert à compléter un numéro local. Un numéro commençant par + est conservé tel quel.
            </p>
            {!phone.trim() && (
              <p className="mt-1 text-xs text-muted-foreground">
                Sans numéro, WhatsApp vous laissera choisir le destinataire.
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="share-message" className="text-xs">Message</Label>
            <Textarea id="share-message" rows={7} value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" className="min-h-11" onClick={handleCopy}>
            {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
            Copier le message
          </Button>
          <Button className="min-h-11" onClick={handleSend}>
            <MessageCircle className="mr-1 h-4 w-4" /> Ouvrir WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
