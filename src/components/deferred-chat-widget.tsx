import { lazy, Suspense, useState } from "react";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

const ChatWidget = lazy(() => import("./ai-chat-widget").then((module) => ({ default: module.AiChatWidget })));

export function DeferredChatWidget({ elevated = false }: { elevated?: boolean }) {
  const [activated, setActivated] = useState(false);
  const launcher = (
    <Button
      onClick={() => setActivated(true)}
      disabled={activated}
      aria-label="Ouvrir l'assistant en ligne"
      aria-busy={activated}
      className={`fixed right-5 z-40 min-h-11 gap-2 rounded-full px-4 py-3 shadow-lg ${elevated ? "bottom-24 lg:bottom-5" : "bottom-5"}`}
    >
      <MessagesSquare className="h-5 w-5" />
      <span className="hidden sm:inline">{activated ? "Chargement…" : "Assistant en ligne"}</span>
    </Button>
  );
  return activated ? <Suspense fallback={launcher}><ChatWidget initialOpen elevated={elevated} /></Suspense> : launcher;
}