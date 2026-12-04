"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

const FAQ_ITEMS = [
  {
    q: "Hvordan fungerer Kontant ved levering (COD)?",
    a: `Du legger inn bestillingen helt uten å oppgi kortinformasjon på nett. Du mottar ordrebekreftelse på e-post med ditt ordrenummer, og betaler totalbeløpet i NOK først når varene leveres (${STORE_CONFIG.payment.codFee} kr i oppkravsgebyr og ${STORE_CONFIG.shipping.shippingRate} kr i frakt).`,
  },
  {
    q: "Hvordan leveres hvitevarer og større produkter?",
    a: "Mindre produkter sendes som sporet pakke til utleveringssted eller dør. Større hvitevarer som kjøleskap, side-by-side og mobile klimaanlegg leveres gratis som stykkgods til fortauskant eller avtalt leveringspunkt. Transportøren kontakter deg på forhånd for å avtale tidspunkt.",
  },
  {
    q: "Passer alle elektriske produkter til norsk strømnett?",
    a: "Ja. Alle hvitevarer, kjøkkenmaskiner, støvsugere, klimaanlegg og elektronikk er CE-merket europeiske modeller tilpasset standard norsk 230V / 50Hz stikkontakt.",
  },
  {
    q: "Hva skjer hvis jeg angrer eller ønsker å returnere en vare?",
    a: `Du har ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og 0 kr i returgebyr. Send oss en e-post på ${STORE_CONFIG.supportEmail} med ordrenummeret ditt. Ved retur av COD-bestillinger tilbakebetaler vi via bankoverføring innen ${STORE_CONFIG.returns.refundProcessingDays} virkedager etter mottak.`,
  },
  {
    q: "Hvilken garanti og reklamasjonsrett får jeg?",
    a: "Alle produkter selges som helt nye i originalemballasje med 2 års garanti og full norsk forbrukerreklamasjonsrett (opptil 5 år etter forbrukerkjøpsloven på varer ment å vare vesentlig lenger enn 2 år).",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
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
              <span className="text-sm font-semibold text-slate-900 sm:text-base">
                {item.q}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-emerald-600" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
