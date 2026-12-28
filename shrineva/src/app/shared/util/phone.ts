import { AbstractControl, ValidationErrors } from '@angular/forms';

/** "98765 43210", "+91 98765 43210" and "098765 43210" are all the same Indian mobile number: ten digits, starting with 6 to 9. */
export const normalisePhone = (v: string): string => {
  let d = (v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
};
export const phoneValid = (c: AbstractControl): ValidationErrors | null => (/^[6-9]\d{9}$/.test(normalisePhone(String(c.value ?? ''))) ? null : { phone: true });
