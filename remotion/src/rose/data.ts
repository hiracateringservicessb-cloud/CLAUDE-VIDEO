export type PaxVariant = "300" | "500" | "1000";
/** Presenter version also has a combined "all packages" cut. */
export type HostVariant = PaxVariant | "all";
export const PAX_ORDER: PaxVariant[] = ["300", "500", "1000"];

export type RoseVariant = {
  pax: string;
  /** Full hook as given in the brief (kept for reference / captions). */
  hook: string;
  tagline: string;
  prices: { rumah: string; khemah: string; dewan: string };
  /** true = figures must be checked against the original price list before posting. */
  priceNeedsReview: boolean;
  fileName: string;
};

export const ROSE_VARIANTS: Record<PaxVariant, RoseVariant> = {
  "300": {
    pax: "300",
    hook: "PAKEJ ROSE 300 PAX — Intim, teratur & serba lengkap.",
    tagline: "Intim, teratur & serba lengkap.",
    prices: { rumah: "RM12,300", khemah: "RM13,800", dewan: "RM14,600" },
    priceNeedsReview: false,
    fileName: "rose-premium-300pax.mp4",
  },
  "500": {
    pax: "500",
    hook: "PAKEJ ROSE 500 PAX — Meriah, elegan & tanpa serabut.",
    tagline: "Meriah, elegan & tanpa serabut.",
    // Order differs from 300/1000 pax (Rumah highest), but confirmed
    // against Hira's official Pakej Rose listing.
    prices: { rumah: "RM16,500", khemah: "RM15,500", dewan: "RM14,500" },
    priceNeedsReview: false,
    fileName: "rose-premium-500pax.mp4",
  },
  "1000": {
    pax: "1000",
    hook: "PAKEJ ROSE 1000 PAX — Kenduri gah, urusan lancar.",
    tagline: "Kenduri gah, urusan lancar.",
    prices: { rumah: "RM19,700", khemah: "RM20,500", dewan: "RM21,200" },
    priceNeedsReview: false,
    fileName: "rose-premium-1000pax.mp4",
  },
};

/** Pseudo-variant for the combined ad (all three packages in one video). */
export const ALL_VARIANT: RoseVariant = {
  pax: "300 · 500 · 1000",
  hook: "PAKEJ ROSE 300 · 500 · 1000 PAX — Satu pakej, tiga saiz kenduri.",
  tagline: "Satu pakej, tiga saiz kenduri.",
  prices: ROSE_VARIANTS["300"].prices,
  priceNeedsReview: false,
  fileName: "rose-premium-semua-pakej.mp4",
};

/** Lowest price across all packages ("harga bermula"). */
export const STARTING_PRICE = "RM12,300";

export const FIXED = {
  brand: "HIRA CATERING",
  menuLabel: "Menu Kenduri Lengkap",
  // As on Hira's Pakej Rose flyer: "Menu majlis" + "Tambahan menu sampingan".
  menuMain: [
    "Nasi Putih",
    "Ayam Goreng Berempah",
    "Daging Gulai Kawah",
    "Sayur Campur",
    "Sambal Belacan",
    "Ulaman",
    "Ikan Masin",
    "Buah Oren & Tembikai",
    "Air Sirap Sejuk & Air Kosong",
  ],
  menuExtraLabel: "Tambahan Menu Sampingan",
  menuExtras: [
    ["Sambal Jawa", "100 pax"],
    ["Bihun Sup", "100 pax"],
  ] as [string, string][],
  pakejLabel: "Semuanya Termasuk",
  pakejItems: ["Pelamin", "Baju L&P", "Andaman", "Fotografi", "PA Sistem & DJ", "Khemah/Dewan"],
  freeLabel: "Percuma",
  freeItems: ["Food Test (Max 5 Pax)", "Air Detox Free Flow", "2 Set Dome", "Pramusaji"],
  phones: ["019-643 9355", "010-228 4430"],
};
