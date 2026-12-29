/**
 * What the website tells AI assistants in a machine-readable way (called by scripts/build-seo.js):
 *
 *   dist/shrineva/api/property.json                  the facts, floors, distances, documents and answers of the pages, plus the list of tools
 *   dist/shrineva/.well-known/mcp/server-card.json   the card of the site's read-only MCP server (src/api/mcp.php, address /mcp)
 *   dist/shrineva/.well-known/ai-catalog.json        points to the card
 *
 * The same property.json answers the MCP server and the tools a page offers to an assistant inside the browser (src/scripts/agent.js), so all three say the same.
 */
const VERSION = '1.0.0';
const FLOOR_IDS = ['ground', 'first', 'second', 'third', 'fourth', 'terrace'];
const TOOLS = [
  { name: 'get_building_facts', title: 'Building facts', description: 'Key facts about SHRINEVA, a commercial building for rent or lease in Bada Lalpur, Chandmari, Varanasi: address, floors, areas, lift, parking, construction status, contact.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_floor', title: 'One floor', description: 'Area, height, use, lease status, picture and floor plan of one level of SHRINEVA. Floors 1, 2 and 3 are the ones to lease.', inputSchema: { type: 'object', properties: { floor: { type: 'string', enum: FLOOR_IDS, description: 'Which level' } }, required: ['floor'], additionalProperties: false } },
  { name: 'get_location', title: 'Location and distances', description: 'Exact address, Google Maps and directions links, and approximate distances from SHRINEVA to nearby places in Varanasi.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_documents', title: 'Brochure and floor plans', description: 'Links to the SHRINEVA brochure and the floor plans as PDF. No form is needed.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'find_answer', title: 'Find an answer', description: 'Searches the published questions and answers about leasing at SHRINEVA, for example parking, approvals, completion, business types, part of a floor.', inputSchema: { type: 'object', properties: { question: { type: 'string', description: 'The question in plain words, English or Hindi' } }, required: ['question'], additionalProperties: false } },
  { name: 'book_a_visit', title: 'How to book a visit', description: 'How a person can schedule a visit at the building, a phone call or a video call with the leasing team: the form, the phone number and what it asks for. It does not send anything.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
].map((t) => ({ ...t, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }));
/** The same list for the script in every page (src/scripts/agent.js). */
const pageTools = () => JSON.stringify(TOOLS.map(({ annotations: _a, ...t }) => ({ ...t, annotations: { readOnlyHint: true } }))).replace(/</g, '\\u003c');

function agentFiles(c) {
  const url = (p) => (/^https?:/.test(p) ? p : `${c.domain}/${p.replace(/^\//, '')}`);
  const fact = (line) => { const i = line.indexOf(': '); return i > 0 && i < 40 ? { label: line.slice(0, i), value: line.slice(i + 2) } : { label: 'Note', value: line }; };
  // the two large figures of a floor: areas, or its height; "Stairs" on the terrace is told by its other facts
  const stat = (value, note) => (/sq ft/.test(value) ? [{ label: 'Area', value, note }] : /′|\bft\b/.test(value) ? [{ label: 'Height', value, note }] : []);
  const floors = c.floors.map((f) => ({ id: f.id, name: f.title, status: f.statusLabel, text: f.text, facts: [...stat(f.area, f.areaNote), ...stat(f.height, f.heightNote), ...f.facts], picture: url(f.open.src), plan: url(f.plan.src), page: url(`floor-plans#${f.id}`) }));
  const tools = TOOLS;
  if (floors.map((f) => f.id).join() !== FLOOR_IDS.join()) throw new Error('scripts/lib/agent.js: FLOOR_IDS must list the floors of floors.config.ts');
  const data = {
    website: `${c.domain}/`, updated: c.updated, summary: c.summary, facts: c.facts.map(fact),
    status: { asOf: c.status.updated, text: c.status.lead, target: c.status.completion.value, note: c.status.completion.note },
    contact: { phone: c.property.contact.phoneDisplay, whatsapp: `https://wa.me/${c.property.contact.whatsappE164}`, email: c.property.contact.publicEmail, hours: c.property.contact.hoursText },
    floors,
    location: { address: c.property.address.full, latitude: c.property.address.lat, longitude: c.property.address.lng, map: c.property.address.googleMapsUrl, directions: `https://www.google.com/maps/dir/?api=1&destination=${c.property.address.lat},${c.property.address.lng}`, distances: c.distances.map((d) => ({ label: d.name, value: d.value, note: d.note || '' })) },
    documents: [{ title: 'SHRINEVA brochure', url: url(c.brochure.href), pages: c.brochure.pages, size: c.brochure.size }, { title: 'SHRINEVA floor plans', url: url(c.brochure.plansHref), pages: c.brochure.plansPages, size: c.brochure.plansSize }],
    visit: { text: 'A visit at the building, a phone call or a video call can be requested with the form on the website: a day, a time of day, name, mobile number and email. The leasing team calls to confirm. Visits are by appointment.', form: url('location-contact#enquiry'), fields: ['meeting_type', 'preferred_day', 'preferred_time', 'name', 'phone', 'email', 'message'] },
    faq: c.faq.map((f) => ({ question: f.q, answer: f.a })),
    pages: c.pages,
    server: { version: VERSION, instructions: `Facts about ${c.property.brand.name}, a commercial building for rent or lease in Bada Lalpur, Chandmari, Varanasi, India. Read only. The Apollo Hospital opposite is upcoming and not yet open; areas are approximate; rent is not published, so point people to the leasing team for terms.` },
    tools,
  };
  const card = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'in.shrineva/leasing', title: 'SHRINEVA Varanasi', version: VERSION, description: 'Facts, floors, plans and location of SHRINEVA, commercial space for rent in Varanasi.', websiteUrl: `${c.domain}/`,
    icons: [{ src: url('assets/images/favicon-192.png'), mimeType: 'image/png', sizes: ['192x192'] }],
    remotes: [{ type: 'streamable-http', url: `${c.domain}/mcp`, supportedProtocolVersions: ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'] }],
    // Older readers of the card (SEP-1649) look for these
    serverInfo: { name: 'shrineva', title: 'SHRINEVA Varanasi', version: VERSION }, transport: { type: 'streamable-http', endpoint: '/mcp' }, capabilities: { tools: { listChanged: false } }, authentication: { required: false },
    tools: tools.map((t) => ({ name: t.name, title: t.title, description: t.description })),
  };
  if (card.description.length > 100) throw new Error('server card: the description may have 100 characters at most');
  const catalog = { specVersion: '1.0', host: { displayName: 'SHRINEVA', identifier: c.domain.replace('https://', '') }, entries: [{ identifier: `urn:air:${c.domain.replace('https://', '')}:leasing:mcp`, displayName: 'SHRINEVA Varanasi', type: 'application/mcp-server-card+json', url: `${c.domain}/mcp/server-card` }] };
  return { data, card, catalog };
}
module.exports = { agentFiles, pageTools };
