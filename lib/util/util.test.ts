import { describe, expect, it } from 'vitest';
import {
  getDescription,
  getReasonphrase,
  getStatusCode,
  getStatusInfo,
  hasContent,
  isClientError,
  isError,
  isInformational,
  isInformationalOrSuccess,
  isOk,
  isRedirect,
  isServerError,
  isSuccess,
  isValid,
} from '../http-code-util.ts';

describe('checks', () => {
  it('classifies by range', () => {
    expect(isInformational(100)).toBe(true);
    expect(isSuccess(204)).toBe(true);
    expect(isSuccess(300)).toBe(false);
    expect(isRedirect(301)).toBe(true);
    expect(isClientError(404)).toBe(true);
    expect(isServerError(503)).toBe(true);
    expect(isOk(200)).toBe(true);
    expect(isOk(201)).toBe(false);
  });

  it('combines ranges', () => {
    expect(isError(404)).toBe(true);
    expect(isError(500)).toBe(true);
    expect(isError(200)).toBe(false);
    expect(isInformationalOrSuccess(101)).toBe(true);
    expect(isInformationalOrSuccess(302)).toBe(false);
  });

  it('hasContent excludes 204, 205, 304 and errors', () => {
    expect(hasContent(200)).toBe(true);
    expect(hasContent(301)).toBe(true);
    for (const code of [204, 205, 304, 404, 500]) {
      expect(hasContent(code)).toBe(false);
    }
  });

  it('isValid knows only defined codes', () => {
    expect(isValid(418)).toBe(true);
    expect(isValid(299)).toBe(false);
  });
});

describe('getters', () => {
  it('maps code <-> phrase', () => {
    expect(getStatusCode('Not Found')).toBe(404);
    expect(getStatusCode('nope')).toBeUndefined();
    expect(getReasonphrase(500)).toBe('Internal Server Error');
    expect(getReasonphrase(299)).toBeUndefined();
  });

  it('returns description and info', () => {
    expect(getDescription(200)).toBe('The request has succeeded.');
    expect(getStatusInfo(418)).toMatchObject({
      code: 418,
      name: "I'm a teapot",
    });
    expect(getStatusInfo(299)).toBeUndefined();
  });
});
