import { parseIsoDate, type BirthInput, type NumerologySystem, type YRuleMode } from '../engines';

export interface SharedState {
  system: NumerologySystem;
  input: Pick<BirthInput, 'familyMiddleName' | 'givenName' | 'nickname' | 'birthDate' | 'yRule'>;
}

export function buildShareUrl(state: SharedState): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('sys', state.system);
  url.searchParams.set('fm', state.input.familyMiddleName);
  url.searchParams.set('gn', state.input.givenName);
  if (state.input.nickname) url.searchParams.set('nn', state.input.nickname);
  url.searchParams.set('dob', state.input.birthDate);
  if (state.input.yRule && state.input.yRule !== 'decoz') {
    url.searchParams.set('y', state.input.yRule);
  }
  return url.toString();
}

export function parseShareUrl(search = window.location.search): SharedState | null {
  const params = new URLSearchParams(search);
  const fm = params.get('fm')?.trim();
  const gn = params.get('gn')?.trim();
  const dob = params.get('dob')?.trim();
  if (!fm || !gn || !dob) return null;
  try {
    parseIsoDate(dob);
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
      nickname: params.get('nn')?.trim() || '',
      birthDate: dob,
      yRule,
    },
  };
}
