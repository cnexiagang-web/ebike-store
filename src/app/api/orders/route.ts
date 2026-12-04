import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Denne eldre bestillingsruten er deaktivert. Vennligst fullfør sikker nettbetaling via /checkout.",
    },
    { status: 410 }
  );
}
