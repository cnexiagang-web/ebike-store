"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

const FAQ_ITEMS = [
  {
    q: "Er alle el-syklene lovlige på offentlig vei i Norge?",
    a: "Ja. Samtlige modeller oppfyller norske og europeiske krav (EN 15194) med 250W nominell motoreffekt og elektrisk pedalassistanse opptil 25 km/t. De kan brukes fritt på offentlig vei og sykkelsti uten registrering eller førerkort.",
  },
  {
    q: "Hvordan fungerer Kontant ved levering (COD)?",
    a: `Du legger inn bestillingen helt uten å oppgi kortinformasjon på nett. Du mottar ordrebekreftelse på e-post med ditt ordrenummer, og betaler totalbeløpet i NOK først når sykkelen leveres (${STORE_CONFIG.payment.codFee} kr i oppkravsgebyr og ${STORE_CONFIG.shipping.shippingRate} kr i frakt).`,
  },
  {
    q: "Hvor mye montering kreves når sykkelen kommer frem?",
    a: "Alle el-sykler leveres 85–90 % ferdigmontert i forsterket transporteske. Normalt fester du kun forhjul, styre, pedaler og sete med verktøysettet som følger med. Norsk bruksanvisning ligger i esken.",
  },
  {
    q: "Hva skjer hvis jeg angrer eller ønsker å returnere sykkelen?",
    a: `Du har ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og 0 kr i returgebyr. Send oss en e-post på ${STORE_CONFIG.supportEmail} med ordrenummeret ditt. Ved retur av COD-bestillinger tilbakebetaler vi via bankoverføring innen ${STORE_CONFIG.returns.refundProcessingDays} virkedager etter mottak.`,
  },
  {
    q: "Hvordan tåler batteriet norsk vær og kulde?",
    a: "Alle våre modeller har avtakbare eller beskyttede litium-ion-batterier. For best levetid anbefaler vi å ta med batteriet inn for lading i romtemperatur om vinteren, og unngå å lagre batteriet helt utladet.",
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
