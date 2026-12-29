// Emergency numbers for medical help. The country is guessed from the device's
// time zone, so no location or IP address is ever sent anywhere.
// Ambulance numbers are used where a country has separate ones.
export const COUNTRIES = {
  US: ["United States", "911"], CA: ["Canada", "911"], MX: ["Mexico", "911"],
  GB: ["United Kingdom", "999"], IN: ["India", "112"], AU: ["Australia", "000"],
  NZ: ["New Zealand", "111"], ZA: ["South Africa", "10177"], FR: ["France", "112"],
  DE: ["Germany", "112"], ES: ["Spain", "112"], MY: ["Malaysia", "999"],
  PH: ["Philippines", "911"], SG: ["Singapore", "995"], JP: ["Japan", "119"],
  CN: ["China", "120"], BR: ["Brazil", "192"], TH: ["Thailand", "1669"],
  ID: ["Indonesia", "119"], NG: ["Nigeria", "112"], KE: ["Kenya", "999"],
  AE: ["United Arab Emirates", "998"], SA: ["Saudi Arabia", "997"],
};

const ZONES = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB",
  "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Madrid": "ES",
  "Asia/Kuala_Lumpur": "MY", "Asia/Manila": "PH", "Asia/Singapore": "SG",
  "Asia/Tokyo": "JP", "Asia/Shanghai": "CN", "Asia/Bangkok": "TH",
  "Asia/Jakarta": "ID", "Africa/Lagos": "NG", "Africa/Nairobi": "KE",
  "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Africa/Johannesburg": "ZA",
  "Pacific/Auckland": "NZ", "America/Sao_Paulo": "BR",
  "America/Mexico_City": "MX", "America/Toronto": "CA", "America/Vancouver": "CA",
  "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA",
};
const US_ZONES = /^(US\/|America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Juneau)|Pacific\/Honolulu)/;

export function guessCountry(zone) {
  const z = zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  if (US_ZONES.test(z)) return "US";
  if (z.startsWith("Australia/")) return "AU";
  return ZONES[z] || "";
}
