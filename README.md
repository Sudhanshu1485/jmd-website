# Jai Mega Developers website (www.jmdrealtors.com)

A plain static site (HTML, CSS and JavaScript) with no build step, plus an admin panel at `/admin` (Sveltia CMS) for everyday content updates.
Hosted on Netlify from a GitHub repository. The go-live steps are in `JMD-GO-LIVE-GUIDE.md`, one folder up from this site.

## Pages
- `index.html`: home (welcome, projects, video tour, lifestyle, JMD Nature Farms, location, brochure, services, about, reviews, contact)
- `listings.html`: all current listings, with a filter
- `about.html`: story, journey, vision and mission, values, team, why invest in Lucknow
- `gallery.html`: photo gallery with a full-size viewer
- `careers.html`: job application form with CV upload (emails hr@jmdrealtors.com via FormSubmit)

## Content you can edit in the admin panel (www.jmdrealtors.com/admin)
Stored as JSON in `content/`. The pages read these files when they load.
- `content/listings.json`: projects and listings (home slider, listings page, the property dropdown in the form)
- `content/gallery.json`: gallery photos
- `content/reviews.json`: client reviews (home page)
- `content/team.json`: team members (About page)
- `content/settings.json`: phone/WhatsApp number, email, social links, brochure PDF, YouTube tour link, optional home video

Photos uploaded in the admin go to `assets/img/uploads/`. They are resized and converted to WebP automatically.
Admin settings: `admin/config.yml`. Staff need a GitHub account with Write access to the repository.

## Things that still need editing the HTML
Page headlines and wording, section layout, the menu links (the `MENU` list in `js/main.js`), the footer, and the location map (the "Location" section in `index.html`).

## Careers form
Sends each application, with the CV attached, to hr@jmdrealtors.com through FormSubmit (formsubmit.co, free, no account).
Once the site is live, submit the form once yourself. FormSubmit emails hr@jmdrealtors.com asking to confirm, and applications only arrive after that.

## Brochure form
Opens WhatsApp with the visitor's name and phone, and downloads the brochure PDF set in the admin (Contact, social & downloads).
If there's no PDF yet, the visitor sees "We'll send the brochure to you on WhatsApp".

## Location map image
To use your own map image instead of Google Maps: save it as `assets/img/location-map.jpg`, then in `index.html` replace the `<iframe ...></iframe>` in the "Location" section with
`<img src="assets/img/location-map.jpg" alt="Location map of JMD Nature Farms" loading="lazy">`.
