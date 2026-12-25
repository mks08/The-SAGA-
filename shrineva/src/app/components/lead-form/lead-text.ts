import { LEAD_AREAS, LEAD_CATEGORIES } from '../../config/landing.config';
import type { LeadPath } from '../../core/ui-events';

/** Words of the three enquiry paths, in English and Hindi (the Hindi set is used on /hi). */
export interface LeadText {
  tablist: string;
  tabs: Record<LeadPath, string>;
  titles: Record<LeadPath, string>;
  subs: Record<LeadPath, string>;
  name: string; namePh: string; errName: string;
  phone: string; phonePh: string; errPhone: string;
  email: string; emailPh: string; errEmail: string;
  business: string; space: string; choose: string;
  /** Business and space options as shown; the English value is what is sent. */
  businessOpts: string[]; spaceOpts: string[];
  message: Record<LeadPath, string>;
  messagePh: Record<LeadPath, string>;
  errMessage: string;
  send: Record<LeadPath, string>;
  sending: string;
  forLabel: string;
  removeContext: string;
  privacyPre: string; privacy: string;
  wa: string;
  failedStrong: string; failed: (phone: string) => string;
  failedBrochure: string;
  done: Record<LeadPath, { title: string; body: string }>;
  downloadBtn: string; plansOnly: string; askChaix: string; waNow: string; another: string;
  dialog: string; close: string;
}

export const LEAD_EN: LeadText = {
  tablist: 'How would you like to get in touch?',
  tabs: { visit: 'Book a visit', brochure: 'Brochure', query: 'Ask a question' },
  titles: { visit: 'Book a site visit', brochure: 'Get the SHRINEVA brochure', query: 'Talk to the leasing team' },
  subs: {
    visit: 'Leave your number and we will call to fix a day and time.',
    brochure: 'Enter your details. The PDF downloads straight away.',
    query: 'Leave your number and we will call you back about the floor, the area and the rent.',
  },
  name: 'Your name', namePh: 'Full name', errName: 'Please enter your name',
  phone: 'Mobile number', phonePh: '10-digit number', errPhone: 'Enter a valid 10-digit mobile number',
  email: 'Email (optional)', emailPh: 'name@example.com', errEmail: 'Enter a valid email address',
  business: 'Your business', space: 'Space needed', choose: 'Choose',
  businessOpts: LEAD_CATEGORIES, spaceOpts: LEAD_AREAS,
  message: { visit: 'Anything we should know? (optional)', brochure: 'Your query (optional)', query: 'Your question (optional)' },
  messagePh: {
    visit: 'For example: Saturday afternoon, second floor',
    brochure: 'e.g. The floor or area you are considering, or a question for the team.',
    query: 'For example: what is the rent for one floor?',
  },
  errMessage: 'Please write your question',
  send: { visit: 'Book the visit', brochure: 'Download the brochure', query: 'Request a call back' },
  sending: 'Sending…',
  forLabel: 'About', removeContext: 'Remove',
  privacyPre: 'We use these details only to reply.', privacy: 'Privacy policy',
  wa: 'WhatsApp instead',
  failedStrong: 'Your request was not sent.',
  failed: (p) => `Please try again, or call ${p} or use WhatsApp. What you typed is still here.`,
  failedBrochure: 'You can still download the brochure here:',
  done: {
    visit: { title: 'Visit request received', body: 'Thank you. The leasing team will call you to confirm a time.' },
    brochure: { title: 'Your brochure is downloading', body: 'Thank you. If it did not start, use the button below.' },
    query: { title: 'We have your request', body: 'Thank you. The leasing team will call you on the number you gave.' },
  },
  downloadBtn: 'Download the brochure', plansOnly: 'Floor plans only (PDF)', askChaix: 'Ask ChaiX for an instant answer', waNow: 'WhatsApp now', another: 'Send another request',
  dialog: 'Contact the SHRINEVA leasing team', close: 'Close',
};

export const LEAD_HI: LeadText = {
  tablist: 'आप कैसे संपर्क करना चाहेंगे?',
  tabs: { visit: 'साइट विज़िट', brochure: 'ब्रोशर', query: 'सवाल पूछें' },
  titles: { visit: 'साइट विज़िट बुक करें', brochure: 'SHRINEVA ब्रोशर पाएँ', query: 'लीज़िंग टीम से बात करें' },
  subs: {
    visit: 'अपना नंबर दें, दिन और समय तय करने के लिए हम कॉल करेंगे।',
    brochure: 'अपनी जानकारी दें। PDF तुरंत डाउनलोड हो जाएगा।',
    query: 'अपना नंबर दें, मंज़िल, क्षेत्रफल और किराये के बारे में हम कॉल करेंगे।',
  },
  name: 'आपका नाम', namePh: 'पूरा नाम', errName: 'कृपया अपना नाम लिखें',
  phone: 'मोबाइल नंबर', phonePh: '10 अंकों का नंबर', errPhone: 'सही 10 अंकों का मोबाइल नंबर लिखें',
  email: 'ईमेल (वैकल्पिक)', emailPh: 'name@example.com', errEmail: 'सही ईमेल पता लिखें',
  business: 'आपका व्यवसाय', space: 'कितनी जगह चाहिए', choose: 'चुनें',
  businessOpts: ['क्लिनिक / डायग्नोस्टिक', 'बैंक / NBFC', 'ऑफिस / IT', 'रिटेल / शोरूम', 'रेस्तरां / कैफ़े', 'कोचिंग / शिक्षा', 'कोवर्किंग / फ़िटनेस', 'अन्य'],
  spaceOpts: ['1,000 वर्ग फुट तक', '1,000 से 2,000 वर्ग फुट', '2,000 से 3,500 वर्ग फुट (लगभग एक मंज़िल)', 'एक से ज़्यादा मंज़िल', 'अभी तय नहीं'],
  message: { visit: 'आपका सवाल (वैकल्पिक)', brochure: 'आपका सवाल (वैकल्पिक)', query: 'आपका सवाल (वैकल्पिक)' },
  messagePh: {
    visit: 'जैसे: इस शनिवार दोपहर दूसरी मंज़िल देखनी है। यहाँ डायग्नोस्टिक सेंटर शुरू करना है।',
    brochure: 'जैसे: आप जिस मंज़िल या क्षेत्रफल पर विचार कर रहे हैं, या टीम के लिए कोई सवाल।',
    query: 'जैसे: कोचिंग संस्थान के लिए लगभग 3,500 वर्ग फुट चाहिए। कौन सी मंज़िल ठीक रहेगी और प्लान कब देख सकते हैं?',
  },
  errMessage: 'कृपया अपना सवाल लिखें',
  send: { visit: 'विज़िट का अनुरोध भेजें', brochure: 'ब्रोशर डाउनलोड करें', query: 'कॉल बैक का अनुरोध करें' },
  sending: 'भेज रहे हैं…',
  forLabel: 'विषय', removeContext: 'हटाएँ',
  privacyPre: 'हम इन जानकारियों का उपयोग केवल जवाब देने के लिए करते हैं।', privacy: 'गोपनीयता नीति',
  wa: 'WhatsApp पर बात करें',
  failedStrong: 'आपका अनुरोध नहीं भेजा जा सका।',
  failed: (p) => `कृपया दोबारा कोशिश करें, या ${p} पर कॉल या WhatsApp करें। आपने जो लिखा है वह यहीं है।`,
  failedBrochure: 'आप ब्रोशर यहाँ से अब भी डाउनलोड कर सकते हैं:',
  done: {
    visit: { title: 'विज़िट का अनुरोध मिल गया', body: 'धन्यवाद। लीज़ टीम समय तय करने के लिए आपको कॉल करेगी।' },
    brochure: { title: 'ब्रोशर डाउनलोड हो रहा है', body: 'धन्यवाद। शुरू न हुआ हो तो नीचे के बटन का उपयोग करें।' },
    query: { title: 'आपका अनुरोध मिल गया', body: 'धन्यवाद। लीज़िंग टीम आपके दिए नंबर पर कॉल करेगी।' },
  },
  downloadBtn: 'ब्रोशर डाउनलोड करें', plansOnly: 'सिर्फ़ फ़्लोर प्लान (PDF)', askChaix: 'ChaiX से तुरंत पूछें', waNow: 'अभी WhatsApp करें', another: 'एक और अनुरोध भेजें',
  dialog: 'SHRINEVA लीज़ टीम से संपर्क करें', close: 'बंद करें',
};
