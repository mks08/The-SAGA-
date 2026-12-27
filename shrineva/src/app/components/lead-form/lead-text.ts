/** Words of the one enquiry form, in English and Hindi (the Hindi set is used on /hi). */
export interface LeadText {
  title: string;
  sub: string;
  name: string; namePh: string; errName: string;
  phone: string; phonePh: string; errPhone: string;
  email: string; emailPh: string; errEmail: string;
  message: string;
  messagePh: string;
  send: string;
  sending: string;
  forLabel: string;
  removeContext: string;
  privacyPre: string; privacy: string;
  wa: string;
  failedStrong: string; failed: (phone: string) => string;
  doneTitle: string; doneBody: string;
  askChaix: string; waNow: string; another: string;
  dialog: string; close: string;
}

export const LEAD_EN: LeadText = {
  title: 'Talk to the leasing team',
  sub: 'Share your details. We will call to fix a time to see the building, or to answer your question.',
  name: 'Your name', namePh: 'Full name', errName: 'Please enter your name',
  phone: 'Mobile number', phonePh: '10-digit number', errPhone: 'Enter a valid 10-digit mobile number',
  email: 'Email', emailPh: 'name@example.com', errEmail: 'Enter a valid email address',
  message: 'Your query (optional)',
  messagePh: 'e.g. I would like to see the second floor this Saturday. It is for a diagnostic centre.',
  send: 'Send',
  sending: 'Sending…',
  forLabel: 'About', removeContext: 'Remove',
  privacyPre: 'We use these details only to reply.', privacy: 'Privacy policy',
  wa: 'WhatsApp instead',
  failedStrong: 'Your request was not sent.',
  failed: (p) => `Please try again, or call ${p} or use WhatsApp. What you typed is still here.`,
  doneTitle: 'Thank you, we have it',
  doneBody: 'The leasing team will call you on the number you gave.',
  askChaix: 'Ask ChaiX for an instant answer', waNow: 'WhatsApp now', another: 'Send another request',
  dialog: 'Contact the SHRINEVA leasing team', close: 'Close',
};

export const LEAD_HI: LeadText = {
  title: 'लीज़ टीम से बात करें',
  sub: 'अपनी जानकारी दें। हम साइट देखने का समय तय करने या आपके सवाल का जवाब देने के लिए कॉल करेंगे।',
  name: 'आपका नाम', namePh: 'पूरा नाम', errName: 'कृपया अपना नाम लिखें',
  phone: 'मोबाइल नंबर', phonePh: '10 अंकों का नंबर', errPhone: 'सही 10 अंकों का मोबाइल नंबर लिखें',
  email: 'ईमेल', emailPh: 'name@example.com', errEmail: 'सही ईमेल पता लिखें',
  message: 'आपका सवाल (वैकल्पिक)',
  messagePh: 'जैसे: इस शनिवार दूसरी मंज़िल देखनी है। यहाँ डायग्नोस्टिक सेंटर शुरू करना है।',
  send: 'भेजें',
  sending: 'भेज रहे हैं…',
  forLabel: 'विषय', removeContext: 'हटाएँ',
  privacyPre: 'हम इन जानकारियों का उपयोग केवल जवाब देने के लिए करते हैं।', privacy: 'गोपनीयता नीति',
  wa: 'WhatsApp पर बात करें',
  failedStrong: 'आपका अनुरोध नहीं भेजा जा सका।',
  failed: (p) => `कृपया दोबारा कोशिश करें, या ${p} पर कॉल या WhatsApp करें। आपने जो लिखा है वह यहीं है।`,
  doneTitle: 'धन्यवाद, जानकारी मिल गई',
  doneBody: 'लीज़ टीम आपके दिए नंबर पर कॉल करेगी।',
  askChaix: 'ChaiX से तुरंत पूछें', waNow: 'अभी WhatsApp करें', another: 'एक और अनुरोध भेजें',
  dialog: 'SHRINEVA लीज़ टीम से संपर्क करें', close: 'बंद करें',
};
