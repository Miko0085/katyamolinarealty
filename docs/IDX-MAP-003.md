# IDX-MAP-003 — List-only pagination correction

Owner requested List + map to load by pages, while keeping Grid and standalone Map behavior. List uses existing 24-row search and numbered pager below the cards. The adjacent interactive map shows the same page's mappable records and fits their bounds after loading. Pan/zoom in List does not trigger a new MLS query; standalone Map continues viewport search and clustering. Grid remains unchanged. Existing search window cap remains. Browser QA pending.
