import { FX_URL } from '../config';

export interface LiveRate {
  rate: number;
  date: string;
}

/** Live USD to INR rate. The chip is informational: amounts always use the sheet's own rupee column. */
export async function fetchLiveRate(): Promise<LiveRate> {
  const res = await fetch(FX_URL);
  if (!res.ok) throw new Error(`Rate service answered ${res.status}`);
  const j = (await res.json()) as { date: string; rates: { INR: number } };
  return { rate: j.rates.INR, date: j.date };
}
