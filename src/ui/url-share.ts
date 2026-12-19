import { parseIsoDate, type BirthInput, type NumerologySystem, type YRuleMode } from '../engines';

export interface SharedState {
  system: NumerologySystem;
  input: Pick<BirthInput, 'familyMiddleName' | 'givenName' | 'nickname' | 'birthDate' | 'yRule'>;
}

const MAX_FAMILY_LEN = 80;
const MAX_GIVEN_LEN = 40;
const MAX_NICK_LEN = 60;

export function buildShareUrl(state: SharedState): string {
  const url = new URL(window.location.origin + window.location.pathname);
  const params = new URLSearchParams();
  params.set('sys', state.system);
  params.set('fm', state.input.familyMiddleName.trim().slice(0, MAX_FAMILY_LEN));
  params.set('gn', state.input.givenName.trim().slice(0, MAX_GIVEN_LEN));
  const cleanNick = state.input.nickname?.trim().slice(0, MAX_NICK_LEN);
  if (cleanNick) params.set('nn', cleanNick);
  params.set('dob', state.input.birthDate.trim());
  if (state.input.yRule && state.input.yRule !== 'decoz') {
    params.set('y', state.input.yRule);
  }
  url.hash = params.toString();
  return url.toString();
}

export function parseShareUrl(raw?: string): SharedState | null {
  const source =
    raw !== undefined
      ? raw
      : window.location.hash && window.location.hash.length > 1
        ? window.location.hash
        : window.location.search;
  const cleaned = source.replace(/^[#?]/, '');
  if (!cleaned) return null;

  const params = new URLSearchParams(cleaned);
  const fm = params.get('fm')?.trim().slice(0, MAX_FAMILY_LEN);
  const gn = params.get('gn')?.trim().slice(0, MAX_GIVEN_LEN);
  const dob = params.get('dob')?.trim();
  if (!fm || !gn || !dob) return null;
  try {
    const parsedDob = parseIsoDate(dob);
    if (parsedDob.year < 1900 || parsedDob.year > 2100) return null;
  } catch {
    return null;
  }

  const rawSys = params.get('sys');
  const system: NumerologySystem =
    rawSys === 'phillips' || rawSys === 'modern' || rawSys === 'chaldean' ? rawSys : 'phillips';
  const rawY = params.get('y');
  const yRule: YRuleMode = rawY === 'strict' ? 'strict' : 'decoz';

  return {
    system,
    input: {
      familyMiddleName: fm,
      givenName: gn,
      nickname: params.get('nn')?.trim().slice(0, MAX_NICK_LEN) || '',
      birthDate: dob,
      yRule,
    },
  };
}
