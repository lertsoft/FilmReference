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

    // Feedback Dialog & Triggers
    feedbackButton: string;
    feedbackTitle: string;
    feedbackIntro: string;
    feedbackTopicLabel: string;
    feedbackTopicFix: string;
    feedbackTopicDatasheet: string;
    feedbackTopicBug: string;
    feedbackTopicIdea: string;
    feedbackContextLabel: string;
    feedbackContextPlaceholder: string;
    feedbackMessageLabel: string;
    feedbackMessagePlaceholder: string;
    feedbackMessageHint: string;
    feedbackErrorEmpty: string;
    feedbackErrorShort: string;
    feedbackSubmit: string;
    feedbackCopyEmail: string;
    feedbackCopyNote: string;
    feedbackCopiedEmail: string;
    feedbackCopiedNote: string;
    feedbackOpenedHint: string;
    feedbackDirectLabel: string;
    feedbackClose: string;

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
        appSubtitle: "Film specs, datasheets, and color notes",
        searchPlaceholder: "Search films...",
        about: "About",

        // Attribution Banner
        attributionText: "Inspired by",
        attributionLink: "Parvec's YouTube video",
        attributionAuthor: "put together by Ronny with manufacturer datasheets and source notes.",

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
        smartAnalysis: "Film Notes",
        colorScience: "Color & Specs",
        selectFilmPrompt: "Pick a film stock on the left to read its specs, datasheet, and color notes.",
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
        whyBuiltP1: "I wanted one clean place to compare film stocks side by side and actually see where color claims come from. I use this as my own cheat sheet when picking a roll or digging up an official datasheet.",
        whyBuiltP2: "PARVEC's <LINK> sparked the first version. Since then, I've linked those video comparisons to exact timestamps and added manufacturer PDFs, respool family trees, and resolution comparisons.",
        whyBuiltP3: "A film's look in real life depends heavily on how you meter, develop, and scan it. Think of the charts and notes here as a starting point grounded in sources—not a guarantee of how every frame will turn out.",
        howItWorksTitle: "How It Works",
        howItWorksIntro: "We keep hard facts separate from ballpark estimates so you always know what you're looking at:",
        howItWorksRedDesc: "How the film handles red tones",
        howItWorksYellowDesc: "Warmth and golden tones",
        howItWorksGreenDesc: "Vegetation and nature rendering",
        howItWorksCyanDesc: "Cool shadows and aquatic tones",
        howItWorksBlueDesc: "Sky and twilight rendering",
        howItWorksMagentaDesc: "Sunset and skin undertones",
        howItWorksOutro: "Every 6-color chart clearly says whether it was read from a PARVEC video frame or sketched from a datasheet or brand description—never dressed up as a lab measurement.",
        creditsTitle: "Credits & Resources",
        researchData: "Research & Data",
        researchDataDesc: "PARVEC color notes link straight to the timestamp in the video, while official film specs and PDFs come from the manufacturers themselves.",
        development: "Development",
        developmentDesc: "Built by Ronny as a personal film reference and ongoing side project.",
        filmKnowledge: "Film Knowledge",
        filmKnowledgeDesc: "I loved these Smarter Every Day videos about how film actually works:",
        madeWith: "A film reference by <RONNY> in NYC.",

        // Feedback Dialog & Triggers
        feedbackButton: "Share feedback",
        feedbackTitle: "Send me a note",
        feedbackIntro: "Spot a broken datasheet link, wrong spec, or something we can improve? Send me an email so I can fix it.",
        feedbackTopicLabel: "What's this about?",
        feedbackTopicFix: "Fix wrong info or a broken link",
        feedbackTopicDatasheet: "Missing datasheet or film stock",
        feedbackTopicBug: "Website bug or layout issue",
        feedbackTopicIdea: "Suggestion or general note",
        feedbackContextLabel: "Film or page (optional)",
        feedbackContextPlaceholder: "e.g. Kodak Portra 400 or Research tab",
        feedbackMessageLabel: "Your note",
        feedbackMessagePlaceholder: "What did you notice, or what should be updated?",
        feedbackMessageHint: "Opens a pre-filled draft in your email app addressed to ronny@coste.cc.",
        feedbackErrorEmpty: "Write a short note before sending.",
        feedbackErrorShort: "Please add a few more words (at least 8 characters).",
        feedbackSubmit: "Open in your email app",
        feedbackCopyEmail: "Copy ronny@coste.cc",
        feedbackCopyNote: "Copy full note",
        feedbackCopiedEmail: "Copied ronny@coste.cc to your clipboard.",
        feedbackCopiedNote: "Copied your full note—paste it into any email app.",
        feedbackOpenedHint: "Your email app should open with the draft ready. If nothing popped up, email",
        feedbackDirectLabel: "Or write directly to me",
        feedbackClose: "Close contact sheet",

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
        a11yColorChart: "Color saturation comparison",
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
        a11yRadarChartDescription: "Multi-mode chart displaying saturation differences from PARVEC's video, polar vectorscope views, and estimated color profiles for selected film stocks",
        a11yOpenExternalLink: "Opens in new tab",
        techStack: "",
        startComparing: "Start Comparing",

        // Chart Views
        viewVectorscope: "Video overlays",
        viewVectorscopeDesc: "Approximate shapes read from PARVEC's video vectorscope",
        viewAssumption: "Estimated profiles",
        viewAssumptionDesc: "6-color ballpark shapes from video frames or datasheets",
        digitalTargetBaseline: "Digital Target Baseline (SpyderCHECKR 24)",
        reportedDeltaTitle: "Reported Saturation Change"
    },

    es: {
        // Header
        appTitle: "Rollos color de referencia",
        appSubtitle: "Fichas técnicas, especificaciones y notas de color",
        searchPlaceholder: "Buscar rollos...",
        about: "Acerca de",

        // Attribution Banner
        attributionText: "Inspirado en",
        attributionLink: "el video de YouTube de Parvec",
        attributionAuthor: "recopilado por Ronny, con fichas de fabricantes y notas de fuentes.",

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
        smartAnalysis: "Notas del Rollo",
        colorScience: "Color y Ficha",
        selectFilmPrompt: "Elige un rollo a la izquierda para ver su ficha técnica y notas de color.",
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
        whyBuiltTitle: "Por Qué Construí Esta Página",
        whyBuiltP1: "Quería un solo lugar claro para comparar películas lado a lado y ver de dónde salen las afirmaciones sobre su color. Lo uso como referencia personal al elegir un rollo o buscar su ficha oficial.",
        whyBuiltP2: "El <LINK> de PARVEC inspiró la primera versión. Ahora el sitio enlaza esas observaciones con el minuto exacto del vídeo y suma PDFs de fabricantes, familias de películas y comparaciones de resolución.",
        whyBuiltP3: "El color final de un rollo depende muchísimo de la exposición, el revelado y el escaneado. Tómalo como una guía basada en fuentes reales, no como una predicción exacta de cada foto.",
        howItWorksTitle: "Cómo Funciona",
        howItWorksIntro: "Separamos los datos oficiales de las estimaciones aproximadas para que siempre sepas qué estás viendo:",
        howItWorksRedDesc: "Cómo el rollo maneja los tonos rojos",
        howItWorksYellowDesc: "Calidez y tonos dorados",
        howItWorksGreenDesc: "Vegetación y renderizado de naturaleza",
        howItWorksCyanDesc: "Sombras frías y tonos acuáticos",
        howItWorksBlueDesc: "Cielo y renderizado de la penumbra",
        howItWorksMagentaDesc: "Atardeceres y subtonos de piel",
        howItWorksOutro: "Cada gráfico de 6 colores indica si salió de un fotograma del video de PARVEC o de una estimación basada en fichas técnicas, nunca como una medición de laboratorio.",
        creditsTitle: "Créditos y Recursos",
        researchData: "Investigación y Datos",
        researchDataDesc: "Las notas de color de PARVEC enlazan al minuto exacto del video; las especificaciones y PDFs provienen directamente de los fabricantes.",
        development: "Desarrollo",
        developmentDesc: "Creado por Ronny como herramienta de referencia personal.",
        filmKnowledge: "Aprendizaje",
        filmKnowledgeDesc: "Me encantaron estos videos de Smarter Every Day sobre cómo funciona la película:",
        madeWith: "Una referencia de películas de <RONNY> en Nueva York.",

        // Feedback Dialog & Triggers
        feedbackButton: "Enviar comentario",
        feedbackTitle: "Escríbeme",
        feedbackIntro: "¿Viste un enlace roto, un dato incorrecto o algo que podamos mejorar? Mándame un correo para arreglarlo.",
        feedbackTopicLabel: "¿De qué se trata?",
        feedbackTopicFix: "Corregir un dato o enlace roto",
        feedbackTopicDatasheet: "Falta una ficha técnica o película",
        feedbackTopicBug: "Error visual o fallo del sitio",
        feedbackTopicIdea: "Sugerencia o comentario",
        feedbackContextLabel: "Película o página (opcional)",
        feedbackContextPlaceholder: "Ej. Kodak Portra 400 o pestaña Investigación",
        feedbackMessageLabel: "Tu mensaje",
        feedbackMessagePlaceholder: "¿Qué notaste o qué deberíamos actualizar?",
        feedbackMessageHint: "Abre un borrador en tu app de correo dirigido a ronny@coste.cc.",
        feedbackErrorEmpty: "Escribe un breve mensaje antes de enviar.",
        feedbackErrorShort: "Añade un poco más de detalle (mínimo 8 caracteres).",
        feedbackSubmit: "Abrir en app de correo",
        feedbackCopyEmail: "Copiar ronny@coste.cc",
        feedbackCopyNote: "Copiar mensaje",
        feedbackCopiedEmail: "Se copió ronny@coste.cc al portapapeles.",
        feedbackCopiedNote: "Mensaje copiado: pégalo en cualquier correo.",
        feedbackOpenedHint: "Tu app de correo debería abrirse con el borrador listo. Si no se abrió, escribe a",
        feedbackDirectLabel: "O escríbeme directamente",
        feedbackClose: "Cerrar ventana de contacto",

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
        a11yColorChart: "Comparación de saturación",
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
        a11yRadarChartDescription: "Gráfico multimodo que muestra diferencias de saturación del video de PARVEC, vectorscopio polar y perfiles estimados para los rollos seleccionados",
        a11yOpenExternalLink: "Abre en nueva pestaña",
        techStack: "",
        startComparing: "Empezar a comparar",

        // Chart Views
        viewVectorscope: "Lecturas del video",
        viewVectorscopeDesc: "Formas aproximadas leídas del vectorscopio de PARVEC",
        viewAssumption: "Perfiles estimados",
        viewAssumptionDesc: "Formas aproximadas de 6 colores según video o fichas técnicas",
        digitalTargetBaseline: "Línea Base Digital (SpyderCHECKR 24)",
        reportedDeltaTitle: "Cambio de Saturación Reportado"
    },

    fr: {
        // Header
        appTitle: "Référence des couleurs des films",
        appSubtitle: "Fiches techniques, caractéristiques et notes couleur",
        searchPlaceholder: "Rechercher des films...",
        about: "À propos",

        // Attribution Banner
        attributionText: "Inspiré de",
        attributionLink: "la vidéo YouTube de Parvec",
        attributionAuthor: "compilé par Ronny avec des fiches fabricants et des notes de sources.",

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
        smartAnalysis: "Notes sur le film",
        colorScience: "Couleur et fiche",
        selectFilmPrompt: "Sélectionnez une pellicule à gauche pour voir sa fiche technique et ses notes couleur.",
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
        whyBuiltP1: "Je voulais un endroit clair pour comparer des pellicules côte à côte et voir d'où viennent les informations sur leurs couleurs. Je m'en sers pour choisir un film ou retrouver sa fiche officielle.",
        whyBuiltP2: "La <LINK> de PARVEC a inspiré la première version. Depuis, le site relie ces observations au passage exact de la vidéo et ajoute des PDF fabricants, des liens de réembobinage et des comparaisons de résolution.",
        whyBuiltP3: "Le rendu final dépend beaucoup de l'exposition, du développement et du scan. Voyez ces notes comme un repère basé sur des sources, pas comme une prédiction exacte de chaque photo.",
        howItWorksTitle: "Comment Ça Marche",
        howItWorksIntro: "Nous séparons les données officielles des estimations approximatives pour que vous sachiez toujours à quoi vous fier :",
        howItWorksRedDesc: "Comment la pellicule gère les tons rouges",
        howItWorksYellowDesc: "Chaleur et tons dorés",
        howItWorksGreenDesc: "Végétation et rendu nature",
        howItWorksCyanDesc: "Ombres froides et tons aquatiques",
        howItWorksBlueDesc: "Ciel et rendu crépusculaire",
        howItWorksMagentaDesc: "Couchers de soleil et sous-tons de peau",
        howItWorksOutro: "Chaque graphique à 6 couleurs précise s'il provient d'une image de la vidéo PARVEC ou d'une estimation qualitative tirée des fiches techniques—jamais d'une mesure de laboratoire.",
        creditsTitle: "Crédits et Ressources",
        researchData: "Recherche et Données",
        researchDataDesc: "Les observations de PARVEC renvoient à l'horodatage exact de la vidéo ; les caractéristiques et PDF proviennent directement des fabricants.",
        development: "Développement",
        developmentDesc: "Créé par Ronny comme outil de référence personnel.",
        filmKnowledge: "Connaissances pellicules",
        filmKnowledgeDesc: "J'ai adoré ces vidéos Smarter Every Day sur la photographie argentique :",
        madeWith: "Une référence sur les films par <RONNY> à New York.",

        // Feedback Dialog & Triggers
        feedbackButton: "Envoyer un retour",
        feedbackTitle: "Écrire à moi",
        feedbackIntro: "Un lien cassé, une fiche manquante ou une erreur repérée ? Envoyez-moi un e-mail pour que je puisse corriger.",
        feedbackTopicLabel: "Quel est le sujet ?",
        feedbackTopicFix: "Corriger une info ou un lien cassé",
        feedbackTopicDatasheet: "Fiche technique ou film manquant",
        feedbackTopicBug: "Bug ou problème d'affichage",
        feedbackTopicIdea: "Suggestion ou remarque",
        feedbackContextLabel: "Film ou page (optionnel)",
        feedbackContextPlaceholder: "Ex. Kodak Portra 400 ou onglet Recherche",
        feedbackMessageLabel: "Votre message",
        feedbackMessagePlaceholder: "Qu'avez-vous remarqué ou que faut-il mettre à jour ?",
        feedbackMessageHint: "Ouvre un brouillon pré-rempli dans votre messagerie vers ronny@coste.cc.",
        feedbackErrorEmpty: "Écrivez un court message avant d'envoyer.",
        feedbackErrorShort: "Ajoutez quelques mots de plus (au moins 8 caractères).",
        feedbackSubmit: "Ouvrir dans la messagerie",
        feedbackCopyEmail: "Copier ronny@coste.cc",
        feedbackCopyNote: "Copier le message",
        feedbackCopiedEmail: "Adresse ronny@coste.cc copiée.",
        feedbackCopiedNote: "Message complet copié — collez-le dans votre messagerie.",
        feedbackOpenedHint: "Votre messagerie devrait s'ouvrir avec le brouillon prêt. Sinon, écrivez à",
        feedbackDirectLabel: "Ou écrivez-moi directement",
        feedbackClose: "Fermer la fenêtre de contact",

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
        a11yColorChart: "Comparaison de saturation",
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
        a11yRadarChartDescription: "Graphique multimode affichant les écarts de saturation issus de la vidéo PARVEC, le vectorscope polaire et les profils estimés des films sélectionnés",
        a11yOpenExternalLink: "Ouvre dans un nouvel onglet",
        techStack: "",
        startComparing: "Commencer à comparer",

        // Chart Views
        viewVectorscope: "Lectures vidéo",
        viewVectorscopeDesc: "Formes approximatives relevées sur le vectorscope de PARVEC",
        viewAssumption: "Profils estimés",
        viewAssumptionDesc: "Formes indicatives à 6 couleurs issues de la vidéo ou des fiches",
        digitalTargetBaseline: "Ligne de Base Numérique (SpyderCHECKR 24)",
        reportedDeltaTitle: "Écart de Saturation Rapporté"
    }
};
