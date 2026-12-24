/** The state of one hearing, kept apart from the page so it can be tested. */
/** 'wait' holds the board while a linked summons loads; the last four belong to sue/. */
export type Screen = 'start' | 'confess' | 'hearing' | 'verdict' | 'serious' | 'wait' | 'suing' | 'sent' | 'summons' | 'objection';

export type Step = 'open' | 'submit' | 'finish' | 'again' | 'back';

/** An unlisted step leaves the screen as it is. */
export function next(screen: Screen, step: Step, kind?: 'verdict' | 'serious'): Screen {
  if (step === 'back') return 'start';
  if (step === 'open') return screen === 'start' ? 'confess' : screen;
  // a serious confession gets no hearing at all
  if (step === 'submit') return screen === 'confess' && kind ? (kind === 'serious' ? 'serious' : 'hearing') : screen;
  if (step === 'finish') return screen === 'hearing' ? 'verdict' : screen;
  return screen === 'verdict' || screen === 'serious' ? 'confess' : screen;
}

export const MAX_LENGTH = 140;
export const runningOut = (length: number): boolean => length >= MAX_LENGTH - 25;

/** Milliseconds after submitting. The verdict is complete at `done`, under ten seconds. */
export const TIMELINE = {
  caseNumber: 500,
  charge: 1600,
  psst: 2900,
  windUp: 4000,
  strike: 4800,
  guilty: 5000,
  remark: 5900,
  sentence: 7200,
  done: 8800,
} as const;
