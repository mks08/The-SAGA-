/** Words of the one visit, meeting and question form, in English and Hindi (the Hindi set is used on /hi). */
export type MeetKind = 'site' | 'phone' | 'video' | 'question';
export type DayPart = 'morning' | 'afternoon' | 'evening';
export interface LeadText {
  title: string; sub: string;
  how: string; kinds: Record<MeetKind, { name: string; short: string }>;
  day: string; today: string; tomorrow: string; otherDay: string; pickDay: string;
  time: string; parts: Record<DayPart, { name: string; hours: string }>;
  name: string; namePh: string; errName: string;
  phone: string; phonePh: string; errPhone: string;
  email: string; emailPh: string; errEmail: string;
  note: string; notePh: string; question: string; questionPh: string; errQuestion: string;
  send: Record<MeetKind, string>; sending: string;
  brochure: string; brochureShort: string; brochureInfo: string;
  forLabel: string; removeContext: string;
  privacyPre: string; privacy: string; wa: string;
  failedStrong: string; failed: (phone: string) => string; failedWa: string;
  doneTitle: string; doneQuestion: string; doneBody: (phone: string) => string; doneNoDay: string; asked: string;
  calendar: string; directions: string; waNow: string; another: string;
  dialog: string; close: string; address: string; openMap: string;
}

export const LEAD_EN: LeadText = {
  title: 'Schedule a visit or a meeting', sub: 'Choose how and when. We call you to confirm.',
  how: 'How would you like to meet?',
  kinds: {
    site: { name: 'At the site', short: 'See the building' }, phone: { name: 'Phone call', short: 'We call you' },
    video: { name: 'Video call', short: 'With the plans on screen' }, question: { name: 'Just a question', short: 'Write to us' },
  },
  day: 'Which day suits you?', today: 'Today', tomorrow: 'Tomorrow', otherDay: 'Other day', pickDay: 'Choose another day',
  time: 'What time?',
  parts: { morning: { name: 'Morning', hours: '10 am to 1 pm' }, afternoon: { name: 'Afternoon', hours: '1 to 4 pm' }, evening: { name: 'Evening', hours: '4 to 7 pm' } },
  name: 'Your name', namePh: 'Full name', errName: 'Please enter your name',
  phone: 'Mobile number', phonePh: '10-digit number', errPhone: 'Enter a valid 10-digit mobile number',
  email: 'Email', emailPh: 'name@example.com', errEmail: 'Enter a valid email address',
  note: 'Anything we should know? (optional)', notePh: 'e.g. The second floor, for a diagnostic centre',
  question: 'Your question', questionPh: 'e.g. Can half a floor be leased?', errQuestion: 'Please write your question',
  send: { site: 'Request the visit', phone: 'Request the call', video: 'Request the video call', question: 'Send the question' }, sending: 'Sending…',
  brochure: 'Download brochure', brochureShort: 'Brochure', brochureInfo: 'PDF, opens straight away',
  forLabel: 'About', removeContext: 'Remove',
  privacyPre: 'We use these details only to reply.', privacy: 'Privacy policy', wa: 'WhatsApp instead',
  failedStrong: 'The form could not send this just now.', failed: (p) => `Send the same request on WhatsApp with one tap, or call ${p}. What you typed is still here.`, failedWa: 'Send it on WhatsApp',
  doneTitle: 'Thank you, we have your request', doneQuestion: 'Thank you, we have your question',
  doneBody: (p) => `The leasing team will call you on ${p} to confirm.`, doneNoDay: 'Day and time to be fixed on the call', asked: 'You asked for',
  calendar: 'Add to Google Calendar', directions: 'Directions', waNow: 'WhatsApp us', another: 'Send another request',
  dialog: 'Schedule a visit or a meeting at SHRINEVA', close: 'Close', address: 'Plot D-15, Bada Lalpur, Chandmari, Varanasi', openMap: 'Open in Google Maps',
};

export const LEAD_HI: LeadText = {
  title: 'साइट विज़िट या मीटिंग तय करें', sub: 'तरीका और समय चुनें। पुष्टि के लिए हम आपको कॉल करेंगे।',
  how: 'कैसे मिलना चाहेंगे?',
  kinds: {
    site: { name: 'साइट पर', short: 'बिल्डिंग देखें' }, phone: { name: 'फ़ोन पर', short: 'हम कॉल करेंगे' },
    video: { name: 'वीडियो कॉल', short: 'स्क्रीन पर प्लान के साथ' }, question: { name: 'सिर्फ़ सवाल', short: 'लिखकर पूछें' },
  },
  day: 'कौन सा दिन ठीक रहेगा?', today: 'आज', tomorrow: 'कल', otherDay: 'दूसरा दिन', pickDay: 'कोई और दिन चुनें',
  time: 'किस समय?',
  parts: { morning: { name: 'सुबह', hours: '10 से 1 बजे' }, afternoon: { name: 'दोपहर', hours: '1 से 4 बजे' }, evening: { name: 'शाम', hours: '4 से 7 बजे' } },
  name: 'आपका नाम', namePh: 'पूरा नाम', errName: 'कृपया अपना नाम लिखें',
  phone: 'मोबाइल नंबर', phonePh: '10 अंकों का नंबर', errPhone: 'सही 10 अंकों का मोबाइल नंबर लिखें',
  email: 'ईमेल', emailPh: 'name@example.com', errEmail: 'सही ईमेल पता लिखें',
  note: 'कुछ और बताना चाहेंगे? (वैकल्पिक)', notePh: 'जैसे: दूसरी मंज़िल, डायग्नोस्टिक सेंटर के लिए',
  question: 'आपका सवाल', questionPh: 'जैसे: क्या आधी मंज़िल लीज़ पर मिल सकती है?', errQuestion: 'कृपया अपना सवाल लिखें',
  send: { site: 'विज़िट का अनुरोध भेजें', phone: 'कॉल का अनुरोध भेजें', video: 'वीडियो कॉल का अनुरोध भेजें', question: 'सवाल भेजें' }, sending: 'भेज रहे हैं…',
  brochure: 'ब्रोशर डाउनलोड करें', brochureShort: 'ब्रोशर', brochureInfo: 'PDF, तुरंत खुलता है',
  forLabel: 'विषय', removeContext: 'हटाएँ',
  privacyPre: 'हम इन जानकारियों का उपयोग केवल जवाब देने के लिए करते हैं।', privacy: 'गोपनीयता नीति', wa: 'WhatsApp पर बात करें',
  failedStrong: 'फ़ॉर्म से अनुरोध अभी नहीं भेजा जा सका।', failed: (p) => `यही अनुरोध एक टैप में WhatsApp पर भेजें, या ${p} पर कॉल करें। आपने जो लिखा है वह यहीं है।`, failedWa: 'WhatsApp पर भेजें',
  doneTitle: 'धन्यवाद, आपका अनुरोध मिल गया', doneQuestion: 'धन्यवाद, आपका सवाल मिल गया',
  doneBody: (p) => `पुष्टि के लिए लीज़ टीम आपको ${p} पर कॉल करेगी।`, doneNoDay: 'दिन और समय कॉल पर तय होगा', asked: 'आपका अनुरोध',
  calendar: 'Google Calendar में जोड़ें', directions: 'रास्ता देखें', waNow: 'WhatsApp करें', another: 'एक और अनुरोध भेजें',
  dialog: 'SHRINEVA में साइट विज़िट या मीटिंग तय करें', close: 'बंद करें', address: 'प्लॉट D-15, बड़ा लालपुर, चाँदमारी, वाराणसी', openMap: 'Google Maps में खोलें',
};
