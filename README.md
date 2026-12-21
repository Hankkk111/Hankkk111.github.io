# hank-wang

My personal site. Plain HTML, CSS and JavaScript, no build step.

    python3 -m http.server 8000    # then open http://localhost:8000

## Adding things

- **Photo:** save a square picture as `assets/photo.jpg` and uncomment the photo line in the About section of `index.html`.
- **Resume:** replace `assets/Hank-Wang-resume.pdf` with a file of the same name.
- **Video:** save `assets/intro.mp4` and a still as `assets/intro.jpg`, then uncomment the video lines in the About section.
- **Visit counter:** results are at hank-wang-nz.goatcounter.com. The account name is `CODE` at the top of `extras.js`; it uses no cookies, and nothing loads if `CODE` is empty.
- **Custom domain:** replace `https://hankkk111.github.io/` in `index.html`, `robots.txt` and `sitemap.xml`.

## The demos

`demos/` holds versions of four projects that run entirely in the browser. Inventory, booking and the assistant are the projects' real front ends; the blog is its real API description in Swagger UI. A script in each one (`demos-src/*/api.js`, or `search.js` for the assistant) answers requests with the same rules and messages as the real server, using sample data. To rebuild them, see `demos-src/build.sh`.

## The Christmas spending study

`analysis/` has the data and SQL. The chart reads its numbers from the table under it in `index.html`. Stats NZ publishes December 2026 on 26 January 2027: add the new row, then compare it with the forecast.

## How the sky works

`script.js` works out where the sun is over Auckland for the chosen minute, then blends four palettes (night, dawn, day, dusk) from its height. The view looks south from the North Shore, so the stars turn around the south celestial pole and the Southern Cross is in its real position. Opening the page plays the last fourteen hours; people who ask their device for less motion get a still picture and the slider.

## How the dive works

`dive.js` runs one shoal of fish through the whole projects section. For each project it draws a sign off screen (see `SIGNS`), finds an evenly spaced place in it for every fish, and lets them swim there. Between projects they school loosely and keep away from the pointer, the ray and the orca. Slower machines get fewer fish.

To add a project, copy an `<article class="project">` in `index.html`, set `data-shape` to a sign and `data-tint` to a colour, and add a link to the index list and the depth rail.

## How the match works

`try.js` draws the rugby scene between About and Contact on one canvas. The players are jointed figures: `STRIDE` holds one sprinting step, and `HURDLE`, `LEAP`, `FLY`, `DROP`, `LAND`, `FLAT` and `KNEEL` are the poses in between. It plays by itself on arrival and hurries if you scroll faster. The boards around the pitch carry the names in `BOARDS`, and the big word is `word` in `letters`. People who ask their device for less motion get one still picture.

## Portal and hidden heroes

`portal.js` runs when someone picks a project from the list or the depth rail. A WebGL shader draws the whirlpool, a small canvas on top draws the spearfisher, and the page moves while the water covers it. Without WebGL, or for people who ask for less motion, the links simply scroll.

`heroes.js` hides three original characters in the harbour: the caped pigeon on the Sky Tower, the tower itself, and a giant kiwi behind the city (click any building). They also work from the keyboard.

`secrets.js` adds nine more surprises further down the page and shows a small note that counts all twelve. The list, with the line shown for each, is `LINES` at the top of that file. To remove one, delete its line and the block that calls it.
