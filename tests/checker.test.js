import test from "node:test";
import assert from "node:assert/strict";
import { checkIdentifier, checkLines, STATES, COMPANY_TYPES } from "../src/checker.js";

const year = 2026;
const check = (value) => checkIdentifier(value, year);

test("decodes the assignment example", () => {
  const result = check("L17110MH1973PLC019786");
  assert.equal(result.valid, true);
  assert.equal(result.kind, "Company");
  assert.equal(result.listing, "Listed");
  assert.equal(result.state, "Maharashtra");
  assert.equal(result.year, 1973);
  assert.equal(result.type, "Public limited");
  assert.equal(result.code, "17110");
  assert.equal(result.registration, "019786");
});
test("normalizes case and surrounding whitespace", () => {
  assert.equal(check("  u74999ka2021ptc123456  ").state, "Karnataka");
  assert.equal(check(" aaa-1234 ").kind, "LLP");
});
test("LLP does not invent company metadata", () => {
  const result = check("AAA-1234");
  assert.equal(result.valid, true);
  for (const key of ["listing", "state", "year"]) assert.equal(result[key], null);
});
test("reports the specific malformed field", () => {
  const cases = [
    ["X17110MH1973PLC019786", /first character/],
    ["L17A10MH1973PLC019786", /industry code/],
    ["L17110M11973PLC019786", /state code.*letters/],
    ["L17110ZZ1973PLC019786", /Unrecognized state/],
    ["L17110MH19A3PLC019786", /year.*4 digits/],
    ["L17110MH2099PLC019786", /year must be between/],
    ["L17110MH1973P1C019786", /company type.*letters/],
    ["L17110MH1973ZZZ019786", /Unrecognized company type/],
    ["L17110MH1973PLC01978X", /registration number/],
    ["L17110MH1973PLC", /CIN must be 21/],
    ["AA1-1234", /begin with 3 letters/],
    ["AAA_1234", /hyphen/],
    ["AAA-12X4", /final 4/],
    ["AAA-123", /8 characters/]
  ];
  for (const [value, error] of cases) {
    const result = check(value);
    assert.equal(result.valid, false, value);
    assert.match(result.error, error, value);
  }
});
test("recognizes configured state and company type codes", () => {
  for (const state of Object.keys(STATES)) {
    for (const type of Object.keys(COMPANY_TYPES)) {
      assert.equal(check(`U12345${state}2020${type}123456`).valid, true);
    }
  }
});
test("handles blanks, original line numbers, and Windows newlines", () => {
  assert.deepEqual(checkLines(" \r\nAAA-1234\r\n\r\nwrong", year).map(x => [x.line, x.valid]),
    [[2, true], [4, false]]);
  assert.deepEqual(checkLines("  \n "), []);
  assert.equal(check("").valid, false);
});
