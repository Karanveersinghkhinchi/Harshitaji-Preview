# Harshita & Nikhil Ji  •  30–31 January 2027
## Local preview
Extract the entire ZIP first. Open dist/index.html in Chrome or Safari. For a server preview run `python -m http.server 8080 --directory dist` from this folder. Open http://localhost:8080 on that computer. All fonts, photos, animation frames, the Hindi folio, soundtrack and calendar are local. Only the Maps link needs the network.

## Music and opening
Tap the envelope once with media volume on. The invitation uses the supplied Chaap Tilak recording. The music button mutes or restores playback. “Back to the cover” resets the playhead and keeps the chosen mute setting. The invitation is silent before the first tap.

The edit begins 69.89 seconds into the recording. The doors swing out on the first impact 3.56 seconds into the edit and clear the couple on the accent at 3.80 seconds. The names finish appearing at the first “Odh Chunariya” entrance at 4.54 seconds. The sung phrase ends around 10.5 seconds. The remaining backing is a mix of the drums, bass and other instruments separated from the recording. The 46.08-second instrumental passage repeats from 19.02 to 65.10 seconds. It contains no repeat of the opening lyric.

Keep dist/music/chaap-tilak.mp3 with dist/soundtrack.js. The cue values are in seconds relative to the edited file. Update them together if changing recordings. The animated cover follows audio playback, with a silent fallback when playback is unavailable. Reduced motion opens the cover immediately. A hosted browser can decode the track for a continuous loop. Opening the extracted files directly uses the native player, which can introduce a brief pause on repeat.

## Album and artwork
All 17 original photographs are unchanged. The scratch pattern opens to an uncropped print. Swipe or use the previous and next buttons. Tap the print to open the larger viewer. Its arrow keys also work on desktop. The full album sizes each row by the actual image ratios. When swapping photos, update photoSize in dist/invitation.js and keep the row counts in album() equal to the photo total.

The Sagai artwork in dist/art/sagai.webp has four square frames in a two-by-two sheet. The matching still is dist/art/3.webp. Keep both versions together for reduced motion and low-data mode.

## Editing guide
- dist/index.html contains the English copy with Hindi alternatives in data-hi, all controls, and the welcome section. The family names and NH monogram come from the supplied invitation. The floral frame is scoped to the welcome page. The opening art is a new interpretation of the couple.
- dist/invitation.js contains the nine programme records in IST, address, guest salutation, countdown target, gallery, paper door transition and scratch interaction. Records sort by date and 24-hour time. Keep each id with its matching still, animation and calendar UID. Update the matching Hindi folio artwork if a printed time changes. If the wedding time changes, also update deadline, the cover and printed art. If dates move outside January 2027 also adapt the day formatter and calendar generator.
- dist/stage.js maps each programme to a grid and playback order. Sheet names, columns, zero-based frame IDs and duration per frame are defined in reels. The Carnival, Sagai and Sangeet tracks have dedicated sheets. Keep the frames inside uniform square cells. The small scale overscan hides seams. Adjust anchors as a percentage of image dimensions when replacing an illustration. Each artwork has a full-size fallback still named 0.webp through 8.webp.
- dist/paper.css contains the paper, frame, font and responsive rules. Change --wine and --pine for brand colors. Keep the font licenses in dist/fonts when redistributing.
- To rebuild the nine start-only calendar entries after an edit, run `node calendar.cjs` in the extracted folder. The code converts explicit India offsets to UTC. No end times have been assumed. An import may open a calendar app, download a file or require a separate import depending on the phone. Replacing the web file cannot change previously imported calendar events.
- To replace the Google Maps search, set mapURL to the verified venue entrance link. The English spelling in the project is transliterated from the Hindi card.
- Guest-Links.html is a separate host utility. Open locally, paste your approved guest-facing URL, add the family name, choose a language and generate a link. Hindi example suffix `?lang=hi#guest=Mehta+Parivaar`. A URL fragment is not an access control. The tool never sends an invite or uploads a guest list.
- No address book, RSVP database, tracking or public telephone numbers are included. Confetti and light effects are local interactions.

## Delivery
Deploy only dist as a static directory after the client approves the audience, artwork, event order and photos. No build step, package install or API keys. This archive includes private photos and names. Keep it with the hosts and production team. A private preview does not give guests access.

## Review before distribution
Check the hotel entrance pin, English name spellings and guest-visible photos with the families. Illustrations are artistic interpretations. Family members and architecture do not establish the appearance of real guests or the venue. Mehndi is a decorative photo reveal only.
Test the final guest link in WhatsApp on iOS and Android, including low-data mode. Open without signing into the production account. Confirm both languages, calendar import at 11:45 PM IST on January 31, the exact map entry point, silent arrival, tap-to-play, the instrumental transition, mute, and the alternative tap reveal. No device-wide speed guarantees are implied.
