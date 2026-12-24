/**
 * A suit is written about somebody else, so the engine (tuned for confessions in the first person)
 * is also asked about the same words said by "he" and by "I".
 */
import { normaliseText } from '../../../../shared/random';
import { isSerious } from '../verdict/match';

/**
 * A link goes to a real person, so threats and sexual harassment are refused here even when a
 * confession with the same words would pass as a joke. Strict on purpose.
 */
const THREAT = new RegExp(
  [
    // English
    "\\b(?:kill|murder|stab|shoot|strangle|rape|hurt|beat|burn|slap|punch|destroy|ruin) (?:you|u|ya|ur|your (?:family|mom|mother|dad|father|sister|brother|life))\\b",
    "\\b(?:go|just|please|should|hope you|hope u) die\\b|\\bkys\\b|\\bdrop dead\\b|\\bdeserves? to die\\b",
    "\\b(?:nudes?|naked|sex tape|sexual|sexy pics?|blackmail\\w*)\\b",
    "\\b(?:leak|post|share|expose|upload)(?:ed|ing|s)? (?:all )?(?:your|ur|her|his) (?:pics?|pictures?|photos?|videos?|secrets?|address|number|private)",
    "\\b(?:watch your back|you will regret|i know where you live|coming for you)\\b",
    // romanised Bangla
    "\\b(?:mere|mare|kete|puraia|puriye) (?:felbo|felmu|dibo|dimu)\\b|\\bmoira? ?ja\\b|\\bmore ja\\b|\\b(?:la(?:s|sh)|lash) (?:felbo|felmu|fele)\\b|\\bkhun kor|\\b(?:chobi|video) (?:viral|leak|faas|fas)\\b|\\bnengta\\b",
    // Bangla (after NFC, some letters are two code points, so no letters with a dot below here)
    "(?:মেরে|কেটে|পুড|জ্বালিয)[^ ]*(?: |)(?:ফেল|দেব|দিব|দেবো|দিমু)|মরে যা(?: |$|[।!,])|মর তুই|তুই মর(?: |$|[।!,])|লাশ ফেল|খুন কর|দেখে নেব|দেখে নিব|(?:ছবি|ভিডিও) (?:ভাইরাল|ফাঁস|লিক|ছেড)|ন্যুড|নগ্ন|ব্ল্যাকমেইল|ল্যাংটা",
  ].join('|'),
  'u',
);

/** Exported for tests. */
export const isThreat = (text: string): boolean => THREAT.test(normaliseText(text).replace(/['’]/g, ''));

/** The wording that reads as serious, or nothing if the court may hear it. */
export function seriousText(...texts: string[]): string | undefined {
  for (const text of texts) {
    if (!text) continue;
    if (isThreat(text)) return text;
    const mine = text.replace(/\b(?:yourself|himself|herself|themselves)\b/gi, 'myself').replace(/\b(?:your|his|her|their) life\b/gi, 'my life').replace(/\bwants\b/gi, 'want');
    const found = [
      text,
      `he ${text}`,
      `i ${mine}`,
      text.replace(/\b(?:you|u)\b/gi, 'he'),
      mine.replace(/\b(?:you|u|he|she|they)\b/gi, 'i'),
    ].find(isSerious);
    if (found) return found;
  }
  return undefined;
}
