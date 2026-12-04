import type { HttpStatusCode, HttpStatusName } from '../types/types.ts';
import { httpStatusCodes, httpStatusNames } from './index.ts';

const rawMap = /* #__PURE__ */ httpStatusCodes.map((code, idx) => [
  code,
  httpStatusNames[idx],
]);

export const codeToNameMapper = /* #__PURE__ */ Object.fromEntries(
  rawMap,
) as Record<HttpStatusCode, HttpStatusName> satisfies Record<
  number,
  string | undefined
>;

export const nameToCodeMapper = /* #__PURE__ */ Object.fromEntries(
  /* #__PURE__ */ rawMap.map(([code, name]) => [name, code]),
) as Record<HttpStatusName, HttpStatusCode> satisfies Record<
  string,
  number | undefined
>;
