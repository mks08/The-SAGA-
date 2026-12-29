import type { Lang } from '../../config/chaix.knowledge';

/** The words of the ChaiX window itself (not its answers: those are in config/chaix.knowledge.ts), in English and Hindi. */
export interface ChaixText {
  launcher: string;
  launcherAria: string;
  /** What the launcher says as a page opens: first "How can I help you?", a few seconds later "My name is ChaiX" with "Online", then its own name. */
  promptHelp: string;
  /** Under it: one word is enough. */
  promptHelpSub: string;
  promptName: string;
  online: string;
  /** At rest the second line of the launcher rolls through these one-word questions. */
  examples: string[];
  dialog: string;
  title: string;
  subtitle: string;
  /** The welcome, before the first question. */
  hello: string;
  visit: string;
  brochure: string;
  call: string;
  placeholder: string;
  inputLabel: string;
  send: string;
  close: string;
  /** The label of the language switch is the OTHER language, written in that language. */
  switchLabel: string;
  switchAria: string;
  switchLang: Lang;
  typing: string;
  you: string;
  bot: string;
  formTitle: string;
  formIntro: string;
  question: string;
  questionPh: string;
  errQuestion: string;
  submit: string;
  notNow: string;
  /** The standing link under the message box: the visitor can always send a question to the team. */
  toTeam: string;
  thanks: (firstName: string, phone: string, email: string) => string;
  chatSentWith: string;
  /** The line under the question box: what makes the team's reply useful. */
  formHint: string;
  /** The one-word questions pinned above the message box. */
  pinnedAria: string;
  loadError: string;
  chatLog: string;
  suggestions: string;
  waMessage: string;
}

export const CHAIX_EN: ChaixText = {
  launcher: 'Ask ChaiX',
  launcherAria: 'Ask ChaiX, the SHRINEVA leasing assistant',
  promptHelp: 'How can I help you?',
  promptHelpSub: 'One word is enough',
  promptName: 'My name is ChaiX',
  online: 'Online',
  examples: ['3rd floor', 'Floor plan', 'Rent', 'Parking', 'Location'],
  dialog: 'ChaiX, the SHRINEVA leasing assistant',
  title: 'ChaiX',
  subtitle: 'Leasing assistant',
  hello: 'Hello, what would you like to know?',
  visit: 'Schedule a visit',
  brochure: 'Brochure',
  call: 'Call',
  placeholder: 'Ask anything. One word is enough',
  inputLabel: 'Your question',
  send: 'Send',
  close: 'Close',
  switchLabel: 'हिन्दी',
  switchAria: 'Switch to Hindi',
  switchLang: 'hi',
  typing: 'ChaiX is typing',
  you: 'You',
  bot: 'ChaiX',
  formTitle: 'Send your question to the team',
  formIntro: 'Add your name, mobile number and email. The leasing team replies on either.',
  question: 'Your question',
  questionPh: 'e.g. I run a coaching institute and need about 3,500 sq ft. Which floor would suit, and can I see the plans?',
  errQuestion: 'Please write your question',
  submit: 'Send to the leasing team',
  notNow: 'Not now',
  toTeam: 'Write to the team',
  thanks: (n, p, e) => `Thank you, ${n}. Your question has gone to the leasing team.\n• They will reply on ${e} or call ${p}\n• Your chat so far went with it, so you need not repeat it\n• You can keep asking me anything in the meantime`,
  chatSentWith: 'The chat so far is sent with it, so you do not have to repeat it.',
  formHint: 'It helps to mention your business, the space you need and your parking need.',
  pinnedAria: 'Quick questions. Tap one to get the answer.',
  loadError: 'I could not start just now. Please call or WhatsApp the leasing team, or try again in a moment.',
  chatLog: 'Conversation with ChaiX',
  suggestions: 'Suggested questions',
  waMessage: 'Hi, I am interested in commercial space at SHRINEVA, Bada Lalpur, Chandmari, Varanasi.',
};

export const CHAIX_HI: ChaixText = {
  launcher: 'ChaiX से पूछें',
  launcherAria: 'ChaiX से पूछें, SHRINEVA की लीज़िंग असिस्टेंट',
  promptHelp: 'मैं आपकी कैसे मदद करूँ?',
  promptHelpSub: 'एक शब्द काफ़ी है',
  promptName: 'मेरा नाम ChaiX है',
  online: 'ऑनलाइन',
  examples: ['तीसरी मंज़िल', 'फ़्लोर प्लान', 'किराया', 'पार्किंग', 'लोकेशन'],
  dialog: 'ChaiX, SHRINEVA की लीज़िंग असिस्टेंट',
  title: 'ChaiX',
  subtitle: 'लीज़िंग असिस्टेंट',
  hello: 'नमस्ते, आप क्या जानना चाहेंगे?',
  visit: 'विज़िट तय करें',
  brochure: 'ब्रोशर',
  call: 'कॉल करें',
  placeholder: 'कुछ भी पूछें, एक शब्द काफ़ी है',
  inputLabel: 'आपका सवाल',
  send: 'भेजें',
  close: 'बंद करें',
  switchLabel: 'English',
  switchAria: 'Switch to English',
  switchLang: 'en',
  typing: 'ChaiX का जवाब आ रहा है',
  you: 'आप',
  bot: 'ChaiX',
  formTitle: 'अपना सवाल टीम को भेजें',
  formIntro: 'अपना नाम, मोबाइल नंबर और ईमेल लिखिए। लीज़िंग टीम इनमें से किसी पर जवाब देगी।',
  question: 'आपका सवाल',
  questionPh: 'जैसे: कोचिंग संस्थान के लिए लगभग 3,500 वर्ग फुट चाहिए। कौन सी मंज़िल ठीक रहेगी और प्लान कब देख सकते हैं?',
  errQuestion: 'कृपया अपना सवाल लिखें',
  submit: 'लीज़िंग टीम को भेजें',
  notNow: 'अभी नहीं',
  toTeam: 'टीम को लिखें',
  thanks: (n, p, e) => `धन्यवाद, ${n}। आपका सवाल लीज़िंग टीम तक पहुँच गया है।\n• वे ${e} पर जवाब देंगे या ${p} पर कॉल करेंगे\n• अब तक की बातचीत साथ गई है, इसलिए दोबारा बताने की ज़रूरत नहीं\n• तब तक आप मुझसे कुछ भी पूछ सकते हैं`,
  chatSentWith: 'अब तक की बातचीत साथ में जाती है, इसलिए दोबारा बताने की ज़रूरत नहीं।',
  formHint: 'अपना व्यवसाय, ज़रूरी जगह और पार्किंग की ज़रूरत लिखें तो जवाब ज़्यादा काम का होगा।',
  pinnedAria: 'झटपट सवाल। जवाब के लिए किसी एक पर टैप करें।',
  loadError: 'अभी शुरू नहीं हो पाया। कृपया लीज़िंग टीम को कॉल या WhatsApp करें, या थोड़ी देर बाद कोशिश करें।',
  chatLog: 'ChaiX के साथ बातचीत',
  suggestions: 'सुझाए गए सवाल',
  waMessage: 'नमस्ते, मुझे बड़ा लालपुर, चाँदमारी, वाराणसी में SHRINEVA के किराये या लीज़ की जानकारी चाहिए।',
};
