"use client";

import { useState } from "react";
import Link from "next/link";
import { BatteryCharging, Calculator, Compass, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/config/store";

const TERRAIN_FACTOR = {
  flat: { label: "Flat by / kyst", multiplier: 1.0 },
  hilly: { label: "Variert / kupert", multiplier: 0.82 },
  steep: { label: "Mye motbakke / terreng", multiplier: 0.68 },
} as const;

type TerrainKey = keyof typeof TERRAIN_FACTOR;

function parseBaseRangeKm(rangeText: string): number {
  const match = rangeText.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (match) {
    const low = Number(match[1]);
    const high = Number(match[2]);
    if (!Number.isNaN(low) && !Number.isNaN(high)) {
      return Math.round((low + high) / 2);
    }
  }
  const single = rangeText.match(/(\d+)/);
  return single ? Number(single[1]) : 85;
}

export function RangeCalculator() {
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id);
  const [dailyKm, setDailyKm] = useState(14);
  const [terrain, setTerrain] = useState<TerrainKey>("hilly");

  const product = PRODUCTS.find((p) => p.id === selectedId) || PRODUCTS[0];
  const baseRange = parseBaseRangeKm(product.specs.range);
  const estimatedRange = Math.round(
    baseRange * TERRAIN_FACTOR[terrain].multiplier
  );
  const daysPerCharge = Math.max(1, Math.floor(estimatedRange / dailyKm));
  // Approx 2.5 NOK/km saved vs car commuting (fuel + toll/parking) across 20 workdays/month
  const monthlySavingsNok = Math.round(dailyKm * 20 * 2.5);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="space-y-6 p-6 sm:p-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Calculator className="h-3.5 w-3.5" />
            Rekkevidde- og sparekalkulator
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Hvor langt kommer du på én lading?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Velg modell, daglig sykkeldistanse og terrengtype for et realistisk
              estimat for norske forhold.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="calc-model"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Velg el-sykkel ({PRODUCTS.length} modeller)
              </label>
              <select
                id="calc-model"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({formatPrice(p.price)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="calc-km"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Daglig distanse (tur-retur)
                </label>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-bold text-slate-900">
                  {dailyKm} km / dag
                </span>
              </div>
              <input
                id="calc-km"
                type="range"
                min={4}
                max={60}
                step={2}
                value={dailyKm}
                onChange={(e) => setDailyKm(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-400">
                <span>4 km</span>
                <span>30 km</span>
                <span>60 km</span>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Terrengtype
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  Object.entries(TERRAIN_FACTOR) as Array<
                    [TerrainKey, { label: string; multiplier: number }]
                  >
                ).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTerrain(key)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                      terrain === key
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Result panel */}
        <div className="flex flex-col justify-between bg-slate-950 p-6 text-white sm:p-8 lg:col-span-5">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <img
                src={product.images.primary}
                alt={product.title}
                className="h-14 w-20 rounded-lg bg-white object-contain p-1 ring-1 ring-white/15"
              />
              <div>
                <p className="text-xs text-emerald-400">{product.color}</p>
                <p className="text-sm font-semibold text-white">
                  {product.title}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Compass className="h-3.5 w-3.5 text-emerald-400" />
                  Estimert rekkevidde
                </div>
                <p className="mt-2 text-2xl font-bold text-white">
                  ~{estimatedRange} km
                </p>
                <p className="mt-0.5 text-xs text-slate-400">per full lading</p>
              </div>

              <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                  Dager per lading
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-400">
                  {daysPerCharge} {daysPerCharge === 1 ? "dag" : "dager"}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  ved {dailyKm} km/dag
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="text-xs font-medium text-emerald-300">
                Estimert besparelse mot bilpendling
              </p>
              <p className="mt-1 text-xl font-bold text-white">
                ca. {formatPrice(monthlySavingsNok)} / mnd
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Basert på 20 pendlingsdager per måned (drivstoff, bom og
                parkering).
              </p>
            </div>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            Se {product.title.replace("E-Bike ", "")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
