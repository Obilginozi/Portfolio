Oguzhan Alfred Bilgin - Portfolio

A modern, responsive portfolio website showcasing my professional experience, projects, and skills as a Full-Stack Developer.

🌐 **Live Site**: [oguzhanbilgin.com](https://oguzhanbilgin.com)

## 🚀 About

This portfolio website is built with React and deployed on GitHub Pages. It features a clean, modern design with multilingual support (English/Turkish) and showcases:

- **Professional Experience**: Backend Developer at Init SE, Java Developer at Turk Telekom, and more
- **Projects**: Full-stack applications including Init SE, Turk Telekom web portal, e-commerce sites
- **Certifications**: Java, React, AI/ML certifications from various institutions
- **Skills**: Java, Spring Boot, React, TypeScript, and more

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, HTML5, CSS3, Bootstrap
- **Styling**: SCSS with theme support (Light/Dark themes)
- **Deployment**: GitHub Pages
- **Icons**: Devicon, Font Awesome
- **PWA**: Manifest for Progressive Web App capabilities
- **Local Development**: Python SPA Server with custom routing

## 📁 Project Structure

The site is plain static files served as-is by GitHub Pages; there is no build step in this repository.

```
Portfolio/
├── index.html                # Home page (same file as Developer/index.html)
├── Developer/                # Developer portfolio (React app, pre-built)
│   ├── index.html            # Keep identical to /index.html
│   ├── assets/
│   │   ├── css/
│   │   │   ├── main.<hash>.css           # Compiled React bundle styles (do not edit)
│   │   │   ├── devicon.woff-only.min.css # Skill icons font (also used by other pages)
│   │   │   └── site.css                  # Hand-written styles: background, language toggle, hero
│   │   ├── js/
│   │   │   ├── main.<hash>.js            # Compiled React bundle
│   │   │   └── site.js                   # Hand-written extras (console greeting)
│   │   └── images/
│   ├── portfolio_shared_data.json
│   ├── res_primaryLanguage.json   # English resume (edit here)
│   ├── res_secondaryLanguage.json # Turkish resume
│   └── manifest.json
├── IvyMontgomery/            # Ivy Montgomery music page (self-contained HTML)
├── AtletikBezelye/           # Atletik Bezelye music page (self-contained HTML)
├── DieterClock/              # Dieter Clock privacy policy
│   ├── Privacy_Policy/index.html  # Canonical page
│   └── Privacy_Policy.html        # Redirect stub for old links
├── src/styles/               # Reference SCSS from the original React source (not used at runtime)
├── spa_server.py             # Local dev server (mirrors production redirects)
├── .htaccess                 # Redirects for Apache hosting (ignored by GitHub Pages)
├── CNAME, robots.txt, sitemap.xml, .nojekyll, favicon.ico
└── README.md
```

### Developer page data (JSON)

The React bundle requests these URLs at runtime:

| URL | File (source of truth) | What it holds |
|-----|------------------------|---------------|
| `/Developer/portfolio_shared_data.json` | `Developer/portfolio_shared_data.json` | Shared profile bits used with both languages: name, social links, profile image, **skills** list |
| `/Developer/res_primaryLanguage.json` | `Developer/res_primaryLanguage.json` | English resume: about text, projects, certificates, experience |
| `/Developer/res_secondaryLanguage.json` | `Developer/res_secondaryLanguage.json` | Turkish resume (same shape) |

Edit these JSON files under `Developer/` and deploy; the app only loads the `/Developer/...` URLs above.

## 🎨 Features

- **Responsive Design**: Mobile-first approach with Bootstrap
- **Theme Support**: Light and Dark theme options with SCSS styling
- **Mobile Optimized**: Touch-friendly interface with mobile-specific enhancements
- **PWA Ready**: Progressive Web App capabilities with manifest support
- **Multilingual**: English and Turkish language support
- **Modern UI**: Clean, professional design with smooth animations
- **SEO Optimized**: Meta tags, sitemap, and robots.txt
- **Fast Loading**: Optimized assets and efficient code structure
- **Cross-Platform**: Works seamlessly on desktop, tablet, and mobile devices
- **Touch Support**: Optimized for touch interactions and gestures
- **Mobile Navigation**: Responsive navigation with mobile-friendly menu
- **Multiple Profiles**: Separate profile pages for different personas (Developer, Ivy Montgomery, Atletik Bezelye)
- **SPA Routing**: Custom Python server for proper Single Page Application navigation

## 🚀 Deployment

This portfolio is deployed to GitHub Pages from the **`gh-pages`** branch (not `main`):

1. **Repository**: `https://github.com/Obilginozi/Portfolio`
2. **Custom Domain**: `oguzhanbilgin.com`
3. **Deployment**: Push changes to `main`, then merge `main` into `gh-pages` and push `gh-pages` (or set Pages to build from `main` in repo Settings → Pages).
4. **SSL**: Automatic HTTPS via GitHub Pages

### Local Development

To run this portfolio locally:

```bash
# Clone the repository
git clone https://github.com/Obilginozi/Portfolio.git
cd Portfolio

# Option 1: Using the custom SPA server (Recommended, optional port argument)
python3 spa_server.py

# Option 2: Using Python's built-in server
python3 -m http.server 8005

# Option 3: Using Node.js
npx serve .

# Option 4: Using PHP
php -S localhost:8005
```

The SPA server mirrors the production redirects (e.g. `/Developer` → `/Developer/`, old privacy policy URLs):
- Access at `http://localhost:8005`
- Mobile testing: `http://YOUR_IP:8005`

## 👥 Profile Pages

This portfolio includes multiple profile pages for different personas:

- **Main Portfolio**: `http://localhost:8005/` - Oğuzhan Alfred Bilgin's main portfolio
- **Developer Profile**: `http://localhost:8005/Developer/` - Technical developer profile
- **Ivy Montgomery**: `http://localhost:8005/IvyMontgomery/` - Creative profile
- **Atletik Bezelye**: `http://localhost:8005/AtletikBezelye/` - Sports/fitness profile
- **Privacy Policy (Dieter Clock)**: `http://localhost:8005/DieterClock/Privacy_Policy/`

### Mobile Testing

To test mobile functionality:

1. **Browser DevTools**: Use Chrome/Firefox DevTools mobile simulation
2. **Real Device Testing**: Access `http://your-ip:8005` from mobile devices
3. **PWA Testing**: Install as app on mobile devices for full PWA experience
4. **Performance**: Test on various mobile devices and network conditions
5. **SPA Server**: The included `spa_server.py` provides proper routing for SPA navigation

## 📱 Contact

- **Email**: oguzhanbilgin@outlook.com
- **LinkedIn**: [linkedin.com/in/obilginozi](https://www.linkedin.com/in/obilginozi/)
- **GitHub**: [github.com/Obilginozi](https://github.com/Obilginozi)
- **Bio Link**: [obilginozi.bio.link](https://obilginozi.bio.link/)

## 🎯 Professional Summary

Experienced Full-Stack Developer with 4+ years of experience specializing in:

- **Backend Development**: Java, Spring Boot, REST APIs, Microservices
- **Frontend Development**: React, TypeScript, HTML5, CSS3, Bootstrap
- **Database Management**: PostgreSQL, Oracle DB, MySQL
- **Additional Skills**: Python, C++, Git, Agile methodologies

Currently working as a Backend Developer at Init SE in Ireland, focusing on intelligent transportation systems and real-time data processing.

## 📄 License

This project is open source.

## 🔒 Privacy

Your privacy is important to us. View the [Dieter Clock Privacy Policy](https://oguzhanbilgin.com/DieterClock/Privacy_Policy/) to learn how we handle your information.

**Built with ❤️ by Oğuzhan Alfred Bilgin**
