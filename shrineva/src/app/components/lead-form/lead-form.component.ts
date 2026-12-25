import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { PROPERTY, waLink } from '../../config/property.config';
import { LEAD_AREAS, LEAD_CATEGORIES } from '../../config/landing.config';
import { HI } from '../../config/hindi.config';
import { LeadService } from '../../core/services/lead.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AttributionService } from '../../core/services/attribution.service';
import { LeadPath, openChaix } from '../../core/ui-events';
import { LEAD_EN, LEAD_HI, LeadText } from './lead-text';

/** A name of at least two characters once the spaces are trimmed. */
const nameValid = (c: AbstractControl): ValidationErrors | null => (String(c.value ?? '').trim().length >= 2 ? null : { name: true });

/**
 * The enquiry form: one short form for a visit or a call back. Only the name and the mobile number are required; the business, the
 * space needed, a question and the email are optional. Nothing about money is asked. The brochure and the plans are plain downloads.
 *
 * Used inside the site-wide dialog (BookingPopupComponent) and inline in the contact section and on the landing pages.
 * Delivery is LeadService: the site's own PHP handler first, FormSubmit as backup. Success fires shrineva_commercial_lead
 * (and the Ads conversion when configured). If delivery fails the visitor sees the error with the phone and WhatsApp, never a false "sent".
 */
@Component({
  selector: 'app-lead-form',
  templateUrl: './lead-form.component.html',
})
export class LeadFormComponent implements OnInit, OnChanges {
  @Input() path: LeadPath = 'visit';
  @Output() pathChange = new EventEmitter<LeadPath>();
  /** What the visitor was looking at ("Second floor"); sent with the enquiry. */
  @Input() context = '';
  /** Where this form sits (hero, explorer, contact_section, landing...); sent with the enquiry and to analytics. */
  @Input() source = 'page';
  /** Business category from an ad landing page (hidden; a LEAD_CATEGORIES value). */
  @Input() category = '';
  @Input() message = '';
  @Input() hindi = false;
  /** Off where the page already has the heading beside the form. */
  @Input() showTitle = true;
  /** Unique prefix for element ids (two forms can be on a page). */
  @Input() idPrefix = 'lf';
  /** Anchor id on the form (the sticky bar and ad links jump to #enquiry). */
  @Input() anchorId = '';
  /** Heading level of the form title (2 inside the dialog, 3 inline). */
  @Input() headingLevel = 3;
  @Output() sent = new EventEmitter<LeadPath>();

  readonly categories = LEAD_CATEGORIES;
  readonly areas = LEAD_AREAS;
  form!: FormGroup;
  txt: LeadText = LEAD_EN;
  property = PROPERTY;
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
  ) {}

  get waHref(): string {
    const parts = this.hindi ? [HI.waMessage] : ['Hi, I am interested in commercial space at SHRINEVA, Bada Lalpur, Varanasi.'];
    if (this.contextShown) parts.push(`(${this.contextShown})`);
    return waLink(parts.join(' '));
  }

  ngOnInit(): void {
    this.txt = this.hindi ? LEAD_HI : LEAD_EN;
    this.form = this.fb.group({
      name: ['', [Validators.required, nameValid, Validators.maxLength(100)]],
      phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      business: [this.category],
      space: [''],
      email: ['', [Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)]],
      message: [this.message],
      website: [''], // honeypot: real visitors never see or fill this
    });
    this.contextShown = this.context;
  }

  ngOnChanges(c: SimpleChanges): void {
    if (!this.form) return;
    if (c['hindi']) this.txt = this.hindi ? LEAD_HI : LEAD_EN;
    if (c['context']) this.contextShown = this.context;
    if (c['category'] && this.category) this.form.patchValue({ business: this.category });
    if (c['message'] && this.message) this.form.patchValue({ message: this.message });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  clearContext(): void { this.contextShown = ''; }

  askChaix(): void {
    openChaix({ source: this.source + '_form', question: this.contextShown ? `Tell me about the ${this.contextShown.toLowerCase()}` : undefined });
  }

  reset(): void {
    this.done = null;
    this.failed = false;
    this.form.reset({ name: '', phone: '', email: '', business: this.category, space: '', message: '', website: '' });
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (!this.form.valid) {
      // The red state is drawn on the next change-detection pass, so look for the first bad field after it.
      setTimeout(() => (this.host.nativeElement.querySelector('.is-invalid') as HTMLElement | null)?.focus(), 0);
      return;
    }
    const v = this.form.value;
    if (v.website) { this.done = this.path; return; } // bot: pretend success, send nothing

    const path = this.path;
    const kind = path === 'visit' ? 'site-visit' : path;
    const subject = { visit: 'New site-visit request for SHRINEVA', brochure: 'SHRINEVA brochure requested', query: 'New question from the SHRINEVA website' }[path];

    this.submitting = true;
    this.failed = false;
    const result = await this.leads.submit(subject, {
      name: String(v.name).trim(),
      phone: v.phone,
      email: v.email,
      message: (v.message || '').trim(),
      business_category: v.business || this.category,
      space_required: v.space || '',
      preferred_floor: this.contextShown,
      other_details: `Source: ${this.source}`,
    }, kind as 'site-visit' | 'brochure' | 'query');
    this.submitting = false;

    if (result.ok) {
      this.analytics.conversion('commercialLead', {
        lead_type: path,
        source: this.source,
        business_category: v.business || this.category || 'not_given',
        floor: this.contextShown || 'not_given',
        intent: this.attribution.get()['intent'] || 'none',
        via: result.via,
        language: this.hindi ? 'hi' : 'en',
      });
      this.done = path;
      this.sent.emit(path);
    } else {
      this.failed = true; // keep what the visitor typed
      this.analytics.event('lead_form_error', { path, reason: result.reason, source: this.source });
    }
  }
}
