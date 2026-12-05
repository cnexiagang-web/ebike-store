"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

const FAQ_ITEMS = [
  {
    q: "Hvilke betalingsmåter godtar dere?",
    a: "Vi tilbyr sikker og kryptert nettbetaling via Stripe med Visa, Mastercard, Apple Pay og Google Pay (0 kr i betalingsgebyr). Alle betalinger er beskyttet med TLS/SSL-kryptering og 3D Secure. Vi lagrer aldri kortinformasjonen din.",
  },
  {
    q: "Hvordan leveres hvitevarer og større produkter?",
    a: "Frakt er gratis (0 kr) i hele Fastlands-Norge. Mindre produkter sendes som sporet pakke til utleveringssted eller dør. Større hvitevarer som kjøleskap, side-by-side og mobile klimaanlegg leveres gratis som stykkgods til fortauskant eller avtalt leveringspunkt. Transportøren kontakter deg på forhånd for å avtale tidspunkt.",
  },
  {
    q: "Passer alle elektriske produkter til norsk strømnett?",
    a: "Ja. Alle hvitevarer, kjøkkenmaskiner, støvsugere, klimaanlegg og elektronikk er CE-merket europeiske modeller tilpasset standard norsk 230V / 50Hz stikkontakt.",
  },
  {
    q: "Hva skjer hvis jeg angrer eller ønsker å returnere en vare?",
    a: `Du har ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og 0 kr i returgebyr. Send oss en e-post på ${STORE_CONFIG.supportEmail} med ordrenummeret ditt. Når returen er mottatt og kontrollert, tilbakebetaler vi hele beløpet til din opprinnelige betalingsmåte innen ${STORE_CONFIG.returns.refundProcessingDays} virkedager.`,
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
