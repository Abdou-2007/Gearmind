// Map lowercase brand name -> logo path in /public/logos.
// Extend as needed; falls back to a generic car icon logo.
const BRAND_LOGOS: Record<string, string> = {
  toyota: "/logos/toyota.svg",
  honda: "/logos/honda.svg",
  bmw: "/logos/bmw.svg",
  "mercedes-benz": "/logos/mercedes-benz.svg",
  audi: "/logos/audi.svg",
  ford: "/logos/ford.svg",
  volkswagen: "/logos/volkswagen.svg",
  hyundai: "/logos/hyundai.svg",
  kia: "/logos/kia.svg",
  nissan: "/logos/nissan.svg",
};

export function getBrandLogo(brand: string): string {
  return BRAND_LOGOS[brand.trim().toLowerCase()] ?? "/logos/default.svg";
}
