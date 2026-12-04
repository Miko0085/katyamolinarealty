# Rent Search — filters and catalogue grid
Owner decision O-4: filters + grid, without mandatory split map. Existing demo search, range/type/advanced filters, sort, favorites and saved search retained. Grid 4/3/2/1, no nested scrolling, six existing rental records, shared property links. Buy markup and map controls unchanged; shared catalogue JS now tolerates missing map elements on Rent. No live MLS integration. This is a prototype implementation based on the approved layout description, not an independently verified pixel match to local WordPress 8081. Browser interaction and responsive acceptance pending.

## Owner correction
Grid is the default view, not the exclusive view. Restore List (split listing cards and map on desktop; stacked on narrow screens) and Map (map only), with synchronized existing filters and illustrative map pins. No change to Buy view behavior. Runtime and visual QA pending.

## Stable search controls
Owner clarification: search, filters, count, sorting and view switcher stay above the results at the same full content width in Grid, List and Map. Only the results region changes layout. Buy remains unchanged. Browser acceptance pending.

## Buy / Rent parity
Owner requested identical catalogue presentation. Both routes now use property-catalog.css and identical catalogue markup except heading and data-mode. Grid is default, List splits results and map, Map is map-only; full-width controls remain stable. Existing shared catalog.js retains transaction-specific records, price presets, monthly rent formatting, buy-only HOA filter and separate saved searches. Old rent-catalog.css retained unreferenced for rollback. Browser acceptance pending.
