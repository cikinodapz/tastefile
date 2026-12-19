Build only the **3-Pane Copilot Workspace Shell & Thread Switcher** for {{brand}}.
- Desktop grid (`>= 1120px`): `248px` left thread rail (`{{bg}}`), `minmax(0, 1fr)` center thread workspace, and toggleable `340px` right inspector (`{{surface}}`) separated by `1px solid {{border}}` hairlines.
- Left rail includes `{{brand}}` wordmark, a `New Thread` button, and a list of clickable engineering threads showing title, mono branch tag, and timestamp.
- Below `860px`, turn the left rail into an accessible slide-over `role="dialog"` drawer with backdrop scrim, `Escape` dismissal, and focus return.
- Avoid purple gradients, glowing indicators, and sparkle icons.
