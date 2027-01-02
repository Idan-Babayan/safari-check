# safari-check

Touches on simulated phones, for [idanlab.dev](https://idanlab.dev): Safari on the iPhone simulator (iOS 26.5 and 27.2) and Chrome on an Android emulator, on GitHub's machines. A phone-sized window of a desktop browser has no bar that moves and sends none of Safari's extra clicks, so a change to anything a finger does is checked here before it goes to production.

The fingers are put on the glass by the phone's own system, so the browser and its bars answer them. The site is read as it is deployed, with nothing put into it but a recorder that only listens.

## Run it

1. Push the change to `dev`, and wait until [the preview](https://dev.idanlab.pages.dev) serves it.
2. Start the check with "Run workflow" on [its page](https://github.com/Idan-Babayan/safari-check/actions/workflows/check.yml), or:

   ```sh
   gh workflow run check.yml -R Idan-Babayan/safari-check
   ```

   It takes three inputs, and the defaults are the whole check on the preview:

   | Input | Says | Default |
   | --- | --- | --- |
   | `phones` | which phones | `["android","ios26","ios27"]` |
   | `parts` | which tests | `menu picture press search 404 landings` |
   | `site` | which site | `https://dev.idanlab.pages.dev` |

3. Read the run's page. Each phone sums itself up there, and at the end of its log on the lines that start with `#####`. The run is green when nothing failed. The files kept with the run hold the screenshots, and the log says what the phone and the page did at every step. `bash tools/summary.sh` prints the same summary in a terminal, with every failure.

Android takes about 30 minutes, and an iPhone 45 to 55, over a quarter of that waiting for the Mac to settle after its phone has booted. The wait for a Mac comes on top.

## What it tests

- `menu`: the phone menu, upright and sideways both ways round, with the browser's bar large and small. The list scrolls to its end, the icons at its foot are clear of the phone's own bar and answer a tap, and a turn shuts the menu and leaves the page alive.
- `picture`: a picture opened from a writeup.
  - It shows no caption, its button wears no focus ring after a tap, and the arrows in both zoom buttons, the writeup's and its own, wear the site's ink in both themes. On an iPhone alone it has `touch-action: none` as well.
  - It stays under two fingers and under one, quick or slow, while nothing else moves or changes size. It shuts only on a tap, its button, Escape, Android's back gesture or a turn, and the writeup is then where it was and as large as it was.
  - A press of one second on its button shuts it too, a swipe begun while it shuts is left to the browser, and Android's Back twice shuts it, each with the page still alive afterwards. How far an iPhone scrolls for that swipe is only reported, and so is a simulator whose second finger comes too late to begin one.
  - Opened from a page that was pinched first, it lies over the part on the screen, it and its button as large and in the same place as on a page at its own size. The fingers move it alone, and the page then has the zoom and the place it had, whichever way the picture was shut. After a turn the writeup shows it again. One tap comes before the browser has told the page where a finger left it, which a slow phone's Chrome can take seconds over.
- `press`: on Android, a long press on a picture in the writeup still brings the browser's own menu. What it brings on an open picture is only reported. The iPhone simulator shows that menu for a link and for no picture, on any page, so it is not asked.
- `search`: the search opened from the top of a writeup, a little way down, far down and at its end, upright and sideways both ways round, with the browser's bar large and small, in both themes.
  - The on-screen keyboard has to stand, or the test says nothing. The field then lies where it lies when the search is opened from the top, by the page's count and by the phone's own, and the page behind has not moved in any frame, nor after Cancel. An iPhone scrolls a page to centre every field that takes the focus above its keyboard, unless the page asks it not to.
  - The keyboard is put away and the field tapped again, empty and inside a word. The field stays, and the caret comes down in the word that was tapped.
  - Typing, scrolling the results, the clear button, following a result and opening twice in a row work. On a page that was pinched first the browser still brings the field into view.
  - On an iPhone all this runs with Safari's tabs in the Compact layout, as on a new phone. The Top and Bottom layouts are then chosen in the Settings app, the page proves that they took, and the search is opened from a scrolled page in each.
  - What happens when the browser is left with the search open and opened again is only reported.
- `404`: the 404, asked for at an address one letter off a real page, upright and sideways. Its letters are typed with a finger on the phone's own keyboard, and every case is filmed. Turned the other way round only what the phone keeps at its sides changes places, so there only the loose letter and the name are tried again.
  - The address hangs with the wrong letter loose. A tap drops it and puts the right one up, and the button then opens the page.
  - The first tap in the field takes the whole address, and the second puts the caret where it came down, where a letter typed goes in.
  - A name typed in the address's place goes on in grey on the same line, which a photograph of the screen proves, and the answer under the field shows above the keyboard. The keyboard's Go opens the page.
  - An address longer than the field scrolls it, and the grey scrolls along.
  - Each letter of another script and each emoji hangs on its own, one that is several joined into one too. The field stops at its limit, and an emoji that does not fit stays out whole.
  - The headline and the buttons keep their places in every frame while the words change, nothing reaches what the phone keeps at its sides, and no finger pulls the page sideways.
  - The headline lands where it stays, also for someone who comes for the first time and waits for the fonts. Only Chrome keeps a list of what moved while a page landed, so an iPhone cannot be asked.
  - An iPhone is asked once `rig/ios.mjs` has `keys` and `languages`, as `rig/android.mjs` has them. Until GitHub's Macs hold a booted iPhone again ([actions/runner-images 15553](https://github.com/actions/runner-images/issues/15553)) they cannot be written and tried, and the run says so.
- `landings`: a platform's landing, whose cards open in place by an arrow: upright in one column, and held sideways beside each other. HackTheBox's cards hang screenshots and PicoCTF's wear stickers, so both are asked.
  - The arrow opens its card, every word of it, and shuts it. A tap on the card's words opens the writeup, and after Back the arrow works as before. Nothing of a pointer's hover, no colour and no tilt, stays on a card that was tapped.
  - In one column several cards stay open, and the page grows with them. Beside each other only the last one tapped is open, its neighbours stay, and the page keeps its height.
  - With a card open the phone is turned upright and back, the cards are filtered, and the page is left and come back to, turned meanwhile as well. After every step no card lies over another, the gaps are even, and every arrow lies on its own card and is what a finger there would press.
  - With the last card open, the end of the page still shows the whole pager, and the pager answers a tap.
- `busy`: the picture again, on a page kept busy for a second as each finger goes down. It runs only when asked for.

## When a run is red

- `FAIL` in the log is the site: a finger did something, and the page did not answer as it should.
- `BROKE` is the test itself, or its phone. Run that phone again before looking for a fault in the site.
- A job cancelled after 15 minutes got no machine: now and then GitHub has no Mac to give. Run that phone again, with `-f phones='["ios27"]'`.

## Quick rounds

`live.yml` keeps booted phones for as long as `minutes` says, and runs every script pushed to `jobs/` once, so a fix can be tried in minutes. A script named `x@ios.mjs` runs on iPhones alone, `x@android.mjs` on Android. What it prints and photographs comes back on the branch `out-<phone>-<run>`, which `bash tools/pull.sh <phone>` brings here, and a file called `jobs/STOP` ends the run. Those branches hold films and grow large, so delete them once they are read. `rig/sites.mjs` serves a build of the site there with a script of ours put in, for a fix that is not on `dev`. One that opens with `// in place of: some words` takes the place of the page's own script that holds those words, so the old one and the fix never run at once. One that opens with `// in the head` goes to the head's end, where a build puts the small script of a component that the site's `Head.astro` renders.

## What it cannot do

It cannot press Escape on an iPhone or bring up Safari's menu for a picture, the phone's home indicator is missing from its screenshots, and it says nothing about how a gesture feels. The last word is a real phone.

Chrome for Android can ignore the first gesture in the second after a tap on a box with `touch-action: none`, on a bare page too. The open picture has none there for that reason, and a swipe that still goes unheard is made once more, and said. It also drops the click of a tap within about a second of a slide, so a tap on the menu button that brought the page no click is made once more, and said.

## Keep it clean

This repository is public. No token, secret or personal detail goes in it, or in what a run prints.
