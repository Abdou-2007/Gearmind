
(function () {

    /* =========================================
       1. GET HTML ELEMENTS
       Retrieve the form and result containers
       from the HTML document.
       ========================================= */

    const form = document.getElementById('scan-form');
    const status = document.getElementById('scan-status');
    const resultElement = document.getElementById('scan-result');

    // Stop execution if one of the required elements doesn't exist.
    if (!form || !status || !resultElement) return;


    /* =========================================
       2. LOCAL SIMULATION RESULTS
       Predefined diagnostic results for three
       different vehicle conditions.
       ========================================= */

    const localResults = {

        // Healthy vehicle: no detected problems.
        healthy: {
            health: 96,
            rpm: 742,
            speed: 0,
            coolant: 88,
            voltage: 12.6,
            milOn: false,
            codes: []
        },

        // Vehicle needs maintenance.
        maintenance: {
            health: 78,
            rpm: 756,
            speed: 0,
            coolant: 91,
            voltage: 12.3,
            milOn: true,
            codes: [
                { code: 'P0420', severity: 'medium' }
            ]
        },

        // Vehicle has urgent problems.
        urgent: {
            health: 48,
            rpm: 811,
            speed: 0,
            coolant: 96,
            voltage: 11.9,
            milOn: true,
            codes: [
                { code: 'P0300', severity: 'high' },
                { code: 'P0171', severity: 'medium' }
            ]
        }
    };


    /* =========================================
       3. REPAIR GUIDES
       Contains explanations and repair steps
       for each supported diagnostic fault code.

       Available languages:
       EN = English
       FR = French
       AR = Arabic
       ========================================= */

    const guides = {

        /* -------------------------------------
           P0420: Catalytic converter problem
           ------------------------------------- */
        P0420: {

            en: {
                title: 'Catalyst system efficiency below threshold',

                meaning: 'The ECU believes the catalytic converter is not cleaning exhaust gases as efficiently as expected.',

                steps: [
                    'Check for other engine, misfire or oxygen-sensor codes first.',
                    'Inspect exhaust joints and wiring around both oxygen sensors for damage or leaks.',
                    'Review live fuel-trim and oxygen-sensor data with a qualified technician.',
                    'Repair the underlying fault before considering catalytic-converter replacement.'
                ],

                difficulty: 'Intermediate',
                cost: '€50–€1,500+'
            },

            fr: {
                title: 'Efficacité du catalyseur sous le seuil',

                meaning: 'Le calculateur estime que le catalyseur ne traite pas les gaz d’échappement aussi efficacement que prévu.',

                steps: [
                    'Vérifiez d’abord les autres codes moteur, ratés ou sondes O2.',
                    'Inspectez les raccords d’échappement et le câblage des sondes.',
                    'Faites vérifier les corrections de carburant et les sondes O2.',
                    'Réparez la cause avant de remplacer le catalyseur.'
                ],

                difficulty: 'Intermédiaire',
                cost: '50–1 500 €+'
            },

            ar: {
                title: 'كفاءة نظام المحول الحفاز أقل من الحد',

                meaning: 'تعتقد وحدة التحكم أن المحول الحفاز لا ينقي غازات العادم بالكفاءة المتوقعة.',

                steps: [
                    'افحص أولاً رموز المحرك أو الاشتعال أو حساسات الأكسجين الأخرى.',
                    'افحص وصلات العادم وأسلاك حساسات الأكسجين بحثاً عن تلف أو تسريب.',
                    'راجع بيانات ضبط الوقود وحساسات الأكسجين مع فني مؤهل.',
                    'أصلح السبب الأساسي قبل التفكير في تغيير المحول الحفاز.'
                ],

                difficulty: 'متوسط',
                cost: '€50–€1,500+'
            }
        },


        /* -------------------------------------
           P0300: Random or multiple misfires
           ------------------------------------- */
        P0300: {

            en: {
                title: 'Random / multiple cylinder misfire',

                meaning: 'The ECU detected combustion misfires affecting more than one cylinder.',

                steps: [
                    'Avoid hard acceleration; stop driving if the warning light flashes.',
                    'Inspect spark plugs, ignition coils and their electrical connectors.',
                    'Check for vacuum leaks and correct fuel pressure.',
                    'Have compression and injector operation tested if the fault continues.'
                ],

                difficulty: 'Intermediate',
                cost: '€30–€700+'
            },

            fr: {
                title: 'Ratés d’allumage aléatoires / multiples',

                meaning: 'Le calculateur a détecté des ratés de combustion sur plusieurs cylindres.',

                steps: [
                    'Évitez les fortes accélérations; arrêtez-vous si le voyant clignote.',
                    'Inspectez bougies, bobines et connecteurs électriques.',
                    'Recherchez une prise d’air et contrôlez la pression de carburant.',
                    'Faites tester compression et injecteurs si le défaut continue.'
                ],

                difficulty: 'Intermédiaire',
                cost: '30–700 €+'
            },

            ar: {
                title: 'اختلال اشتعال عشوائي أو متعدد الأسطوانات',

                meaning: 'اكتشفت وحدة التحكم اختلالات احتراق تؤثر على أكثر من أسطوانة.',

                steps: [
                    'تجنب التسارع القوي وتوقف إذا كان ضوء التحذير يومض.',
                    'افحص شمعات الإشعال والملفات والموصلات الكهربائية.',
                    'تحقق من تسريبات الهواء وضغط الوقود الصحيح.',
                    'اختبر الضغط والبخاخات إذا استمر العطل.'
                ],

                difficulty: 'متوسط',
                cost: '€30–€700+'
            }
        },


        /* -------------------------------------
           P0171: Lean fuel mixture
           ------------------------------------- */
        P0171: {

            en: {
                title: 'System too lean (Bank 1)',

                meaning: 'The ECU is adding too much fuel to compensate for extra air or insufficient fuel delivery.',

                steps: [
                    'Inspect intake hoses, PCV lines and vacuum connections for leaks.',
                    'Check the air filter and mass-air-flow sensor condition.',
                    'Inspect fuel pressure and fuel delivery with correct equipment.',
                    'Clear the code only after the underlying cause has been repaired.'
                ],

                difficulty: 'Intermediate',
                cost: '€20–€500+'
            },

            fr: {
                title: 'Mélange trop pauvre (banc 1)',

                meaning: 'Le calculateur ajoute trop de carburant pour compenser un excès d’air ou un manque de carburant.',

                steps: [
                    'Inspectez les durites d’admission, PCV et connexions de dépression.',
                    'Vérifiez le filtre à air et le débitmètre.',
                    'Contrôlez la pression et l’alimentation de carburant avec le bon matériel.',
                    'Effacez le code seulement après réparation de la cause.'
                ],

                difficulty: 'Intermédiaire',
                cost: '20–500 €+'
            },

            ar: {
                title: 'خليط فقير جداً (الجهة 1)',

                meaning: 'تضيف وحدة التحكم وقوداً كثيراً للتعويض عن هواء زائد أو نقص في توصيل الوقود.',

                steps: [
                    'افحص خراطيم السحب وخطوط PCV ووصلات التفريغ بحثاً عن تسريبات.',
                    'تحقق من فلتر الهواء وحالة حساس تدفق الهواء.',
                    'افحص ضغط وتوصيل الوقود باستخدام المعدات المناسبة.',
                    'امسح الرمز فقط بعد إصلاح السبب الأساسي.'
                ],

                difficulty: 'متوسط',
                cost: '€20–€500+'
            }
        }
    };


    /* =========================================
       4. INTERFACE TRANSLATIONS
       Translated labels used in the results
       section and repair guide.
       ========================================= */

    const labels = {

        // English interface.
        en: {
            scanFor: 'Scan result for',
            health: 'Health',
            rpm: 'RPM',
            speed: 'Speed',
            coolant: 'Coolant',
            mil: 'Check engine',
            codes: 'Detected fault codes',
            noCodes: 'No stored fault codes were found in this simulation.',
            selectCode: 'Select a fault code to see the repair guide.',
            repairGuide: 'Repair guide',
            meaning: 'What it means',
            recommended: 'Recommended steps',
            difficulty: 'Difficulty',
            cost: 'Typical cost',
            on: 'ON',
            off: 'OFF'
        },

        // French interface.
        fr: {
            scanFor: 'Résultat du scan pour',
            health: 'État',
            rpm: 'Régime',
            speed: 'Vitesse',
            coolant: 'Liquide de refroidissement',
            mil: 'Voyant moteur',
            codes: 'Codes défaut détectés',
            noCodes: 'Aucun code défaut enregistré dans cette simulation.',
            selectCode: 'Sélectionnez un code défaut pour voir le guide de réparation.',
            repairGuide: 'Guide de réparation',
            meaning: 'Signification',
            recommended: 'Étapes recommandées',
            difficulty: 'Difficulté',
            cost: 'Coût habituel',
            on: 'ALLUMÉ',
            off: 'ÉTEINT'
        },

        // Arabic interface.
        ar: {
            scanFor: 'نتيجة الفحص لـ',
            health: 'الحالة',
            rpm: 'دورات المحرك',
            speed: 'السرعة',
            coolant: 'سائل التبريد',
            mil: 'فحص المحرك',
            codes: 'رموز الأعطال المكتشفة',
            noCodes: 'لم يتم العثور على رموز أعطال مسجلة في هذه المحاكاة.',
            selectCode: 'اختر رمز عطل لعرض دليل الإصلاح.',
            repairGuide: 'دليل الإصلاح',
            meaning: 'ما معنى ذلك',
            recommended: 'الخطوات الموصى بها',
            difficulty: 'الصعوبة',
            cost: 'التكلفة المعتادة',
            on: 'مضيئة',
            off: 'مطفأة'
        }
    };


    /* =========================================
       5. LANGUAGE FUNCTION
       Gets the currently selected website language.
       Defaults to English if no language is set.
       ========================================= */

    function language() {
        return window.GearMindLanguage || 'en';
    }


    /* =========================================
       6. HEALTH SCORE CLASS FUNCTION
       Determines the CSS class based on the
       vehicle's health score.

       90 or above = Good
       70 to 89 = Fair
       Below 70 = Poor
       ========================================= */

    function severityClass(health) {

        return health >= 90
            ? 'good'
            : health >= 70
                ? 'fair'
                : 'poor';
    }


    /* =========================================
       7. SCAN FUNCTION
       Requests diagnostic data from the PHP API.

       If the API request fails, use local
       simulation results instead.
       ========================================= */

    async function scan(profile) {

        try {

            // Send a request to the PHP backend.
            const response = await fetch(
                `api/demo-scan.php?profile=${encodeURIComponent(profile)}`
            );

            // Treat unsuccessful HTTP responses as errors.
            if (!response.ok) throw new Error();

            // Convert the API response into JavaScript data.
            return await response.json();

        } catch {

            // Use local results if the API is unavailable.
            return localResults[profile];
        }
    }


    /* =========================================
       8. REPAIR GUIDE HTML FUNCTION
       Generates the repair guide for a selected
       diagnostic code using the current language.
       ========================================= */

    function guideHtml(code) {

        // Get the current language and translations.
        const lang = language();
        const copy = labels[lang];

        // Get the repair information for this code.
        const guide = guides[code][lang];

        // Generate and return the HTML structure.
        return `
            <article class="repair-guide">

                <h3>${copy.repairGuide}: ${code}</h3>

                <h4>${guide.title}</h4>

                <p>
                    <strong>${copy.meaning}:</strong>
                    ${guide.meaning}
                </p>

                <strong>${copy.recommended}</strong>

                <ol>
                    ${guide.steps.map((step) => `<li>${step}</li>`).join('')}
                </ol>

                <div class="guide-meta">

                    <span>
                        ${copy.difficulty}: ${guide.difficulty}
                    </span>

                    <span>
                        ${copy.cost}: ${guide.cost}
                    </span>

                </div>

            </article>
        `;
    }


    /* =========================================
       9. RENDER RESULTS FUNCTION
       Displays the diagnostic results on the page.

       Includes:
       - Vehicle information
       - Health score
       - Engine metrics
       - Fault codes
       - Repair guide selection
       ========================================= */

    function render(vehicle, data) {

        // Get current language translations.
        const lang = language();
        const copy = labels[lang];

        // Get detected fault codes.
        const codes = data.codes || [];

        // Determine the health score CSS class.
        const healthClass = severityClass(data.health);


        /* -------------------------------------
           Generate the main results HTML
           ------------------------------------- */

        resultElement.innerHTML = `

            <div class="result-head">

                <div>
                    <p class="muted">${copy.scanFor}</p>
                    <h2>${vehicle}</h2>
                </div>

                <div class="health-score ${healthClass}">
                    ${data.health}/100 ${copy.health}
                </div>

            </div>


            <!-- Vehicle diagnostic metrics -->

            <div class="metrics">

                <div class="metric">
                    <span>${copy.rpm}</span>
                    <strong>${data.rpm}</strong>
                </div>

                <div class="metric">
                    <span>${copy.speed}</span>
                    <strong>${data.speed} km/h</strong>
                </div>

                <div class="metric">
                    <span>${copy.coolant}</span>
                    <strong>${data.coolant} °C</strong>
                </div>

                <div class="metric">
                    <span>${copy.mil}</span>
                    <strong>${data.milOn ? copy.on : copy.off}</strong>
                </div>

            </div>


            <!-- Detected fault codes section -->

            <div class="codes-section">

                <h3>${copy.codes}</h3>

                ${
                    codes.length

                    // If fault codes exist, display them as buttons.
                    ? `
                        <div class="code-list">

                            ${codes.map((item) => `

                                <button
                                    class="fault-code"
                                    type="button"
                                    data-code="${item.code}"
                                >

                                    <b>${item.code}</b>

                                    <span>
                                        ${guides[item.code][lang].title}
                                    </span>

                                </button>

                            `).join('')}

                        </div>

                        <p class="form-note">
                            ${copy.selectCode}
                        </p>

                        <!-- Repair guide appears here after selection. -->
                        <div id="repair-guide-slot"></div>
                    `

                    // If no codes exist, display a success message.
                    : `
                        <div class="no-codes">
                            ${copy.noCodes}
                        </div>
                    `
                }

            </div>
        `;


        /* -------------------------------------
           Show the results container
           ------------------------------------- */

        resultElement.classList.remove('hidden');


        /* -------------------------------------
           FAULT CODE BUTTON EVENTS

           When a user clicks a fault code:
           1. Remove the selected class from all buttons.
           2. Highlight the clicked button.
           3. Display its repair guide.
           ------------------------------------- */

        resultElement.querySelectorAll('[data-code]')

            .forEach((button) => {

                button.addEventListener('click', () => {

                    // Remove previous selection.
                    resultElement.querySelectorAll('[data-code]')
                        .forEach((codeButton) => {
                            codeButton.classList.remove('selected');
                        });

                    // Highlight the currently selected code.
                    button.classList.add('selected');

                    // Display the corresponding repair guide.
                    resultElement.querySelector('#repair-guide-slot')
                        .innerHTML = guideHtml(button.dataset.code);

                });

            });

    }


    /* =========================================
       10. FORM SUBMISSION EVENT
       Starts the diagnostic scan when the user
       submits the scan form.
       ========================================= */

    form.addEventListener('submit', async (event) => {

        // Prevent the browser from refreshing the page.
        event.preventDefault();


        /* -------------------------------------
           Get user input from the form
           ------------------------------------- */

        const brand = document.getElementById('brand').value.trim();

        const model = document.getElementById('model').value.trim();

        const profile = document.getElementById('profile').value;


        /* -------------------------------------
           Update scanner status
           Show that scanning has started.
           ------------------------------------- */

        status.classList.add('scanning');


        // Change scanner heading depending on language.
        status.querySelector('h2').textContent =

            language() === 'ar'
                ? 'جارٍ قراءة بيانات ECU…'

                : language() === 'fr'
                    ? 'Lecture des données ECU…'

                    : 'Reading ECU data…';


        // Change scanner description depending on language.
        status.querySelector('p').textContent =

            language() === 'ar'
                ? 'يتم فحص رموز الأعطال وبيانات المحرك.'

                : language() === 'fr'
                    ? 'Vérification des codes défaut et données moteur.'

                    : 'Checking fault codes and engine data.';


        // Hide previous diagnostic results.
        resultElement.classList.add('hidden');


        /* -------------------------------------
           Get diagnostic data
           Call the scan function with the
           selected vehicle profile.
           ------------------------------------- */

        const data = await scan(profile);


        /* -------------------------------------
           Simulate scanning delay
           Wait 1050 milliseconds (1.05 seconds)
           to make the scan look realistic.
           ------------------------------------- */

        await new Promise((resolve) => setTimeout(resolve, 1050));


        /* -------------------------------------
           Update scanner status
           Scanning is now complete.
           ------------------------------------- */

        status.classList.remove('scanning');


        // Display completion message in the selected language.
        status.querySelector('h2').textContent =

            language() === 'ar'
                ? 'اكتمل الفحص الافتراضي'

                : language() === 'fr'
                    ? 'Scan simulé terminé'

                    : 'Simulated scan complete';


        // Display the vehicle brand and model.
        status.querySelector('p').textContent = `${brand} ${model}`;


        /* -------------------------------------
           Display diagnostic results
           Pass the vehicle name and scan data
           to the render function.
           ------------------------------------- */

        render(`${brand} ${model}`, data);

    });

})();
