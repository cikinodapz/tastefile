Build only the **3-Pane SaaS App Shell (Left Rail + Top Utility Bar)** for {{brand}}.
- Left rail (`212px` fixed on desktop, `{{bg}}` surface, `1px solid {{border}}` right divider):
  - Brand header with stacked 3-bar cobalt chevron mark, `{{brand}}` title, and workspace switcher chevron (`⌃⌄`).
  - Ungrouped primary links (`Home`, `Agent`) plus 3 uppercase mono-tracked groups (`REVIEW`: `Goals` active pill, `Reports`, `User activity`, `Flow activity`; `ONBOARDING`: `Flows`, `Checklists`, `Product tours`, `Nudges`, `Message library`; `AUDIENCE`: `Users`, `Segments`).
  - Bottom `Settings /Help` links (`Help Center`, `Setting`) anchored above the `Lazulix` workspace card (green rounded-square icon + `Pro` soft indigo badge).
- Center top utility bar (`52px` height, `{{surface}}` background, `1px solid {{border}}` bottom divider):
  - Left breadcrumb (`Goals • Free Trial Activation`), centered `Search...` input pill with `⌘K` shortcut badge, and right `Need help?` link + 3 square icon buttons (Bell with coral indicator dot, Settings, Chat feedback).
- Below `820px`, convert the left rail into an accessible slide-over sheet with backdrop, `Escape` close, and focus return.
