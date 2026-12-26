// Format checks only. No MCA registry lookup is performed.
export const STATES = Object.freeze({
  AN: "Andaman and Nicobar Islands", AP: "Andhra Pradesh", AR: "Arunachal Pradesh",
  AS: "Assam", BR: "Bihar", CH: "Chandigarh", CG: "Chhattisgarh",
  DD: "Daman and Diu (legacy)", DL: "Delhi", DN: "Dadra and Nagar Haveli (legacy)",
  DH: "Dadra and Nagar Haveli and Daman and Diu", GA: "Goa", GJ: "Gujarat",
  HP: "Himachal Pradesh", HR: "Haryana", JH: "Jharkhand", JK: "Jammu and Kashmir",
  KA: "Karnataka", KL: "Kerala", LA: "Ladakh", LD: "Lakshadweep", MH: "Maharashtra",
  ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh", MZ: "Mizoram",
  NL: "Nagaland", OD: "Odisha", OR: "Odisha (legacy)", PB: "Punjab", PY: "Puducherry",
  RJ: "Rajasthan", SK: "Sikkim", TG: "Telangana", TS: "Telangana",
  TN: "Tamil Nadu", TR: "Tripura", UP: "Uttar Pradesh", UK: "Uttarakhand",
  UA: "Uttarakhand", WB: "West Bengal", UT: "Uttarakhand"
});

export const COMPANY_TYPES = Object.freeze({
  PLC: "Public limited", PTC: "Private limited", OPC: "One Person Company",
  NPL: "Not-for-profit", GOI: "Central government company", SGC: "State government company",
  FLC: "Foreign public limited", FTC: "Foreign private limited",
  GAP: "Public guarantee association", GAT: "Private guarantee association",
  ULL: "Public unlimited", ULT: "Private unlimited"
});

const own = (obj, key) => Object.hasOwn(obj, key);

export function checkIdentifier(raw, currentYear = new Date().getFullYear()) {
  const value = String(raw ?? "").trim().toUpperCase();
  const base = { value, valid: false, kind: null };
  const fail = (error) => ({ ...base, error });
  if (!value) return fail("No identifier entered.");

  // The hyphen is part of the displayed LLPIN format.
  if (/^[A-Z]{3}-\d{4}$/.test(value)) {
    return { value, valid: true, kind: "LLP", listing: null, state: null,
      year: null, type: "Limited liability partnership", code: null };
  }
  if (value.length <= 10 || value.includes("-")) {
    base.kind = "LLP";
    if (value.length !== 8) return fail("LLPIN must have 8 characters, including the hyphen (e.g. AAA-1234).");
    if (!/^[A-Z]{3}/.test(value)) return fail("LLPIN must begin with 3 letters.");
    if (value[3] !== "-") return fail("LLPIN needs a hyphen after the first 3 letters.");
    return fail("The final 4 LLPIN characters must be digits.");
  }
  base.kind = "Company";
  if (value.length !== 21) return fail(`CIN must be 21 characters; this entry has ${value.length}.`);
  if (!/^[LU]$/.test(value[0])) return fail("The first character must be L (listed) or U (unlisted).");
  if (!/^\d{5}$/.test(value.slice(1, 6))) return fail("The industry code (positions 2–6) must contain 5 digits.");
  const stateCode = value.slice(6, 8);
  if (!/^[A-Z]{2}$/.test(stateCode)) return fail("The state code (positions 7–8) must contain 2 letters.");
  if (!own(STATES, stateCode)) return fail(`Unrecognized state code: ${stateCode}.`);
  const yearText = value.slice(8, 12);
  if (!/^\d{4}$/.test(yearText)) return fail("The incorporation year (positions 9–12) must contain 4 digits.");
  const year = Number(yearText);
  if (year < 1800 || year > currentYear) return fail(`The incorporation year must be between 1800 and ${currentYear}.`);
  const typeCode = value.slice(12, 15);
  if (!/^[A-Z]{3}$/.test(typeCode)) return fail("The company type (positions 13–15) must contain 3 letters.");
  if (!own(COMPANY_TYPES, typeCode)) return fail(`Unrecognized company type code: ${typeCode}.`);
  if (!/^\d{6}$/.test(value.slice(15))) return fail("The registration number (positions 16–21) must contain 6 digits.");
  return { value, valid: true, kind: "Company", listing: value[0] === "L" ? "Listed" : "Unlisted",
    state: STATES[stateCode], stateCode, year, type: COMPANY_TYPES[typeCode], typeCode,
    code: value.slice(1, 6), registration: value.slice(15) };
}

export function checkLines(input, currentYear = new Date().getFullYear()) {
  return String(input ?? "").split(/\r?\n/).flatMap((line, index) =>
    line.trim() ? [{ ...checkIdentifier(line, currentYear), line: index + 1 }] : []
  );
}
