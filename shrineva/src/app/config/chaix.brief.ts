/**
 * ChaiX: the one-sentence answers.
 *
 * A visitor who types one line ("size?", "lift?", "kiraya kitna hai") gets one sentence back, with a "More detail" button that opens the
 * full answer (chaix.knowledge.ts). BRIEF holds the sentence for every topic that has a full answer. QUICK holds the small questions that
 * need nothing more than a sentence. Rules are the same as in chaix.knowledge.ts: facts only, no rent figure, Apollo is always "upcoming",
 * the completion month is a target and subject to approvals. scripts/test-chaix.js checks every sentence in both languages.
 */
import { MARKETING_AREA, PLAN, PROPERTY } from './property.config';

interface Two { en: string; hi: string }
const n = (v: number): string => v.toLocaleString('en-IN');
const G = MARKETING_AREA.grossNum, C = MARKETING_AREA.carpetNum;
const P = PROPERTY.contact.phoneDisplay, MAIL = PROPERTY.contact.publicEmail;
const LIFT = parseInt(PLAN.lift.capacity, 10);

const floor = (en: string, hi: string): Two => ({
  en: `The ${en} floor is available: about ${n(G)} sq ft gross (about ${n(C)} sq ft carpet), handed to you as an open shell with a glass front.`,
  hi: `${hi} मंज़िल उपलब्ध है: लगभग ${n(G)} वर्ग फुट ग्रॉस (लगभग ${n(C)} वर्ग फुट कारपेट), काँच के फ्रंट वाली खुली शेल मंज़िल।`,
});
const biz = (en: string, hi: string): Two => ({
  en: `Yes, ${en}; your use still needs its own approvals.`,
  hi: `हाँ, ${hi}; आपके उपयोग के लिए ज़रूरी अनुमतियाँ अलग से लेनी होंगी।`,
});
const open = (en: string, hi: string): Two => ({
  en: `${en} not confirmed yet, so tell us what you need and the leasing team will check it for you.`,
  hi: `${hi} अभी तय नहीं है; अपनी ज़रूरत बताइए, लीज़िंग टीम जाँच कर बताएगी।`,
});

export const BRIEF: Record<string, Two> = {
  overview: { en: 'SHRINEVA is a commercial building for lease in Bada Lalpur, Varanasi: covered parking below and three open floors above, opposite the upcoming Apollo Hospital.', hi: 'SHRINEVA बड़ा लालपुर, वाराणसी में लीज़ के लिए एक कमर्शियल बिल्डिंग है: नीचे कवर्ड पार्किंग और ऊपर तीन खुली मंज़िलें, निर्माणाधीन Apollo Hospital के सामने।' },
  areas: { en: `Each floor is about ${n(G)} sq ft gross, or about ${n(C)} sq ft carpet.`, hi: `हर मंज़िल लगभग ${n(G)} वर्ग फुट ग्रॉस, यानी लगभग ${n(C)} वर्ग फुट कारपेट की है।` },
  floors: { en: 'There are three commercial floors above a ground level with parking.', hi: 'पार्किंग वाले ग्राउंड लेवल के ऊपर तीन कमर्शियल मंज़िलें हैं।' },
  availability: { en: 'Floors 1, 2 and 3 are all available to lease, whole or in part.', hi: 'मंज़िल 1, 2 और 3 तीनों लीज़ के लिए उपलब्ध हैं, पूरी या उनका हिस्सा।' },
  'lease-options': { en: 'You can lease a whole floor, part of a floor, or more than one floor.', hi: 'आप पूरी मंज़िल, मंज़िल का हिस्सा, या एक से ज़्यादा मंज़िलें लीज़ पर ले सकते हैं।' },
  condition: { en: 'The floors are given as open shells, and you do the fit-out to suit your business.', hi: 'मंज़िलें खुली शेल के रूप में दी जाती हैं, और फिट-आउट आप अपने व्यवसाय के हिसाब से करते हैं।' },
  floorplate: { en: 'Each floor is one open plan, and every column is marked on the floor plan.', hi: 'हर मंज़िल एक खुला प्लान है, और हर कॉलम फ़्लोर प्लान पर दर्शाया गया है।' },
  'glass-front': { en: `Yes, the road side of each floor is a glass front, ${PLAN.typical.frontage.split(' ')[0]} wide and facing north.`, hi: `हाँ, हर मंज़िल की सड़क वाली तरफ़ ${PLAN.typical.frontage.split(' ')[0]} चौड़ा, उत्तरमुखी काँच का फ्रंट है।` },
  height: { en: 'Floors 1 to 3 are about 11′-6″ floor to floor, and the ground level is about 9′-6″.', hi: 'मंज़िल 1 से 3 की मंज़िल से मंज़िल की ऊँचाई लगभग 11′-6″ है, और ग्राउंड लेवल की लगभग 9′-6″।' },
  'suitable-floor': { en: 'All three floors have the same plan, so pick the one you like best on a visit.', hi: 'तीनों मंज़िलों का प्लान एक जैसा है, इसलिए विज़िट पर जो पसंद आए, वही चुनिए।' },
  parking: { en: 'Yes, there is covered parking for 12+ cars at ground level.', hi: 'हाँ, ग्राउंड लेवल पर 12+ कारों की कवर्ड पार्किंग है।' },
  'two-wheeler': { en: 'The number of two-wheeler spaces is not confirmed yet; the leasing team will tell you what can be arranged.', hi: 'दोपहिया की जगहों की संख्या अभी तय नहीं है; क्या व्यवस्था हो सकती है, यह लीज़िंग टीम बताएगी।' },
  lift: { en: `Yes, one ${LIFT}-passenger lift serves every level, next to the staircase.`, hi: `हाँ, सीढ़ी के पास ${LIFT} यात्रियों की एक लिफ्ट है, जो हर स्तर तक जाती है।` },
  fire: { en: 'Yes, every level has a fire exit at the rear, marked on the plan.', hi: 'हाँ, हर स्तर पर पीछे की ओर फायर एक्ज़िट है, जो प्लान पर दर्शाया गया है।' },
  ground: { en: 'The ground level is covered, about 3,000 sq ft, and holds the parking and the two entries to the lift.', hi: 'ग्राउंड लेवल कवर्ड है, लगभग 3,000 वर्ग फुट, जहाँ पार्किंग और लिफ्ट तक जाने के दो रास्ते हैं।' },
  vastu: { en: 'Yes, the building faces north and the layout is Vastu compliant.', hi: 'हाँ, इमारत उत्तरमुखी है और लेआउट वास्तु के अनुरूप है।' },
  road: { en: 'It stands on a 24 m (about 80 ft) wide road, facing north, with about 50 ft of plot frontage.', hi: 'यह 24 मीटर (लगभग 80 फ़ीट) चौड़ी सड़क पर है, उत्तरमुखी, और प्लॉट का फ्रंटेज लगभग 50 फ़ीट है।' },
  plot: { en: `The plot is about ${PLAN.plot.areaSqM} sq m (about 5,650 sq ft): 49′-5½″ wide and 115′-6½″ deep.`, hi: `प्लॉट लगभग ${PLAN.plot.areaSqM} वर्ग मीटर (लगभग 5,650 वर्ग फुट) का है: 49′-5½″ चौड़ा और 115′-6½″ गहरा।` },
  setbacks: { en: 'Yes, the building is open on all four sides, and the exact setbacks are on the ground plan.', hi: 'हाँ, इमारत चारों तरफ़ से खुली है, और सटीक सेटबैक ग्राउंड प्लान पर दिए हैं।' },
  visibility: { en: 'Your name can face the 24 m road; the sign size and position are agreed with the leasing team.', hi: 'आपका नाम 24 मीटर चौड़ी सड़क की ओर दिख सकता है; साइन का आकार और जगह लीज़िंग टीम के साथ तय होती है।' },
  location: { en: 'Plot D-15, Bada Lalpur, opposite the upcoming Apollo Hospital, Chandmari, Varanasi 221003.', hi: 'प्लॉट D-15, बड़ा लालपुर, निर्माणाधीन Apollo Hospital के सामने, चाँदमारी, वाराणसी 221003।' },
  nearby: { en: 'The upcoming Apollo Hospital is about 50 m away, NIFT Varanasi about 100 m, the Trade Centre about 330 m and the Ring Road about 1 km.', hi: 'निर्माणाधीन Apollo Hospital लगभग 50 मीटर, NIFT वाराणसी लगभग 100 मीटर, ट्रेड सेंटर लगभग 330 मीटर और रिंग रोड लगभग 1 किमी दूर है।' },
  footfall: { en: 'The spot has high footfall potential, with the upcoming Apollo Hospital opposite and NIFT about 100 m away.', hi: 'यहाँ उच्च फुटफॉल संभावना है: सामने निर्माणाधीन Apollo Hospital और लगभग 100 मीटर पर NIFT।' },
  apollo: { en: 'The upcoming Apollo Hospital is directly opposite, about 50 m away; it is under construction and not open yet.', hi: 'निर्माणाधीन Apollo Hospital ठीक सामने, लगभग 50 मीटर दूर है; यह अभी खुला नहीं है।' },
  nift: { en: 'NIFT Varanasi is about 100 m from the building.', hi: 'NIFT वाराणसी इमारत से लगभग 100 मीटर दूर है।' },
  trade: { en: 'The Varanasi Trade Centre is about 330 m away, along the same road.', hi: 'वाराणसी ट्रेड सेंटर इसी सड़क पर लगभग 330 मीटर दूर है।' },
  ring: { en: 'The Ring Road (NH 135B) is about 1 km away by road.', hi: 'रिंग रोड (NH 135B) सड़क मार्ग से लगभग 1 किमी दूर है।' },
  status: { en: 'It is under construction; completion is targeted for March 2027, subject to approvals.', hi: 'यह निर्माणाधीन है; पूरा होने का लक्ष्य मार्च 2027 है, अनुमतियों के अधीन।' },
  photos: { en: 'The home page has photographs of the site as it stood in November 2026.', hi: 'होम पेज पर नवंबर 2026 की साइट की तस्वीरें हैं।' },
  approvals: { en: 'The leasing team shares the approval status and the documents with you directly, before you decide.', hi: 'स्वीकृतियों की स्थिति और दस्तावेज़ लीज़िंग टीम आपको फ़ैसले से पहले सीधे देती है।' },
  power: open('The power load and backup are', 'बिजली का लोड और बैकअप'),
  water: open('The washroom positions and water supply are', 'वॉशरूम की जगह और पानी की व्यवस्था'),
  hvac: open('The air-conditioning provision is', 'एयर-कंडीशनिंग की व्यवस्था'),
  internet: open('The internet and fibre connection is', 'इंटरनेट और फ़ाइबर कनेक्शन'),
  loading: open('The floor loading for heavy equipment is', 'भारी उपकरणों के लिए फ़्लोर लोडिंग'),
  loadunload: open('The loading and unloading arrangement is', 'लोडिंग और अनलोडिंग की व्यवस्था'),
  security: open('The security and CCTV arrangement is', 'सुरक्षा और CCTV की व्यवस्था'),
  rent: { en: 'Rent depends on the floor and the area you take, and the leasing team gives it to you directly.', hi: 'किराया मंज़िल और क्षेत्रफल पर निर्भर है, और लीज़िंग टीम आपको सीधे बताती है।' },
  sale: { en: 'The floors are offered on lease, not for sale.', hi: 'मंज़िलें लीज़ पर दी जा रही हैं, बिक्री के लिए नहीं।' },
  businesses: { en: 'It suits clinics and labs, banks, offices, coaching centres, showrooms and cafés; tell me yours and I will show how it fits.', hi: 'यह क्लिनिक और लैब, बैंक, ऑफिस, कोचिंग, शोरूम और कैफ़े के लिए उपयुक्त है; अपना व्यवसाय बताइए।' },
  healthcare: biz('a clinic or lab fits well on one floor, with a lift, parking and the upcoming Apollo Hospital opposite', 'एक मंज़िल पर क्लिनिक या लैब अच्छी तरह बैठती है: लिफ्ट, पार्किंग और सामने निर्माणाधीन Apollo Hospital'),
  banks: biz('a bank branch fits on part of one floor, with a glass front on the 24 m road, a lift and covered parking', 'मंज़िल के एक हिस्से में बैंक शाखा बैठ जाती है: 24 मीटर चौड़ी सड़क पर काँच का फ्रंट, लिफ्ट और कवर्ड पार्किंग'),
  office: biz('one open floor takes desks, cabins and a meeting room, with a glass front and covered parking', 'एक खुली मंज़िल पर डेस्क, केबिन और मीटिंग रूम आ जाते हैं, काँच के फ्रंट और कवर्ड पार्किंग के साथ'),
  retail: biz('a showroom gets a 40 ft glass front on a 24 m road and one open floor for display', 'शोरूम को 24 मीटर चौड़ी सड़क पर 40 फ़ीट का काँच का फ्रंट और डिस्प्ले के लिए एक खुली मंज़िल मिलती है'),
  food: biz('a café or restaurant fits on one floor, with a glass front, a lift and covered parking', 'एक मंज़िल पर कैफ़े या रेस्तरां बैठ जाता है: काँच का फ्रंट, लिफ्ट और कवर्ड पार्किंग'),
  coaching: biz('one floor takes several classrooms with a reception, about 100 m from NIFT', 'एक मंज़िल पर रिसेप्शन के साथ कई क्लासरूम आ जाते हैं, NIFT से लगभग 100 मीटर दूर'),
  wellness: biz('a gym or yoga centre can use one open floor of about 3,500 sq ft gross', 'जिम या योग केंद्र लगभग 3,500 वर्ग फुट ग्रॉस की एक खुली मंज़िल ले सकता है'),
  'other-use': { en: 'Tell us the exact use, and the leasing team will confirm whether the floor and the approvals suit it.', hi: 'सटीक उपयोग बताइए; मंज़िल और अनुमतियाँ उसके लिए ठीक हैं या नहीं, यह लीज़िंग टीम बताएगी।' },
  floorplans: { en: 'You can open the ground plan and the plan of floors 1 to 3 on the floor plans page, or download both as one PDF.', hi: 'फ़्लोर प्लान पेज पर ग्राउंड और मंज़िल 1 से 3 का प्लान देखा जा सकता है, या दोनों को एक PDF में डाउनलोड किया जा सकता है।' },
  explorer: { en: 'On the home page, pick your business and turn the furnished floor in 3D.', hi: 'होम पेज पर अपना व्यवसाय चुनिए और सजी हुई मंज़िल को 3D में घुमाकर देखिए।' },
  walkthrough: { en: 'The walkthrough page has the film and a stop-by-stop tour from the road to the lift lobby.', hi: 'वॉकथ्रू पेज पर फ़िल्म और सड़क से लिफ्ट लॉबी तक का टूर है।' },
  brochure: { en: 'The brochure is a PDF with the plans, areas, location and contacts, and it downloads straight away.', hi: 'ब्रोशर एक PDF है जिसमें प्लान, क्षेत्रफल, लोकेशन और संपर्क हैं, और वह तुरंत डाउनलोड होती है।' },
  spec: { en: 'In short: three floors of about 3,500 sq ft gross, 11′-6″ floor to floor, an 8-passenger lift, covered parking and a fire exit on every level.', hi: 'संक्षेप में: लगभग 3,500 वर्ग फुट ग्रॉस की तीन मंज़िलें, 11′-6″ की ऊँचाई, 8 यात्रियों की लिफ्ट, कवर्ड पार्किंग और हर स्तर पर फायर एक्ज़िट।' },
  visit: { en: 'Yes, visits are by appointment: choose a day and the team will call to confirm the time.', hi: 'हाँ, विज़िट अपॉइंटमेंट से होती है: दिन चुनिए, टीम समय तय करने के लिए कॉल करेगी।' },
  contact: { en: `Call or WhatsApp ${P}, or email ${MAIL}.`, hi: `${P} पर कॉल या WhatsApp कीजिए, या ${MAIL} पर ईमेल कीजिए।` },
  broker: { en: `Yes, brokers are welcome: share your client's requirement on ${P}.`, hi: `हाँ, ब्रोकर का स्वागत है: अपने क्लाइंट की ज़रूरत ${P} पर बताइए।` },
  'floor-1': floor('first', 'पहली'),
  'floor-2': floor('second', 'दूसरी'),
  'floor-3': floor('third', 'तीसरी'),
};

/** Small questions that a single sentence answers completely. `link` is one of the ready-made buttons in chaix.knowledge.ts ACTIONS. */
export interface Quick { id: string; title: string; keys: string[]; a: Two; link?: string[]; next?: string[] }
export const QUICK: Quick[] = [
  { id: 'total-area', title: 'Total area', keys: ['total area', 'total carpet', 'total carpet area', 'total built up', 'total built up area', 'total size', 'total space', 'whole building', 'entire building', 'full building', 'all floors area', 'area of all floors', 'all three floors', 'three floors together', 'building size', 'building area', 'size of the building', 'area of the building', 'how big is the building', 'kul area', 'total sqft', 'total kitna area', 'pura building', 'poori building'],
    a: { en: `The three floors together are about ${n(G * 3)} sq ft gross, or about ${n(C * 3)} sq ft carpet.`, hi: `तीनों मंज़िलें मिलाकर लगभग ${n(G * 3)} वर्ग फुट ग्रॉस, यानी लगभग ${n(C * 3)} वर्ग फुट कारपेट हैं।` }, link: ['plans'], next: ['lease-options', 'rent'] },
  { id: 'floor-size', title: 'Length and width of a floor', keys: ['floor plan size', 'plan size', 'size of the plan', 'size of the floor plan', 'floor plan dimension', 'floor plan dimensions', 'floor plan measurement', 'plan dimension', 'floor plan length', 'floor plan width', 'naksha size', 'floor plan ka size', 'length', 'breadth', 'length and width', 'length and breadth', 'length width', 'length breadth', 'width of the floor', 'length of the floor', 'floor width', 'floor length', 'floor dimension', 'dimension of the floor', 'dimension of a floor', 'dimension of each floor', 'floor measurement', 'how wide is the floor', 'how long is the floor', 'how wide is each floor', 'lambai', 'chaudai', 'lambai chaudai', 'size in feet', 'floor ki lambai', 'floor ki chaudai', 'लंबाई', 'लम्बाई'],
    a: { en: 'Each floor is 35′-6″ wide and 84′-6″ long between the outer columns, with a 40′-6″ glass front on the road.', hi: 'हर मंज़िल बाहरी कॉलमों के बीच 35′-6″ चौड़ी और 84′-6″ लंबी है, और सड़क की ओर 40′-6″ का काँच का फ्रंट है।' }, link: ['plansPdf', 'plans'], next: ['floorplate', 'height'] },
  { id: 'plan-pdf', title: 'Floor plan PDF', keys: ['floor plan pdf', 'plan pdf', 'plans pdf', 'pdf of the plan', 'pdf of floor plan', 'download plan', 'download the plan', 'download floor plan', 'download the floor plan', 'send floor plan', 'send me the floor plan', 'send plan', 'send the plan', 'share floor plan', 'floor plan bhejo', 'plan bhejo', 'naksha bhejo', 'naksha pdf', 'floor plan download', 'get the floor plan', 'get floor plan', 'plan download'],
    a: { en: 'Here is the floor plan PDF: the Google location, the ground level and floors 1 to 3.', hi: 'यह रही फ़्लोर प्लान PDF: Google लोकेशन, ग्राउंड लेवल और मंज़िल 1 से 3।' }, link: ['plansPdf', 'plans'], next: ['areas', 'visit'] },
  { id: 'map-link', title: 'Google Maps link', keys: ['map', 'google map', 'google maps', 'map link', 'maps link', 'google map link', 'google location', 'location link', 'location pin', 'send location', 'send the location', 'share location', 'location bhejo', 'gps', 'coordinates', 'coordinate', 'live location', 'नक्शे'],
    a: { en: 'Here is the exact spot on Google Maps: Plot D-15, opposite the upcoming Apollo Hospital.', hi: 'यह रही Google Maps पर सटीक जगह: प्लॉट D-15, निर्माणाधीन Apollo Hospital के सामने।' }, link: ['map', 'directions'], next: ['nearby', 'visit'] },
  { id: 'pincode', title: 'PIN code', keys: ['pin code', 'pincode', 'postal code', 'zip code', 'zip', 'पिन कोड', 'पिनकोड'],
    a: { en: 'The PIN code is 221003.', hi: 'पिन कोड 221003 है।' }, link: ['map'], next: ['location'] },
  { id: 'landmark', title: 'Landmark', keys: ['landmark', 'nearest landmark', 'which landmark', 'kiske samne', 'kiske paas', 'opposite what', 'opposite to'],
    a: { en: 'The landmark is the upcoming Apollo Hospital, directly opposite, with NIFT Varanasi about 100 m away.', hi: 'लैंडमार्क ठीक सामने निर्माणाधीन Apollo Hospital है, और NIFT वाराणसी लगभग 100 मीटर दूर है।' }, link: ['map'], next: ['nearby'] },
  { id: 'hours', title: 'When to call or visit', keys: ['timing', 'timings', 'opening hours', 'office hours', 'working hours', 'visiting hours', 'visit timing', 'visit timings', 'what time', 'when can i call', 'when can i visit', 'call timing', 'open today', 'open now', 'open on sunday', 'sunday', 'weekend', 'kitne baje', 'kab call', 'समय'],
    a: { en: 'Call or WhatsApp any day between 8 am and 10 pm, and visit by appointment.', hi: 'किसी भी दिन सुबह 8 से रात 10 बजे के बीच कॉल या WhatsApp कीजिए; विज़िट अपॉइंटमेंट से होती है।' }, link: ['call', 'whatsapp', 'visit'], next: ['visit'] },
  { id: 'lease-terms', title: 'Lease period, deposit and lock-in', keys: ['deposit', 'security deposit', 'advance', 'advance amount', 'lock in', 'lock in period', 'lockin', 'escalation', 'lease period', 'lease term', 'lease tenure', 'lease duration', 'tenure', 'minimum lease', 'how many years', 'how long is the lease', 'long lease', 'long term lease', 'long term', 'agreement', 'rent agreement', 'lease agreement', 'notice period', 'rent free', 'rent free period', 'fit out period', 'kitne saal'],
    a: { en: 'Long leases are welcome, and the deposit, lock-in and yearly increase are agreed with the leasing team.', hi: 'लंबी लीज़ का स्वागत है; डिपॉज़िट, लॉक-इन और सालाना बढ़ोतरी लीज़िंग टीम के साथ तय होती है।' }, link: ['callback', 'call'], next: ['rent', 'lease-options'] },
  { id: 'min-area', title: 'Smallest area', keys: ['minimum area', 'minimum size', 'minimum space', 'smallest', 'smallest area', 'smallest space', 'small space', 'small office', 'small shop', 'small area', 'half floor', 'half a floor', 'part floor', 'part of a floor', 'one room', 'single room', 'one cabin', 'chhota', 'chota', 'aadha floor'],
    a: { en: 'You can take part of a floor; tell us the size you need and the team will mark it on the plan.', hi: 'आप मंज़िल का हिस्सा भी ले सकते हैं; ज़रूरत का आकार बताइए, टीम उसे प्लान पर दिखा देगी।' }, link: ['plans', 'callback'], next: ['areas', 'rent'] },
  { id: 'seats', title: 'How many people fit', keys: ['how many seats', 'how many people', 'how many desks', 'how many workstation', 'how many students', 'how many person', 'how many persons', 'how many employees', 'how many staff', 'seating', 'seating capacity', 'number of seats', 'workstation', 'workstations', 'capacity of the floor', 'floor capacity', 'kitne log', 'kitne seat', 'kitne bacche', 'kitne students'],
    a: { en: 'In our sample layouts, one floor takes an office of 28 desks with cabins, a café of 81 seats, or classrooms for 138 students.', hi: 'हमारे नमूना लेआउट में एक मंज़िल पर केबिन के साथ 28 डेस्क का ऑफिस, 81 सीटों का कैफ़े, या 138 छात्रों के क्लासरूम आते हैं।' }, link: ['explore', 'plansPdf'], next: ['areas', 'condition'] },
  { id: 'entries', title: 'Entries', keys: ['entrance', 'entry', 'entries', 'how many entrances', 'how many entry', 'gate', 'gates', 'main gate', 'main entrance', 'separate entry', 'separate entrance', 'rasta andar', 'pravesh', 'प्रवेश'],
    a: { en: 'Two walkways, one on the west and one on the east, lead from the road to the lift and stairs.', hi: 'पश्चिम और पूर्व की दो पैदल राहें सड़क से लिफ्ट और सीढ़ियों तक जाती हैं।' }, link: ['plans'], next: ['lift', 'parking'] },
  { id: 'roof', title: 'Roof', keys: ['roof', 'rooftop', 'roof top', 'terrace', 'chhat', 'mobile tower', 'fourth floor', '4th floor'],
    a: { en: 'Only floors 1, 2 and 3 are offered here, so please ask the leasing team about the roof.', hi: 'यहाँ केवल मंज़िल 1, 2 और 3 दी जा रही हैं; छत के बारे में लीज़िंग टीम से पूछिए।' }, link: ['callback'], next: ['availability'] },
];
