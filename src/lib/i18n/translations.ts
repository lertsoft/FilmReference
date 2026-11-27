export type Language = 'en' | 'es' | 'fr';

export interface Translations {
    // Header
    appTitle: string;
    appSubtitle: string;
    searchPlaceholder: string;
    about: string;

    // Attribution Banner
    attributionText: string;
    attributionLink: string;
    attributionAuthor: string;

    // Film Selector
    selectFilms: string;
    reference: string;
    neutralBaseline: string;
    iso: string;

    // Radar Chart
    red: string;
    yellow: string;
    green: string;
    cyan: string;
    blue: string;
    magenta: string;

    // Analysis Panel
    smartAnalysis: string;
    colorScience: string;
    selectFilmPrompt: string;
    warmTones: string;
    coolTones: string;
    colorNotes: string;
    bestFor: string;

    // Mobile Tabs
    films: string;
    chart: string;
    analysis: string;

    // Footer
    footerTitle: string;
    footerSubtitle: string;

    // About Page
    backToApp: string;
    whyBuiltTitle: string;
    whyBuiltP1: string;
    whyBuiltP2: string;
    whyBuiltP3: string;
    howItWorksTitle: string;
    howItWorksIntro: string;
    howItWorksRedDesc: string;
    howItWorksYellowDesc: string;
    howItWorksGreenDesc: string;
    howItWorksCyanDesc: string;
    howItWorksBlueDesc: string;
    howItWorksMagentaDesc: string;
    howItWorksOutro: string;
    creditsTitle: string;
    researchData: string;
    researchDataDesc: string;
    development: string;
    developmentDesc: string;
    filmKnowledge: string;
    filmKnowledgeDesc: string;
    techStack: string;
    startComparing: string;
    madeWith: string;

    // Best For tags (common ones)
    goldenHour: string;
    vacation: string;
    nostalgicScenes: string;
    streetPhotography: string;
    travel: string;
    sunnyDays: string;
    nature: string;
    portraits: string;
    weddings: string;
    landscapes: string;
    nightPhotography: string;
    experimental: string;
    retroAesthetics: string;
    overcastDays: string;
    cinematicScenes: string;

    // Accessibility
    a11ySkipToContent: string;
    a11yMainNavigation: string;
    a11yFilmSelection: string;
    a11yColorChart: string;
    a11yAnalysisResults: string;
    a11yChangeLanguage: string;
    a11ySwitchToDarkMode: string;
    a11ySwitchToLightMode: string;
    a11yDismissBanner: string;
    a11yFilmSelected: string;
    a11yFilmDeselected: string;
    a11ySelectFilm: string;
    a11yDeselectFilm: string;
    a11yMaxFilmsSelected: string;
    a11yReferenceEnabled: string;
    a11yReferenceDisabled: string;
    a11yToggleReference: string;
    a11ySearchResults: string;
    a11yRadarChartDescription: string;
    a11yOpenExternalLink: string;

    // Chart Views
    viewVectorscope: string;
    viewVectorscopeDesc: string;
    viewAssumption: string;
    viewAssumptionDesc: string;
    digitalTargetBaseline: string;
    reportedDeltaTitle: string;
}

export const translations: Record<Language, Translations> = {
    en: {
        // Header
        appTitle: "Film Color Reference",
        appSubtitle: "Film specifications and source-linked color research",
        searchPlaceholder: "Search films...",
        about: "About",

        // Attribution Banner
        attributionText: "Inspired by",
        attributionLink: "Parvec's YouTube video",
        attributionAuthor: "compiled by Ronny, with manufacturer references and an evidence audit.",

        // Film Selector
        selectFilms: "SELECT FILMS",
        reference: "Reference",
        neutralBaseline: "Neutral Baseline",
        iso: "ISO",

        // Radar Chart
        red: "Red",
        yellow: "Yellow",
        green: "Green",
        cyan: "Cyan",
        blue: "Blue",
        magenta: "Magenta",

        // Analysis Panel
        smartAnalysis: "Film Description",
        colorScience: "Color Science",
        selectFilmPrompt: "Select a film stock to see detailed color science analysis.",
        warmTones: "Warm Tones",
        coolTones: "Cool Tones",
        colorNotes: "COLOR NOTES",
        bestFor: "BEST FOR",

        // Mobile Tabs
        films: "Films",
        chart: "Chart",
        analysis: "Analysis",

        // Footer
        footerTitle: "Film Color Reference",
        footerSubtitle: "A film reference by <RONNY> in NYC.",

        // About Page
        backToApp: "Back to App",
        whyBuiltTitle: "Why I Built This Page",
        whyBuiltP1: "I wanted one place to compare film specifications and find the research behind color claims. This is my reference for choosing a stock and checking its technical sources.",
        whyBuiltP2: "PARVEC’s <LINK> prompted the first version. The site now links those observations to video timestamps and adds manufacturer documents and resolution research.",
        whyBuiltP3: "I built this tool to keep film specifications and research observations together. A film's final colors depend on exposure, development and scanning; these references describe evidence and limitations, not an exact prediction of every photograph.",
        howItWorksTitle: "How It Works",
        howItWorksIntro: "The comparison separates verified manufacturer specifications and sourced PARVEC figures from explicitly labeled 6-axis visual transcriptions and qualitative assumptions:",
        howItWorksRedDesc: "How the film handles red tones",
        howItWorksYellowDesc: "Warmth and golden tones",
        howItWorksGreenDesc: "Vegetation and nature rendering",
        howItWorksCyanDesc: "Cool shadows and aquatic tones",
        howItWorksBlueDesc: "Sky and twilight rendering",
        howItWorksMagentaDesc: "Sunset and skin undertones",
        howItWorksOutro: "Reported figures are not independently reproduced measurements. Every assumed 6-axis curve discloses whether it is an uncalibrated PARVEC video transcription or a qualitative estimate, along with what remains unknown.",
        creditsTitle: "Credits & Resources",
        researchData: "Research & Data",
        researchDataDesc: "PARVEC rendition observations are attributed to the exact video timestamp; manufacturer specifications are stored separately with first-party sources.",
        development: "Development",
        developmentDesc: "Built by Ronny as a personal reference tool and learning project.",
        filmKnowledge: "Film Knowledge",
        filmKnowledgeDesc: "I loved these smarter everyday videos about film photography:",
        // techStack: "Tech Stack",
        // startComparing: "Start Comparing Films",
        madeWith: "A film reference by <RONNY> in NYC.",

        // Best For tags
        goldenHour: "Golden Hour",
        vacation: "Vacation",
        nostalgicScenes: "Nostalgic Scenes",
        streetPhotography: "Street Photography",
        travel: "Travel",
        sunnyDays: "Sunny Days",
        nature: "Nature",
        portraits: "Portraits",
        weddings: "Weddings",
        landscapes: "Landscapes",
        nightPhotography: "Night Photography",
        experimental: "Experimental",
        retroAesthetics: "Retro Aesthetics",
        overcastDays: "Overcast Days",
        cinematicScenes: "Cinematic Scenes",

        // Accessibility
        a11ySkipToContent: "Skip to main content",
        a11yMainNavigation: "Main navigation",
        a11yFilmSelection: "Film selection panel",
        a11yColorChart: "Evidence-backed saturation comparison",
        a11yAnalysisResults: "Film analysis results",
        a11yChangeLanguage: "Change language",
        a11ySwitchToDarkMode: "Switch to dark mode",
        a11ySwitchToLightMode: "Switch to light mode",
        a11yDismissBanner: "Dismiss attribution banner",
        a11yFilmSelected: "selected",
        a11yFilmDeselected: "deselected",
        a11ySelectFilm: "Select film",
        a11yDeselectFilm: "Deselect film",
        a11yMaxFilmsSelected: "Maximum of 3 films can be selected",
        a11yReferenceEnabled: "Reference baseline enabled",
        a11yReferenceDisabled: "Reference baseline disabled",
        a11yToggleReference: "Toggle reference baseline",
        a11ySearchResults: "films found",
        a11yRadarChartDescription: "Multi-mode chart displaying author-reported saturation differences, polar vectorscope geometry, and approximate color rendition profiles for selected film stocks",
        a11yOpenExternalLink: "Opens in new tab",
        techStack: "",
        startComparing: "Start Comparing",

        // Chart Views
        viewVectorscope: "Source overlays",
        viewVectorscopeDesc: "Approximate video transcriptions on fixed color axes",
        viewAssumption: "Profile estimates",
        viewAssumptionDesc: "Assumed 6-axis shape based on visual video approximation",
        digitalTargetBaseline: "Digital Target Baseline (SpyderCHECKR 24)",
        reportedDeltaTitle: "Reported Saturation Delta"
    },

    es: {
        // Header
        appTitle: "Rollos color de referencia",
        appSubtitle: "Especificaciones de películas y estudios de color con fuentes",
        searchPlaceholder: "Buscar rollos...",
        about: "Acerca de",

        // Attribution Banner
        attributionText: "Inspirado en",
        attributionLink: "el video de YouTube de Parvec",
        attributionAuthor: "recopilado por Ronny, con referencias de fabricantes y una revisión de las pruebas.",

        // Film Selector
        selectFilms: "SELECCIONAR ROLLOS",
        reference: "Referencia",
        neutralBaseline: "Base Neutral",
        iso: "ISO",

        // Radar Chart
        red: "Rojo",
        yellow: "Amarillo",
        green: "Verde",
        cyan: "Cian",
        blue: "Azul",
        magenta: "Magenta",

        // Analysis Panel
        smartAnalysis: "Descripción del Rollo",
        colorScience: "Ciencia del Color",
        selectFilmPrompt: "Selecciona un rollo para ver el análisis detallado de ciencia del color.",
        warmTones: "Tonos Cálidos",
        coolTones: "Tonos Fríos",
        colorNotes: "NOTAS DE COLOR",
        bestFor: "IDEAL PARA",

        // Mobile Tabs
        films: "Rollos",
        chart: "Gráfico",
        analysis: "Descripción",

        // Footer
        footerTitle: "Color de Referencia para Rollos",
        footerSubtitle: "Una referencia de películas de <RONNY> en Nueva York.",

        // About Page
        backToApp: "Volver a la App",
        whyBuiltTitle: "Por Qué Construí Esta página",
        whyBuiltP1: "Quería reunir las especificaciones de las películas y las fuentes de las afirmaciones sobre su color. Uso esta referencia para elegir una película y consultar su documentación técnica.",
        whyBuiltP2: "El <LINK> de PARVEC dio origen a la primera versión. El sitio enlaza sus observaciones con momentos del vídeo y añade documentos de fabricantes e investigación sobre resolución.",
        whyBuiltP3: "Esta herramienta reúne especificaciones y observaciones de estudios. El color final depende de la exposición, el revelado y el escaneado; las referencias no predicen exactamente cada fotografía.",
        howItWorksTitle: "Cómo Funciona",
        howItWorksIntro: "La comparación separa las especificaciones de fabricantes y cifras citadas de PARVEC de las transcripciones visuales y supuestos cualitativos debidamente etiquetados:",
        howItWorksRedDesc: "Cómo el rollo maneja los tonos rojos",
        howItWorksYellowDesc: "Calidez y tonos dorados",
        howItWorksGreenDesc: "Vegetación y renderizado de naturaleza",
        howItWorksCyanDesc: "Sombras frías y tonos acuáticos",
        howItWorksBlueDesc: "Cielo y renderizado de la penumbra",
        howItWorksMagentaDesc: "Atardeceres y subtonos de piel",
        howItWorksOutro: "Las cifras citadas no son mediciones reproducidas de forma independiente. Cada perfil de 6 ejes indica explícitamente sus supuestos (transcripción visual sin calibrar o estimación cualitativa) y lo que permanece desconocido.",
        creditsTitle: "Créditos y Recursos",
        researchData: "Investigación y Datos",
        researchDataDesc: "Las observaciones de PARVEC citan el momento exacto del video; las especificaciones del fabricante se almacenan aparte con fuentes de primera mano.",
        development: "Desarrollo",
        developmentDesc: "Construido por Ronny como herramienta de referencia personal.",
        filmKnowledge: "Aprendizaje",
        filmKnowledgeDesc: "Yo ame estos videos de Smarter Everyday sobre rollos y la fotografía analógica.",
        // techStack: "Stack Tecnológico",
        // startComparing: "Comenzar a Comparar rollos",
        madeWith: "Una referencia de películas de <RONNY> en Nueva York.",

        // Best For tags
        goldenHour: "Hora Dorada",
        vacation: "Vacaciones",
        nostalgicScenes: "Escenas Nostálgicas",
        streetPhotography: "Fotografía Callejera",
        travel: "Viajes",
        sunnyDays: "Días Soleados",
        nature: "Naturaleza",
        portraits: "Retratos",
        weddings: "Bodas",
        landscapes: "Paisajes",
        nightPhotography: "Fotografía Nocturna",
        experimental: "Experimental",
        retroAesthetics: "Estética Retro",
        overcastDays: "Días Nublados",
        cinematicScenes: "Escenas Cinematográficas",

        // Accessibility
        a11ySkipToContent: "Saltar al contenido principal",
        a11yMainNavigation: "Navegación principal",
        a11yFilmSelection: "Panel de selección de rollos",
        a11yColorChart: "Comparación de saturación respaldada por evidencia",
        a11yAnalysisResults: "Resultados del análisis de rollo",
        a11yChangeLanguage: "Cambiar idioma",
        a11ySwitchToDarkMode: "Cambiar a modo oscuro",
        a11ySwitchToLightMode: "Cambiar a modo claro",
        a11yDismissBanner: "Cerrar banner de atribución",
        a11yFilmSelected: "seleccionada",
        a11yFilmDeselected: "deseleccionada",
        a11ySelectFilm: "Seleccionar rollo",
        a11yDeselectFilm: "Deseleccionar rollo",
        a11yMaxFilmsSelected: "Se pueden seleccionar máximo 3 rollos",
        a11yReferenceEnabled: "Línea base de referencia habilitada",
        a11yReferenceDisabled: "Línea base de referencia deshabilitada",
        a11yToggleReference: "Alternar línea base de referencia",
        a11ySearchResults: "Rollos encontrados",
        a11yRadarChartDescription: "Gráfico multimodo que muestra diferencias de saturación informadas por los autores, geometría de vectorscopio polar y perfiles aproximados para los rollos seleccionados",
        a11yOpenExternalLink: "Abre en nueva pestaña",
        techStack: "",
        startComparing: "Empezar a comparar",

        // Chart Views
        viewVectorscope: "Perfiles de la fuente",
        viewVectorscopeDesc: "Transcripciones aproximadas en ejes de color fijos",
        viewAssumption: "Perfiles estimados",
        viewAssumptionDesc: "Forma supuesta de 6 ejes basada en aproximación visual",
        digitalTargetBaseline: "Línea Base Digital (SpyderCHECKR 24)",
        reportedDeltaTitle: "Diferencia de Saturación Reportada"
    },

    fr: {
        // Header
        appTitle: "Référence des couleurs des films",
        appSubtitle: "Spécifications des films et recherches colorimétriques sourcées",
        searchPlaceholder: "Rechercher des films...",
        about: "À propos",

        // Attribution Banner
        attributionText: "Inspiré de",
        attributionLink: "la vidéo YouTube de Parvec",
        attributionAuthor: "compilé par Ronny, avec des références fabricants et un audit des preuves.",

        // Film Selector
        selectFilms: "SÉLECTIONNER LES FILMS",
        reference: "Référence",
        neutralBaseline: "Neutre",
        iso: "ISO",

        // Radar Chart
        red: "Rouge",
        yellow: "Jaune",
        green: "Vert",
        cyan: "Cyan",
        blue: "Bleu",
        magenta: "Magenta",

        // Analysis Panel
        smartAnalysis: "Description du Film",
        colorScience: "Science des Couleurs",
        selectFilmPrompt: "Sélectionnez une pellicule pour voir l'analyse détaillée de la science des couleurs.",
        warmTones: "Tons Chauds",
        coolTones: "Tons Froids",
        colorNotes: "NOTES DE COULEUR",
        bestFor: "IDÉAL POUR",

        // Mobile Tabs
        films: "Films",
        chart: "Graphique",
        analysis: "Analyse",

        // Footer
        footerTitle: "Référence sur les couleurs des pellicules",
        footerSubtitle: "Une référence sur les films par <RONNY> à New York.",

        // About Page
        backToApp: "Retour à l'App",
        whyBuiltTitle: "Pourquoi j'ai créé cette page",
        whyBuiltP1: "Je voulais réunir les caractéristiques des films et les sources des observations sur leurs couleurs. Cette référence me sert à choisir un film et à consulter sa documentation technique.",
        whyBuiltP2: "La <LINK> de PARVEC a inspiré la première version. Le site relie ses observations aux passages de la vidéo et ajoute des documents de fabricants et des recherches sur la résolution.",
        whyBuiltP3: "Cet outil rassemble les spécifications et les observations de recherche. Le rendu dépend de l'exposition, du développement et de la numérisation ; ces références ne prédisent pas exactement chaque photographie.",
        howItWorksTitle: "Comment Ça Marche",
        howItWorksIntro: "La comparaison sépare les spécifications des fabricants et les chiffres cités de PARVEC des transcriptions visuelles et hypothèses qualitatives explicitement étiquetées :",
        howItWorksRedDesc: "Comment la pellicule gère les tons rouges",
        howItWorksYellowDesc: "Chaleur et tons dorés",
        howItWorksGreenDesc: "Végétation et rendu nature",
        howItWorksCyanDesc: "Ombres froides et tons aquatiques",
        howItWorksBlueDesc: "Ciel et rendu crépusculaire",
        howItWorksMagentaDesc: "Couchers de soleil et sous-tons de peau",
        howItWorksOutro: "Les chiffres cités ne sont pas des mesures reproduites indépendamment. Chaque profil à 6 axes précise s'il s'agit d'une transcription visuelle non calibrée ou d'une estimation qualitative, ainsi que ce qui reste inconnu.",
        creditsTitle: "Crédits et Ressources",
        researchData: "Recherche et Données",
        researchDataDesc: "Les observations de PARVEC citent l'horodatage exact ; les spécifications constructeur sont conservées séparément avec des sources officielles.",
        development: "Développement",
        developmentDesc: "Créé par Ronny comme outil de référence personnel.",
        filmKnowledge: "Connaissances pellicules",
        filmKnowledgeDesc: "J'ai adoré ces vidéos Smarter Everyday sur la photographie argentique ",
        madeWith: "Une référence sur les films par <RONNY> à New York.",

        // Best For tags
        goldenHour: "Heure Dorée",
        vacation: "Vacances",
        nostalgicScenes: "Scènes Nostalgiques",
        streetPhotography: "Photographie de Rue",
        travel: "Voyage",
        sunnyDays: "Jours Ensoleillés",
        nature: "Nature",
        portraits: "Portraits",
        weddings: "Mariages",
        landscapes: "Paysages",
        nightPhotography: "Photographie de Nuit",
        experimental: "Expérimental",
        retroAesthetics: "Esthétique Rétro",
        overcastDays: "Jours Nuageux",
        cinematicScenes: "Scènes Cinématiques",

        // Accessibility
        a11ySkipToContent: "Aller au contenu principal",
        a11yMainNavigation: "Navigation principale",
        a11yFilmSelection: "Panneau de sélection des pellicules",
        a11yColorChart: "Comparaison de saturation fondée sur des preuves",
        a11yAnalysisResults: "Résultats d'analyse de pellicule",
        a11yChangeLanguage: "Changer de langue",
        a11ySwitchToDarkMode: "Passer en mode sombre",
        a11ySwitchToLightMode: "Passer en mode clair",
        a11yDismissBanner: "Fermer la bannière d'attribution",
        a11yFilmSelected: "sélectionnée",
        a11yFilmDeselected: "désélectionnée",
        a11ySelectFilm: "Sélectionner la pellicule",
        a11yDeselectFilm: "Désélectionner la pellicule",
        a11yMaxFilmsSelected: "Maximum 3 pellicules peuvent être sélectionnées",
        a11yReferenceEnabled: "Référence de base activée",
        a11yReferenceDisabled: "Référence de base désactivée",
        a11yToggleReference: "Basculer la référence de base",
        a11ySearchResults: "pellicules trouvées",
        a11yRadarChartDescription: "Graphique multimode affichant les différences de saturation rapportées par les auteurs, la géométrie du vectorscope polaire et les profils approximatifs pour les films sélectionnés",
        a11yOpenExternalLink: "Ouvre dans un nouvel onglet",
        techStack: "",
        startComparing: "Commencer à comparer",

        // Chart Views
        viewVectorscope: "Profils de la source",
        viewVectorscopeDesc: "Transcriptions approximatives sur des axes de couleur fixes",
        viewAssumption: "Profils estimés",
        viewAssumptionDesc: "Forme supposée à 6 axes basée sur une approximation visuelle",
        digitalTargetBaseline: "Ligne de Base Numérique (SpyderCHECKR 24)",
        reportedDeltaTitle: "Écart de Saturation Rapporté"
    }
};
