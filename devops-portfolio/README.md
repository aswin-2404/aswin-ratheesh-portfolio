# Aswin Ratheesh Portfolio

DevOps, Cloud & SRE portfolio site.

Static portfolio site. No build step, no dependencies.

## Run locally
1. Open this folder in VS Code (`File > Open Folder`).
2. Install the recommended extension **Live Server** when prompted.
3. Right-click `index.html` and choose **Open with Live Server**.

## Structure
```
index.html        page markup
css/styles.css    all styles
js/config.js      the only file you need to edit (email, form key, analytics)
js/main.js        interactions, resume dropdown, contact form, tracking
resumes/          the four resume PDFs
```

## Connect the contact form (Web3Forms)
1. Go to https://web3forms.com, enter the email that should receive messages, and copy the access key they email you.
2. Open `js/config.js` and paste it into `WEB3FORMS_KEY`.
3. Deploy, then send a test message from the form.

Until a key is set, the form opens a `mailto:` link instead.

## Visitor analytics
- `GA_ID`: add a Google Analytics 4 ID (`G-XXXXXXXXXX`) to track section views, resume clicks, GitHub/LinkedIn clicks, project expansions and form submissions.
- `NOTIFY_ON_VISIT`: set to `true` to get one email per visitor session (needs the Web3Forms key).

## Deploy (free)
- **GitHub Pages:** push the folder to a repo, then Settings > Pages > deploy from `main` / root.
- **Netlify or Cloudflare Pages:** drag the folder in, or connect the repo. No build command, publish directory `/`.

Keep the PDFs in `resumes/`, or the resume links will break.

## Your domain (find and replace)
The project uses `aswinratheesh.com` as a placeholder in `index.html`, `sitemap.xml`, `robots.txt` and `CNAME`.
If you buy a different domain, replace `aswinratheesh.com` in those four files. Delete `CNAME` if you are not using a custom domain yet.

## Google indexing
1. Add and verify your domain in Google Search Console.
2. Submit `https://YOUR_DOMAIN/sitemap.xml`.
3. Use "Request indexing" on the homepage.
