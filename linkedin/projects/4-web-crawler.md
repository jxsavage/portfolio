# Web crawler with a fast model in the loop

- Skills: TypeScript, Deno, Chrome Extensions, LLM Integration, Docker
- Associated with: none
- Link: (portfolio page, after the rebuild goes live)

## Description

A web crawler that splits the work the way people do: a fast "System 1" judgment and a reliable "System 2" process.
• The model judges each page: a small, fast decision model classifies its state: ready, still loading, empty or unexpected. The crawler waits, moves on or escalates on that verdict, so a page's quirks never turn into hard-coded waits, retries or special cases.
• Code does the extraction: facts come out only through deterministic code, and only from a page the model has called ready.
• Code takes over the hot paths: where the model's latency or cost was measured as the bottleneck, code handles the page directly. When a site changes and that code stops matching, the model takes the page back and the crawl carries on. The miss is logged and the code repaired afterwards.
• Browser control: a Manifest V3 extension drives the browser over a WebSocket bridge, limited to a fixed set of typed operations. Headed Chromium and Firefox also run in containers, one per profile.
