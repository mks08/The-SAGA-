import { Pipe, PipeTransform } from '@angular/core';

/** One piece of a sentence; `bold` pieces are the names that should stand out. */
export interface TextPart { text: string; bold: boolean; }

/** Names that are set in bold wherever a sentence mentions them (the owner asked for "Apollo Hospital" and "NIFT Varanasi"). */
const BOLD_TERMS = ['Apollo Hospital', 'NIFT Varanasi'];

/**
 * Splits a sentence into plain and bold pieces, so the page can print `<strong>` without innerHTML:
 * `*ngFor="let p of text | emphasis"` then `<strong *ngIf="p.bold">` or plain text. The words stay in the HTML exactly as written.
 */
@Pipe({ name: 'emphasis' })
export class EmphasisPipe implements PipeTransform {
  transform(value: string | null | undefined): TextPart[] {
    const text = value ?? '';
    const re = new RegExp(`(${BOLD_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    return text.split(re).filter((s) => s !== '').map((s) => ({ text: s, bold: BOLD_TERMS.includes(s) }));
  }
}
