/**
 * Tools for an AI assistant inside the visitor's own browser (WebMCP, https://webmachinelearning.github.io/webmcp/), written into every page by scripts/prerender.js.
 *
 * Browsers without such an assistant leave this script at its second line. With one, the page offers the same read-only tools as the site's MCP server (the list comes
 * from scripts/lib/agent.js at build time and the answers from /mcp, src/api/mcp.php) and one that opens the visit form, filled in as far as the visitor has said.
 * No tool ever sends the form: the visitor reads it and presses the button. The forms themselves also carry toolname and tooldescription.
 */
(function (w, d, tools) {
  var hosts = [d.modelContext, navigator.modelContext].filter(function (m, i, all) { return m && typeof m.registerTool === 'function' && all.indexOf(m) === i; });
  if (!hosts.length) return;
  function add(t, run) {
    hosts.forEach(function (m) {
      try {
        var p = m.registerTool({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema, annotations: t.annotations, execute: function (a) { return Promise.resolve(run(a || {})); } });
        if (p && p.catch) p.catch(function () {});
      } catch (e) { /* a newer or older version of the draft: the page works without it */ }
    });
  }
  tools.forEach(function (t) {
    if (t.name === 'book_a_visit') return;                                                   // here the form itself can be opened
    add(t, function (a) {
      return fetch('/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: t.name, arguments: a } }) })
        .then(function (r) { return r.json(); }).then(function (r) { return r.result || { isError: true, content: [{ type: 'text', text: (r.error || {}).message || 'No answer' }] }; });
    });
  });
  add({
    name: 'open_visit_form', title: 'Open the visit form', annotations: { readOnlyHint: false, destructiveHint: false },
    description: 'Opens the form for a visit at the building, a phone call, a video call or a question and fills in what the visitor has said. It does not send it: the visitor checks the form and presses the button.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      meeting_type: { type: 'string', enum: ['site', 'phone', 'video', 'question'], description: 'How to meet' }, preferred_day: { type: 'string', description: 'Day as YYYY-MM-DD, within 60 days' },
      preferred_time: { type: 'string', enum: ['morning', 'afternoon', 'evening'], description: 'Time of day' }, name: { type: 'string', description: 'Full name' },
      phone: { type: 'string', description: 'Indian mobile number, 10 digits' }, email: { type: 'string', description: 'Email address' }, message: { type: 'string', description: 'Note or question' } } }
  }, function (a) {
    w.__svVisit = a;                                                                         // read by the form when it opens (lead-form.component.ts)
    var open = function () { w.dispatchEvent(new CustomEvent('open-booking-popup', { detail: { path: a.meeting_type === 'question' ? 'query' : 'visit', source: 'assistant' } })); }, then = w.__svReady;
    if (d.documentElement.getAttribute('data-app') === 'ready') open();
    else { w.__svReady = function () { then(); open(); }; w.__svStart(); }                    // the app is not awake yet: start it, then open
    return { content: [{ type: 'text', text: 'The form is open on the page. The visitor has to check it and press the button to send it.' }] };
  });
})(window, document, __TOOLS__);
