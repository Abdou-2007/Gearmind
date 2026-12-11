
(function () {

    /* =========================================
       1. SELECT HTML ELEMENTS
       Find all language selectors and theme
       toggle buttons in the HTML document.
       ========================================= */

    const languageSelects = document.querySelectorAll('[data-language]');

    const themeButtons = document.querySelectorAll('[data-theme-toggle]');


    /* =========================================
       2. LOAD SAVED USER PREFERENCES
       Retrieve the previously selected language
       and theme from the browser's localStorage.

       If nothing is saved:
       Language = English
       Theme = Dark
       ========================================= */

    const defaultLanguage =
        localStorage.getItem('gearmind-web-language') || 'en';

    const defaultTheme =
        localStorage.getItem('gearmind-web-theme') || 'dark';


    /* =========================================
       3. TRANSLATION DICTIONARY
       Contains all website text in three languages.

       EN = English
       FR = French
       AR = Arabic

       Each key represents a text element
       that can be translated.
       ========================================= */

    const text = {

        /* -------------------------------------
           ENGLISH TRANSLATIONS
           ------------------------------------- */

        en: {

            // Navigation
            navOverview: 'Overview',
            navDemo: 'Try the demo',
            navAbout: 'About',
            navDownload: 'Download',

            // Homepage hero section
            heroEyebrow: 'AUTOMOTIVE DIAGNOSTICS, MADE UNDERSTANDABLE',
            heroTitle: 'Know what your car is trying to tell you.',
            heroText: 'GearMind turns supported OBD-II data into clear scan results, live readings, repair guidance and professional reports.',
            heroDemo: 'Try the scanner demo',
            heroDownload: 'Download Android app',

            // Features section
            capEyebrow: 'WHAT GEAR MIND DOES',
            capTitle: 'Everything you need to understand a generic OBD-II scan.',

            feature1Title: 'Bluetooth OBD-II',
            feature1Text: 'Connect compatible BLE ELM327 adapters, including Vgate iCar.',

            feature2Title: 'Fault-code guidance',
            feature2Text: 'Understand common DTCs with clear explanations and repair steps.',

            feature3Title: 'Live data',
            feature3Text: 'Review supported vehicle measurements such as RPM and coolant temperature.',

            feature4Title: 'Reports',
            feature4Text: 'Create local reports in English, French or Arabic.',

            // Limitations section
            limitsEyebrow: 'HONEST LIMITS',
            limitsTitle: 'A diagnostic companion, not unrestricted workshop software.',

            limit1: 'Only reads data and runs commands actually supported by the adapter and vehicle.',
            limit2: 'Does not perform ECU flashing, immobilizer operations, key programming or security bypasses.',
            limit3: 'Manufacturer-specific features require validated profiles and compatible hardware.',

            // Footer
            tagline: 'Scan. Diagnose. Understand.',
            disclaimer: 'School project — generic OBD-II information only; not a substitute for a qualified inspection.',

            // Demo section
            demoEyebrow: 'INTERACTIVE SCHOOL DEMO',
            demoTitle: 'Run a realistic diagnostic scan.',
            demoText: 'Enter the vehicle details, choose a simulated condition, then select a fault code for a complete repair guide.',

            // Vehicle form
            vehicleDetails: 'Vehicle details',
            brand: 'Brand',
            model: 'Model',
            condition: 'Simulated condition',

            healthy: 'Healthy — no fault codes',
            maintenance: 'Maintenance needed',
            urgent: 'Needs attention',

            runScan: 'Run simulated scan',
            demoNotice: 'This is a simulation for the school project. No vehicle connection is made.',

            // Scanner status
            readyTitle: 'Ready when you are',
            readyText: 'Your simulated scan result will appear here.',

            // About section
            aboutEyebrow: 'ABOUT THE PROJECT',
            aboutTitle: 'GearMind was built to make diagnostics more understandable.',
            aboutText: 'This school project combines a mobile scanner concept, an official public website, and a controlled browser simulator.',

            creatorLabel: 'PROJECT CREATOR',
            creatorRole: 'Student developer · GearMind automotive diagnostics school project',

            // Technologies
            tech1Title: 'Frontend',
            tech1Text: 'HTML, CSS and vanilla JavaScript for the official website.',

            tech2Title: 'Backend',
            tech2Text: 'PHP endpoints served through XAMPP for the fake scanner and APK delivery.',

            tech3Title: 'Android app',
            tech3Text: 'The separate mobile app remains built with React, TypeScript and Capacitor.',

            tech4Title: 'Diagnostics',
            tech4Text: 'Generic OBD-II concepts, ELM327 transport and a fault-code catalogue.',

            // Download section
            downloadEyebrow: 'ANDROID APP',
            downloadTitle: 'Take GearMind to the vehicle.',
            downloadText: 'Use the Android application for compatible Bluetooth adapters, real scans, live data and local reports.',

            downloadButton: 'Download Android APK',
            downloadNote: 'The APK download becomes available when a signed GearMind.apk file is added to this website.',

            qrText: 'Scan to open this official website'
        },


        /* -------------------------------------
           FRENCH TRANSLATIONS
           ------------------------------------- */

        fr: {

            // Navigation
            navOverview: 'Présentation',
            navDemo: 'Essayer la démo',
            navAbout: 'À propos',
            navDownload: 'Télécharger',

            // Homepage hero section
            heroEyebrow: 'DIAGNOSTIC AUTOMOBILE, SIMPLIFIÉ',
            heroTitle: 'Comprenez ce que votre voiture essaie de vous dire.',
            heroText: 'GearMind transforme les données OBD-II prises en charge en résultats clairs, données en direct, guides de réparation et rapports professionnels.',
            heroDemo: 'Essayer la démo',
            heroDownload: 'Télécharger l’application',

            // Features section
            capEyebrow: 'CE QUE FAIT GEARMIND',
            capTitle: 'Tout le nécessaire pour comprendre un scan OBD-II générique.',

            feature1Title: 'Bluetooth OBD-II',
            feature1Text: 'Connexion aux adaptateurs BLE ELM327 compatibles, dont Vgate iCar.',

            feature2Title: 'Guides de codes défaut',
            feature2Text: 'Comprenez les codes courants avec des explications et étapes de réparation.',

            feature3Title: 'Données en direct',
            feature3Text: 'Consultez les mesures prises en charge telles que régime et température moteur.',

            feature4Title: 'Rapports',
            feature4Text: 'Créez des rapports locaux en anglais, français ou arabe.',

            // Limitations section
            limitsEyebrow: 'LIMITES HONNÊTES',
            limitsTitle: 'Un compagnon de diagnostic, pas un logiciel d’atelier sans limites.',

            limit1: 'Lit uniquement les données et commandes réellement prises en charge.',
            limit2: 'N’effectue pas de flash ECU, d’opérations antidémarrage, de programmation de clé ou de contournement de sécurité.',
            limit3: 'Les fonctions spécifiques constructeur nécessitent des profils validés et le matériel compatible.',

            // Footer
            tagline: 'Scanner. Diagnostiquer. Comprendre.',
            disclaimer: 'Projet scolaire — informations OBD-II génériques uniquement ; ne remplace pas une inspection qualifiée.',

            // Demo section
            demoEyebrow: 'DÉMO SCOLAIRE INTERACTIVE',
            demoTitle: 'Lancez un scan de diagnostic réaliste.',
            demoText: 'Saisissez le véhicule, choisissez une condition simulée puis sélectionnez un code défaut pour obtenir un guide complet.',

            // Vehicle form
            vehicleDetails: 'Informations véhicule',
            brand: 'Marque',
            model: 'Modèle',
            condition: 'État simulé',

            healthy: 'Bon état — aucun code',
            maintenance: 'Entretien nécessaire',
            urgent: 'Attention requise',

            runScan: 'Lancer le scan simulé',
            demoNotice: 'Simulation pour le projet scolaire. Aucune connexion véhicule.',

            // Scanner status
            readyTitle: 'Prêt quand vous l’êtes',
            readyText: 'Le résultat du scan simulé apparaîtra ici.',

            // About section
            aboutEyebrow: 'À PROPOS DU PROJET',
            aboutTitle: 'GearMind a été créé pour rendre le diagnostic plus compréhensible.',
            aboutText: 'Ce projet scolaire combine un concept de scanner mobile, un site public et un simulateur contrôlé.',

            creatorLabel: 'CRÉATEUR DU PROJET',
            creatorRole: 'Développeur étudiant · Projet scolaire GearMind',

            // Technologies
            tech1Title: 'Frontend',
            tech1Text: 'HTML, CSS et JavaScript vanilla pour le site officiel.',

            tech2Title: 'Backend',
            tech2Text: 'Endpoints PHP servis par XAMPP pour le scanner simulé et l’APK.',

            tech3Title: 'Application Android',
            tech3Text: 'L’application mobile séparée reste en React, TypeScript et Capacitor.',

            tech4Title: 'Diagnostic',
            tech4Text: 'Concepts OBD-II génériques, transport ELM327 et catalogue de codes défaut.',

            // Download section
            downloadEyebrow: 'APPLICATION ANDROID',
            downloadTitle: 'Emportez GearMind dans le véhicule.',
            downloadText: 'Utilisez l’application Android pour les adaptateurs Bluetooth compatibles, scans réels, données en direct et rapports locaux.',

            downloadButton: 'Télécharger l’APK Android',
            downloadNote: 'Le téléchargement devient disponible lorsqu’un fichier GearMind.apk signé est ajouté au site.',

            qrText: 'Scannez pour ouvrir le site officiel'
        },


        /* -------------------------------------
           ARABIC TRANSLATIONS
           ------------------------------------- */

        ar: {

            // Navigation
            navOverview: 'الرئيسية',
            navDemo: 'تجربة الفحص',
            navAbout: 'حول المشروع',
            navDownload: 'التحميل',

            // Homepage hero section
            heroEyebrow: 'تشخيص السيارات بطريقة مفهومة',
            heroTitle: 'افهم ما تحاول سيارتك إخبارك به.',
            heroText: 'يحوّل GearMind بيانات OBD-II المدعومة إلى نتائج فحص واضحة وبيانات مباشرة وأدلة إصلاح وتقارير احترافية.',
            heroDemo: 'جرّب الفاحص',
            heroDownload: 'تحميل تطبيق أندرويد',

            // Features section
            capEyebrow: 'ما الذي يقدمه GEARMIND',
            capTitle: 'كل ما تحتاجه لفهم فحص OBD-II عام.',

            feature1Title: 'Bluetooth OBD-II',
            feature1Text: 'اتصل بمحولات BLE ELM327 المتوافقة، مثل Vgate iCar.',

            feature2Title: 'إرشادات رموز الأعطال',
            feature2Text: 'افهم رموز الأعطال الشائعة مع شروحات وخطوات إصلاح واضحة.',

            feature3Title: 'بيانات مباشرة',
            feature3Text: 'راجع القياسات المدعومة مثل RPM وحرارة سائل التبريد.',

            feature4Title: 'تقارير',
            feature4Text: 'أنشئ تقارير محلية بالإنجليزية أو الفرنسية أو العربية.',

            // Limitations section
            limitsEyebrow: 'حدود واضحة',
            limitsTitle: 'مساعد تشخيص وليس برنامج ورشة غير محدود.',

            limit1: 'يقرأ فقط البيانات والأوامر التي تدعمها السيارة والمحولة فعلياً.',
            limit2: 'لا ينفذ برمجة ECU أو عمليات مانع التشغيل أو برمجة المفاتيح أو تجاوز الحماية.',
            limit3: 'الخصائص الخاصة بالشركة المصنعة تحتاج ملفات موثقة وعتاداً متوافقاً.',

            // Footer
            tagline: 'افحص. شخّص. افهم.',
            disclaimer: 'مشروع مدرسي — معلومات OBD-II عامة فقط وليست بديلاً عن فحص متخصص.',

            // Demo section
            demoEyebrow: 'عرض مدرسي تفاعلي',
            demoTitle: 'نفّذ فحصاً تشخيصياً واقعياً.',
            demoText: 'أدخل تفاصيل السيارة واختر حالة افتراضية ثم اختر رمز عطل للحصول على دليل إصلاح كامل.',

            // Vehicle form
            vehicleDetails: 'تفاصيل السيارة',
            brand: 'العلامة التجارية',
            model: 'الطراز',
            condition: 'الحالة الافتراضية',

            healthy: 'سليمة — لا توجد رموز',
            maintenance: 'تحتاج صيانة',
            urgent: 'تحتاج اهتماماً',

            runScan: 'بدء الفحص الافتراضي',
            demoNotice: 'هذه محاكاة للمشروع المدرسي. لا يوجد اتصال بالسيارة.',

            // Scanner status
            readyTitle: 'جاهز عندما تكون جاهزاً',
            readyText: 'ستظهر نتيجة الفحص الافتراضي هنا.',

            // About section
            aboutEyebrow: 'عن المشروع',
            aboutTitle: 'تم إنشاء GearMind لجعل التشخيص أسهل للفهم.',
            aboutText: 'يجمع هذا المشروع المدرسي بين مفهوم ماسح محمول وموقع عام ومحاكي متحكم به.',

            creatorLabel: 'منشئ المشروع',
            creatorRole: 'مطور طالب · مشروع GearMind المدرسي',

            // Technologies
            tech1Title: 'الواجهة الأمامية',
            tech1Text: 'HTML وCSS وJavaScript خالص للموقع الرسمي.',

            tech2Title: 'الخلفية',
            tech2Text: 'نقاط PHP تعمل عبر XAMPP للفاحص الافتراضي وتحميل APK.',

            tech3Title: 'تطبيق أندرويد',
            tech3Text: 'يبقى التطبيق المحمول المنفصل مبنياً بـ React وTypeScript وCapacitor.',

            tech4Title: 'التشخيص',
            tech4Text: 'مفاهيم OBD-II عامة ونقل ELM327 وكتالوج رموز الأعطال.',

            // Download section
            downloadEyebrow: 'تطبيق أندرويد',
            downloadTitle: 'خذ GearMind إلى السيارة.',
            downloadText: 'استخدم تطبيق أندرويد للمحولات المتوافقة وفحوصات حقيقية وبيانات مباشرة وتقارير محلية.',

            downloadButton: 'تحميل APK أندرويد',
            downloadNote: 'يصبح التحميل متاحاً عند إضافة ملف GearMind.apk موقّع إلى هذا الموقع.',

            qrText: 'امسح الرمز لفتح الموقع الرسمي'
        }
    };


    /* =========================================
       4. SET LANGUAGE FUNCTION
       Changes the website language dynamically.

       Steps:
       1. Get the selected language dictionary.
       2. Update the HTML language attribute.
       3. Change text direction for Arabic.
       4. Translate all elements with data-i18n.
       5. Update all language selectors.
       6. Save the selected language.
       ========================================= */

    function setLanguage(language) {

        // Get translations for the selected language.
        // If the language doesn't exist, use English.
        const dictionary = text[language] || text.en;


        // Update the language attribute of the HTML document.
        document.documentElement.lang = language;


        // Arabic uses right-to-left text direction.
        // English and French use left-to-right.
        document.documentElement.dir =
            language === 'ar' ? 'rtl' : 'ltr';


        /* -------------------------------------
           TRANSLATE WEBSITE ELEMENTS

           Find every HTML element containing
           the data-i18n attribute.

           Example:
           <h1 data-i18n="heroTitle"></h1>

           The key heroTitle retrieves its
           translation from the dictionary.
           ------------------------------------- */

        document.querySelectorAll('[data-i18n]').forEach((element) => {

            // Get the translation key from the HTML element.
            const key = element.dataset.i18n;

            // Replace the element text if a translation exists.
            if (dictionary[key]) {
                element.textContent = dictionary[key];
            }

        });


        /* -------------------------------------
           UPDATE LANGUAGE SELECTORS

           If the page contains multiple language
           selectors, update all of them.
           ------------------------------------- */

        languageSelects.forEach((select) => {
            select.value = language;
        });


        /* -------------------------------------
           SAVE LANGUAGE PREFERENCE

           localStorage keeps the selected
           language even after refreshing
           or reopening the browser.
           ------------------------------------- */

        localStorage.setItem('gearmind-web-language', language);


        // Make the selected language available
        // to other JavaScript files.
        window.GearMindLanguage = language;

    }


    /* =========================================
       5. SET THEME FUNCTION
       Changes between dark mode and light mode.

       Steps:
       1. Update the HTML data-theme attribute.
       2. Save the selected theme.
       3. Update the theme button icon.
       ========================================= */

    function setTheme(theme) {

        // Apply the selected theme to the HTML document.
        // CSS variables automatically update the website colors.
        document.documentElement.dataset.theme = theme;


        // Save the selected theme in localStorage.
        localStorage.setItem('gearmind-web-theme', theme);


        /* -------------------------------------
           UPDATE THEME BUTTON ICONS

           Dark mode  = Moon symbol
           Light mode = Sun symbol
           ------------------------------------- */

        themeButtons.forEach((button) => {

            button.textContent =
                theme === 'dark' ? '☾' : '☀';

        });

    }


    /* =========================================
       6. LANGUAGE SELECTOR EVENT
       Listen for changes in the language dropdown.

       When the user selects another language,
       call setLanguage() with the new value.
       ========================================= */

    languageSelects.forEach((select) => {

        select.addEventListener('change', (event) => {

            // event.target.value contains the selected language.
            setLanguage(event.target.value);

        });

    });


    /* =========================================
       7. THEME BUTTON EVENT
       Listen for clicks on theme toggle buttons.

       If the current theme is dark, switch to light.
       Otherwise, switch to dark.
       ========================================= */

    themeButtons.forEach((button) => {

        button.addEventListener('click', () => {

            // Check the current theme and switch to the opposite.
            setTheme(
                document.documentElement.dataset.theme === 'dark'
                    ? 'light'
                    : 'dark'
            );

        });

    });


    /* =========================================
       8. INITIALIZE WEBSITE SETTINGS
       Apply the saved preferences when the
       JavaScript file starts executing.

       This ensures that the website opens using
       the user's previously selected language
       and theme.
       ========================================= */

    // Apply saved theme.
    setTheme(defaultTheme);

    // Apply saved language.
    setLanguage(defaultLanguage);


    /* =========================================
       9. SHARE TRANSLATION DATA
       Make the translation dictionary available
       to other JavaScript files through window.
       ========================================= */

    window.GearMindText = text;

})();
