"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

const FAQ_ITEMS = [
  {
    q: "Hvilke betalingsmåter godtar dere?",
    a: "Vi tilbyr kontant betaling ved levering (oppkrav). Du betaler ingenting på nett – hele beløpet betales kontant til sjåføren når bordet leveres. 0 kr i gebyr.",
  },
  {
    q: "Hvordan leveres bordene?",
    a: "Alle bord er på lager i Norge, og frakt er gratis (0 kr) i hele Fastlands-Norge. Bordene leveres flatpakket i solid emballasje med verktøy og monteringsanvisning. Større bord sendes som stykkgods/hjemlevering med sporingsnummer, og transportøren varsler deg på forhånd.",
  },
  {
    q: "Er bordene vanskelige å montere?",
    a: "Nei. Alle bord leveres med nødvendig verktøy og en trinnvis monteringsanvisning. De fleste bord monteres av én til to personer. Elektriske hev/senk-bord kobles til en vanlig 230 V stikkontakt.",
  },
  {
    q: "Hva skjer hvis jeg angrer eller ønsker å returnere en vare?",
    a: `Du har ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og 0 kr i returgebyr. Send oss en e-post på ${STORE_CONFIG.supportEmail} med ordrenummeret ditt. Når returen er mottatt og kontrollert, tilbakebetaler vi hele beløpet via ${STORE_CONFIG.returns.refundMethod} innen ${STORE_CONFIG.returns.refundProcessingDays} virkedager.`,
  },
  {
    q: "Hvilken garanti og reklamasjonsrett får jeg?",
    a: "Alle produkter selges som helt nye i originalemballasje med 2 års garanti og full norsk forbrukerreklamasjonsrett (opptil 5 år etter forbrukerkjøpsloven på varer ment å vare vesentlig lenger enn 2 år).",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-sf-border rounded-2xl border border-sf-border bg-sf-surface">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="p-5 sm:px-6">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="text-sm font-semibold text-sf-ink sm:text-base">
                {item.q}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-sf-muted transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-sf-accent-text" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-3 text-sm leading-relaxed text-sf-muted">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
