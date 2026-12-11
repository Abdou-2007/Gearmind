# GearMind official website

This is the standalone official website. Its frontend uses only **HTML, CSS and vanilla JavaScript**. Its backend uses only **PHP** and can be served with **XAMPP**.

## Test in VS Code

For the full frontend + PHP backend experience, use XAMPP:

1. Copy this entire `website` folder to `C:\xampp\htdocs\gearmind`.
2. Start **Apache** from the XAMPP Control Panel.
3. Open `http://localhost/gearmind/` in your browser.
4. Test backend health at `http://localhost/gearmind/api/health.php`.

For a quick visual-only test in VS Code, open `index.html` with Live Server. The scanner demo has a JavaScript fallback if PHP is unavailable. PHP API calls require XAMPP/Apache.

## Pages

- `index.html` — official presentation, app capabilities and limits.
- `demo.html` — vehicle brand/model form, simulated scan and repair guides.
- `about.html` — creator and project stack information.
- `download.html` — APK download endpoint and QR code for the website.

## Before the presentation

- Replace `Abdou` and `your-email@example.com` in `api/project.php`.
- Copy your signed Android APK to `downloads/GearMind.apk` if you want the download button to work.
