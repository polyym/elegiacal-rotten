# Changelog

All notable changes to the site are listed here, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/), and version numbers follow [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-14

### Added

- Each post links to the posts before and after it, and has a Share button that opens the phone's share sheet or copies the link.
- The parts of a series link to one another, and each says which part it is.
- A post that was revised says when.
- A line after each post invites you to write, with a link to the contact page.
- A privacy page that says what the site collects and what happens to it, linked from the footer and the contact form.
- The contact page has a section of support services, each with what it offers and how to reach it, and links that call Samaritans and Narcotics Anonymous. On phones a link at the top of the page leads to it.
- The missing-page notice lists every poem.
- The addresses the posts and lists had on the old Wix site lead to the same pages here.
- The site has an icon for an iPhone's home screen.

### Changed

- A post reads as a normal page: the whole page scrolls over a photograph that stays still, instead of the poem scrolling in a small box. Its title, text and links share one left edge.
- A verse line too long for the screen wraps with an indent, so each line of the poem still starts at the left edge.
- Each post has the date it was first published, and 16 verse lines that had been split are whole again.
- Read times round to the nearest minute instead of up.
- Titles and headings are in Courier New and body text is in Raleway. Before, most of the text was in Inter, and the parts that asked for Raleway did not get it.
- Buttons with a label share one style and are at least 48 pixels tall. The icon buttons are at least 44.
- A post's cover shows whole, on its card and beside the links to other posts, instead of cropped to fit.
- Cards say "1 min read" where they said "1 min", and no longer carry the label Poem while every post is a poem.
- On phones the home page's photograph is shorter and the two newest posts are not shown twice, so the list starts sooner. On wider screens the newest posts and the full list each have a heading, and on tablets the site's name fits on one line.
- Links to a list land on the list instead of the top of the page, and the list you are on is underlined.
- The cards on the Poems page no longer show each poem's opening lines. On wider screens their titles sit at the foot of the card, just above the rule, as on the home page.
- The list of posts is as tall as its posts, without the empty space that used to sit under it.
- Search filters the posts as you type, says when nothing matches, and closes with Escape.
- The contact form shows its labels above the fields, keeps its text at 16 pixels so that phones do not zoom in, and has a full-width Send button on phones.
- The contact form's notices show beside the Send button and stay until you change the form, instead of vanishing after five seconds. A message that is too long is kept whole, and the form says so.
- If Gmail takes more than 20 seconds to accept a message, the form stops waiting and says that something went wrong.
- The contact page is called Contact Me, names each support service in full, and shows the whole portrait instead of a circle cut from it.
- The footer links to Poems, About, Quote, Contact Me, the privacy page and the support services, and gives 2021 as the copyright year instead of the current year.
- Phones show the site's name in the header.
- Search results and link previews describe the site as "Poems by an elegiacal & rotten necrosis.", which is also the home page's title, instead of as a place where anyone can post. The About page's description no longer mentions storytelling.
- The About page opens with one sentence and no longer mentions a forum or voting, which the site does not have. Its French passage keeps a split sentence whole and uses French spacing, the story reads in a left-aligned column, and the words? button leads to the poems.
- On the Quote page the second photograph shows whole below the quote, the quote wraps evenly on phones, and its link preview gives the quote.
- The link to the page you are on is a lighter red, so it can be read against the dark background. The phone menu shows it too.
- Phones fetch smaller copies of the large photographs, and the logo is a much smaller file.
- Hover effects show only with a mouse, so they no longer stay on after a tap.
- With reduced motion switched on, the page no longer fades in, but the sending spinner still turns.
- The site is built as static pages, and the contact form is sent by a Netlify Function.
- The old `elegiacally-rotten.netlify.app` address now leads to `elegiacally-rotten.com`.

### Fixed

- Pages no longer scroll sideways on narrow phones, on tablets, or with the browser's text size turned up.
- In a high-contrast theme, such as the contrast themes in Windows, the photographs behind text are hidden, so the text sits on a plain background.
- On touch screens the search box and the links in the header are big enough to tap.
- The logo shows, and the skip link stays hidden until it gets keyboard focus.
- On a post, Recent Posts no longer lists the post you are reading.
- The NHS Talking Therapies link goes to the service's current page.
- Card titles no longer fade to a hard-to-read grey on hover, and a card grows with enlarged text instead of letting it spill out.
- Both photographs at the top of the About page show whole on every screen. Before, one was squashed, and phones did not show it.
- Borders show the colours they were meant to have.
- Screen readers read the French text on the About page in French.
- Shared links show their preview picture again, and search engines get a sitemap that works: both pointed at an address that no longer exists.
- The phone menu closes when you leave the page, by its links, the logo or the back button.
- A new page opens at its top instead of scrolling up to it.
- Screen readers announce the contact form's errors as they appear, and the errors can be read over the photograph.
- The search box shows a focus ring, and search finds a phrase that runs across a line break.
- The footer's source link is underlined, and leads to github.com/polyym/elegiacal-rotten.

### Security

- Next.js 16.1.1 to 16.5.1 and nodemailer 7 to 10, which clear the published advisories against the old versions.
- The content security policy and the other security headers reach every file, not only the pages. The policy no longer allows `eval`, and each page runs only the inline scripts it was built with.
- The contact function refuses a message sent from a page on another site. Before, any address that contained the site's name was let through.

### Removed

- The Related Posts heading on a post.
- The Short Stories link, until the first story is published. Its address leads to the home page until then.
- The `/api/search` address.
