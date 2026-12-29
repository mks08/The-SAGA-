import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, Inject, Input, OnChanges, OnInit, Output, PLATFORM_ID, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { PROPERTY, waLink } from '../../config/property.config';
import { HI } from '../../config/hindi.config';
import { LeadService } from '../../core/services/lead.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AttributionService } from '../../core/services/attribution.service';
import { LeadPath } from '../../core/ui-events';
import { normalisePhone, phoneValid } from '../../shared/util/phone';
import { BROCHURE } from '../../config/media.config';
import { DayPart, LEAD_EN, LEAD_HI, LeadText, MeetKind } from './lead-text';

/** A name of at least two characters once the spaces are trimmed. */
const nameValid = (c: AbstractControl): ValidationErrors | null => (String(c.value ?? '').trim().length >= 2 ? null : { name: true });

/** What the visitor chose, as a short id, and the words sent to the leasing desk. */
const KIND_WORDS: Record<MeetKind, string> = { site: 'Visit at the site', phone: 'Phone call', video: 'Video call', question: 'Question' };
const PART_WORDS: Record<DayPart, string> = { morning: 'Morning, 10 am to 1 pm', afternoon: 'Afternoon, 1 to 4 pm', evening: 'Evening, 4 to 7 pm' };
const PART_START: Record<DayPart, number> = { morning: 10, afternoon: 13, evening: 16 };
const iso = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
interface DayChip { id: string; top: string; sub: string; }

/**
 * One form for a visit at the site, a phone call, a video call or a question. Two taps choose how and when; name, mobile number and email are all it asks for,
 * nothing about money. A day and a time are welcome, not required: without them the team fixes both on the call. The brochure button stands beside the send
 * button and in the thank-you, and never waits for the form.
 *
 * Used inside the site-wide dialog (BookingPopupComponent) and inline in the contact section and on the landing pages.
 * Delivery is LeadService: the site's own PHP handler first, FormSubmit as backup. Success fires shrineva_commercial_lead
 * (and the Ads conversion when configured). If delivery fails the error and the phone / WhatsApp fallback are shown, never a false "sent".
 * The days depend on today's date, so they are filled in by the browser and are not part of the pre-rendered page.
 */
@Component({
  selector: 'app-lead-form',
  templateUrl: './lead-form.component.html',
  styleUrls: ['./lead-form.component.scss'],
})
export class LeadFormComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() path: LeadPath = 'visit';
  /** What the visitor was looking at ("Second floor"); sent with the enquiry. */
  @Input() context = '';
  /** Where this form sits (hero, explorer, contact_section, landing...); sent with the enquiry and to analytics. */
  @Input() source = 'page';
  /** Business category from an ad landing page (hidden; a LEAD_CATEGORIES value). */
  @Input() category = '';
  @Input() message = '';
  @Input() hindi = false;
  /** Unique prefix for element ids (two forms can be on a page). */
  @Input() idPrefix = 'lf';
  /** Anchor id on the form (the sticky bar and ad links jump to #enquiry). */
  @Input() anchorId = '';
  /** Heading level of the form title (2 inside the dialog, 3 inline). */
  @Input() headingLevel = 3;
  @Output() sent = new EventEmitter<LeadPath>();

  form!: FormGroup;
  txt: LeadText = LEAD_EN;
  property = PROPERTY;
  brochure = BROCHURE;
  readonly kinds: MeetKind[] = ['site', 'phone', 'video', 'question'];
  readonly parts: DayPart[] = ['morning', 'afternoon', 'evening'];
  readonly icons: Record<MeetKind, string> = {
    site: 'M4 21V9l8-6 8 6v12M4 21h16M10 21v-6h4v6M9 10.5h.01M15 10.5h.01',
    phone: 'M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
    video: 'M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5zM15 10.5l6-3.5v10l-6-3.5',
    question: 'M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.7-4.7A7.5 7.5 0 1 1 20 11.5zM10 9.7a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.1M12 15h.01',
  };
  days: DayChip[] = [];
  readonly waiting = [1, 2, 3, 4, 5, 6];
  otherDay = '';
  minDay = ''; maxDay = '';
  sentKind: MeetKind = 'site';
  sentWhen = ''; sentPhone = ''; calendarHref = '';
  submitting = false;
  failed = false;
  done: LeadPath | null = null;
  contextShown = '';

  constructor(
    private fb: FormBuilder,
    private leads: LeadService,
    private analytics: AnalyticsService,
    private attribution: AttributionService,
    private host: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  get kind(): MeetKind { return (this.form?.value.meeting_type as MeetKind) || 'site'; }
  /** Only a question: no day, no time, but words. */
  get asks(): boolean { return this.kind === 'question'; }

  /** The day picked in the calendar, while it is the chosen one. */
  get other(): string { return this.otherDay && this.form.value.preferred_day === this.otherDay ? this.otherDay : ''; }

  get waHref(): string {
    const parts = this.hindi ? [HI.waMessage] : ['Hi, I am interested in commercial space at SHRINEVA, Bada Lalpur, Chandmari, Varanasi.'];
    if (this.contextShown) parts.push(`(${this.contextShown})`);
    if (!this.hindi && !this.asks) { const w = this.when(); parts.push(`I would like ${this.kind === 'site' ? 'to visit the site' : this.kind === 'phone' ? 'a phone call' : 'a video call'}${w ? ': ' + w : ''}.`); }
    return waLink(parts.join(' '));
  }

  /** The request exactly as typed, as a WhatsApp message: one tap when the form could not send it. */
  get waRequest(): string {
    const v = this.form.value, w = this.when();
    return waLink([`SHRINEVA: ${this.asks ? 'question' : KIND_WORDS[this.kind].toLowerCase()}`, w && !this.asks ? `When: ${w}` : '', this.contextShown ? `About: ${this.contextShown}` : '',
      `Name: ${String(v.name || '').trim()}`, `Mobile: ${normalisePhone(v.phone)}`, `Email: ${String(v.email || '').trim()}`, String(v.message || '').trim()].filter(Boolean).join('\n'));
  }

  ngOnInit(): void {
    this.txt = this.hindi ? LEAD_HI : LEAD_EN;
    this.form = this.fb.group({
      meeting_type: [this.path === 'query' ? 'question' : 'site'],
      preferred_day: [''],
      preferred_time: [''],
      name: ['', [Validators.required, nameValid, Validators.maxLength(100)]],
      phone: ['', [Validators.required, phoneValid]],
      email: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
      message: [this.message, [(c: AbstractControl) => (this.form && this.asks && String(c.value ?? '').trim().length < 3 ? { message: true } : null)]],
      website: [''], // honeypot: real visitors never see or fill this
    });
    this.form.get('meeting_type')!.valueChanges.subscribe(() => setTimeout(() => this.form.get('message')!.updateValueAndValidity()));
    this.contextShown = this.context;
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) setTimeout(() => { this.fillDays(); this.fromAssistant(); });
  }

  /** What an assistant in the browser has filled in for the visitor (src/scripts/agent.js); only into the dialog, once, and never sent on its own. */
  private fromAssistant(): void {
    const w = window as Window & { __svVisit?: Record<string, string> }, a = w.__svVisit;
    if (!a || this.idPrefix !== 'dlg') return;
    w.__svVisit = undefined;
    const text = (k: string, n: number) => String(a[k] ?? '').slice(0, n), day = text('preferred_day', 10);
    this.form.patchValue({
      ...(this.kinds.includes(a['meeting_type'] as MeetKind) ? { meeting_type: a['meeting_type'] } : {}),
      ...(this.parts.includes(a['preferred_time'] as DayPart) ? { preferred_time: a['preferred_time'] } : {}),
      ...(/^\d{4}-\d\d-\d\d$/.test(day) && day >= this.minDay && day <= this.maxDay ? { preferred_day: day } : {}),
      name: text('name', 100), phone: text('phone', 17), email: text('email', 120), message: text('message', 1500),
    });
    if (this.form.value.preferred_day && !this.days.some((d) => d.id === day)) this.otherDay = day;
  }

  /** The next five days (today only until 5 pm), and up to 60 days ahead through the calendar. */
  private fillDays(): void {
    const now = new Date(), first = now.getHours() < 17 ? 0 : 1, at = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    this.days = Array.from({ length: 5 }, (_, i) => { const n = first + i, d = at(n), l = this.dayLabel(iso(d)); return { id: iso(d), top: n === 0 ? this.txt.today : n === 1 ? this.txt.tomorrow : l.top, sub: l.sub }; });
    this.minDay = iso(at(first)); this.maxDay = iso(at(60));
  }

  dayLabel(id: string): { top: string; sub: string } {
    const [y, m, d] = id.split('-').map(Number), t = new Date(y, m - 1, d), f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(this.hindi ? 'hi-IN' : 'en-GB', o).format(t);
    return { top: f({ weekday: 'short' }), sub: f({ day: 'numeric', month: 'short' }) };
  }

  pickOther(e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    if (!v || v < this.minDay || v > this.maxDay) return;
    this.otherDay = this.days.some((d) => d.id === v) ? '' : v;
    this.form.patchValue({ preferred_day: v });
  }
  /** A click anywhere on the chip opens the calendar, also in browsers that only react to the small icon. */
  showPicker(e: Event): void { try { (e.target as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); } catch { /* the browser opens it itself */ } }

  /** "Thu 31 Dec, morning (10 am to 1 pm)" in the words of the page, '' when nothing was chosen. */
  private when(): string {
    const v = this.form.value, l = v.preferred_day ? this.dayLabel(v.preferred_day) : null, t = v.preferred_time ? this.txt.parts[v.preferred_time as DayPart] : null;
    return [l ? `${l.top} ${l.sub}` : '', t ? `${t.name.toLowerCase()} (${t.hours})` : ''].filter(Boolean).join(', ');
  }

  /** A first entry for the visitor's own calendar; the time is fixed on the call. */
  private calendar(kind: MeetKind, day: string, part: DayPart | ''): string {
    if (!day) return '';
    const h = PART_START[part || 'morning'], d = day.replace(/-/g, ''), t = (n: number) => `${d}T${String(n).padStart(2, '0')}0000`;
    const q = new URLSearchParams({ action: 'TEMPLATE', text: `SHRINEVA: ${KIND_WORDS[kind].toLowerCase()} (to be confirmed)`, dates: `${t(h)}/${t(h + 1)}`, ctz: 'Asia/Kolkata',
      details: `Requested on shrineva.in. The leasing team calls to confirm the time. ${PROPERTY.contact.phoneDisplay}`, location: kind === 'site' ? PROPERTY.address.full : '' });
    return `https://calendar.google.com/calendar/render?${q}`;
  }

  ngOnChanges(c: SimpleChanges): void {
    if (!this.form) return;
    if (c['hindi']) { this.txt = this.hindi ? LEAD_HI : LEAD_EN; if (this.days.length) this.fillDays(); }
    if (c['context']) this.contextShown = this.context;
    if (c['message'] && this.message) this.form.patchValue({ message: this.message });
    if (c['path']) this.form.patchValue({ meeting_type: this.path === 'query' ? 'question' : 'site' });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  clearContext(): void { this.contextShown = ''; }


  reset(): void {
    this.done = null;
    this.failed = false;
    this.otherDay = '';
    this.form.reset({ meeting_type: 'site', preferred_day: '', preferred_time: '', name: '', phone: '', email: '', message: '', website: '' });
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (!this.form.valid) {
      // The red state is drawn on the next change-detection pass, so look for the first bad field after it.
      setTimeout(() => (this.host.nativeElement.querySelector('.is-invalid') as HTMLElement | null)?.focus(), 0);
      return;
    }
    const v = this.form.value;
    const meet = this.kind, part = (this.asks ? '' : v.preferred_time) as DayPart | '', day = this.asks ? '' : String(v.preferred_day || '');
    this.sentKind = meet;
    if (v.website) { this.done = this.path; return; } // bot: pretend success, send nothing

    const path: LeadPath = meet === 'question' ? 'query' : 'visit';
    const kind: 'site-visit' | 'query' = meet === 'question' ? 'query' : 'site-visit';
    const subject = kind === 'query' ? 'New question from the SHRINEVA website' : `New request from the SHRINEVA website: ${KIND_WORDS[meet].toLowerCase()}`;
    const dayWords = day ? new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${day}T12:00:00`)) : '';

    this.submitting = true;
    this.failed = false;
    const result = await this.leads.submit(subject, {
      name: String(v.name).trim(),
      phone: normalisePhone(v.phone),
      email: String(v.email).trim(),
      meeting_type: meet === 'question' ? '' : KIND_WORDS[meet],
      preferred_day: dayWords,
      preferred_time: part ? PART_WORDS[part] : '',
      message: (v.message || '').trim(),
      business_category: this.category,
      preferred_floor: this.contextShown,
      other_details: `Source: ${this.source}`,
    }, kind);
    this.submitting = false;

    if (result.ok) {
      this.analytics.conversion('commercialLead', {
        lead_type: path,
        meeting_type: meet,
        source: this.source,
        business_category: this.category || 'not_given',
        floor: this.contextShown || 'not_given',
        intent: this.attribution.get()['intent'] || 'none',
        via: result.via,
        language: this.hindi ? 'hi' : 'en',
      });
      this.sentWhen = this.asks ? '' : this.when();
      this.sentPhone = normalisePhone(v.phone).replace(/(\d{5})(\d{5})/, '$1 $2');
      this.calendarHref = this.asks ? '' : this.calendar(meet, day, part);
      this.done = path;
      this.sent.emit(path);
    } else {
      this.failed = true; // keep what the visitor typed
      this.analytics.event('lead_form_error', { path, reason: result.reason, source: this.source });
    }
  }
}
