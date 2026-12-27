// Typst Template - Rapport de Stage PFE - Resto Tétouan POS
// Compilateur : typst compile rapport.typ rapport.pdf

#set document(title: "Rapport de Stage PFE - Resto Tétouan POS", author: "Oussama El Khamlichi")

#let theme-color = rgb("#1e3a8a") // Bleu foncé (#1E3A8A)
#let subtitle-color = rgb("#3b82f6") // Bleu moyen (#3B82F6)
#let text-color = rgb("#333333") // Noir doux (#333333)
#let border-color = rgb("#d1d5db") // Gris clair (#D1D5DB)
#let line-color = rgb("#e5e7eb") // Gris très clair (#E5E7EB)
#let accent-color = rgb("#10b981") // Vert moderne (#10B981)
#let bg-dark = rgb("#0f172a") // Bleu marine (#0F172A)
#let bg-light = rgb("#f8fafc") // Gris très clair (#F8FAFC)

// Setup page size, margins, header, footer, and background frame
#set page(
  paper: "a4",
  margin: (top: 3.2cm, bottom: 3.2cm, left: 2.5cm, right: 2.5cm),
  header: context {
    let page-num = here().page()
    if page-num > 1 [
      #v(0.3cm)
      #grid(
        columns: (1fr, 1fr),
        align(left)[
          #text(8pt, weight: "medium", fill: theme-color)[OFPPT — ISMO Tétouan]
        ],
        align(right)[
          #text(8pt, fill: rgb("#718096"))[Rapport de Stage — Resto Tétouan POS]
        ]
      )
    ]
  },
  footer: context {
    let page-num = here().page()
    if page-num > 1 [
      #align(center)[
        #grid(
          columns: (1fr, 1fr, 1fr),
          align(left)[
            #text(8pt, fill: rgb("#718096"))[Oussama El Khamlichi]
          ],
          align(center)[
            #text(10pt, weight: "bold", fill: theme-color)[#page-num]
          ],
          align(right)[
            #text(8pt, fill: rgb("#718096"))[Filière DEVOWFS]
          ]
        )
        #v(0.5cm)
      ]
    ]
  },
  background: context {
    let page-num = here().page()
    if page-num > 1 [
      // Top elegant running header line
      #place(top + center, dy: 2.4cm)[
        #line(length: 18.2cm, stroke: 0.5pt + border-color)
      ]
      
      // Bottom elegant running footer line
      #place(bottom + center, dy: -2.4cm)[
        #line(length: 18.2cm, stroke: 0.5pt + border-color)
      ]

      // Simple elegant page border box matching the application theme
      #place(center + horizon)[
        #rect(
          width: 18.2cm,
          height: 26.7cm,
          stroke: 1pt + theme-color
        )
      ]
    ] else [
      // Bold simple page border for page 1 matching the application theme
      #place(center + horizon)[
        #rect(
          width: 18.2cm,
          height: 26.7cm,
          stroke: 2.5pt + theme-color
        )
      ]
    ]
  }
)

#set text(
  font: ("Segoe UI", "Arial", "Liberation Sans", "sans-serif"), 
  size: 11pt,
  fill: text-color
)

#set par(justify: true, leading: 0.8em, spacing: 1.3em)

// List and enum spacing
#set list(spacing: 1em, marker: ([•], [◦]))
#set enum(spacing: 1em)

// Style for Headings
#show heading: it => [
  #v(0.6cm)
  #it
  #v(0.3cm)
]

// Custom styling for Chapter Level 1 headings with a modern light blue banner and thick left border
#show heading.where(level: 1): it => block(
  width: 100%,
  stroke: (left: 4pt + theme-color),
  inset: (left: 12pt, y: 8pt),
  fill: bg-light,
  radius: (right: 4pt),
  [
    #v(0.1cm)
    #text(fill: theme-color, weight: "bold", size: 16pt)[#it.body]
    #v(0.1cm)
  ]
)

#show heading.where(level: 2): it => [
  #v(0.6cm)
  #line(length: 100%, stroke: 0.5pt + line-color)
  #v(0.2cm)
  #text(fill: theme-color, weight: "bold", size: 13pt)[#it.body]
  #v(0.3cm)
]

#show heading.where(level: 3): it => [
  #v(0.4cm)
  #text(fill: subtitle-color, weight: "bold", size: 11.5pt)[#it.body]
  #v(0.15cm)
]

// Styling for boxes (Alert style)
#let alertbox(title, content) = {
  rect(
    width: 100%,
    fill: bg-light,
    stroke: (left: 4pt + theme-color, rest: 0.5pt + border-color),
    inset: 12pt,
    radius: (right: 4pt)
  )[
    #text(11pt, weight: "bold", fill: theme-color)[#title]\
    #v(4pt)
    #text(10pt, fill: text-color)[#content]
  ]
}

// Screenshot and Diagram display function
#let displayscreen(title, img-path, width: 85%) = {
  v(0.2cm)
  block(width: 100%, breakable: false)[
    #align(center)[
      #block(
        width: width,
        stroke: 0.5pt + border-color,
        radius: 6pt,
        fill: white,
        inset: 4pt,
        outset: 0pt,
        clip: true
      )[
        #image(img-path, width: 100%)
      ]
      #v(0.15cm)
      #text(9pt, weight: "bold", style: "italic", fill: subtitle-color)[#title]
    ]
  ]
  v(0.2cm)
}

// Set global table style
#set table(
  stroke: (x, y) => if y == 0 { none } else { (top: 0.5pt + line-color) },
  fill: (x, y) => {
    if y == 0 { theme-color }
    else if calc.even(y) { bg-light }
    else { white }
  },
  inset: (x: 10pt, y: 8pt),
  align: (col, row) => if row == 0 { center + horizon } else { left + horizon }
)

#show table.cell: set text(size: 9.5pt)
#show table.cell: set par(justify: false, leading: 0.55em, spacing: 0.6em)
#show table.cell.where(y: 0): set text(fill: white, weight: "bold", size: 10.5pt)

#show table: it => block(
  stroke: 0.5pt + border-color,
  radius: 6pt,
  clip: true,
  breakable: false,
  it
)

// --- PAGE 1: PAGE DE GARDE ---
#align(center)[
  #v(-0.6cm)
  #image("/media/ofppt_logo.png", width: 12%)
  #v(0.1cm)
  #text(12pt, weight: "bold", fill: theme-color)[OFPPT]\
  #v(-0.1cm)
  #text(8.5pt, fill: luma(80))[Office de la Formation Professionnelle et de la Promotion du Travail]\
  #v(-0.15cm)
  #text(8.5pt, fill: luma(100))[Direction Régionale Tanger-Tétouan-Al Hoceima — ISMO Tétouan]
  #v(0.15cm)
  #line(length: 40%, stroke: 0.8pt + border-color)
  
  #v(0.35cm)
  
  #grid(
    columns: (6pt, 1fr),
    gutter: 18pt,
    rect(width: 6pt, height: 3.8cm, fill: theme-color, radius: 3pt),
    align(left + horizon)[
      #text(20pt, weight: "extrabold", fill: theme-color)[RAPPORT DE STAGE PFE]\
      #v(0.08cm)
      #text(10.5pt, style: "italic", fill: luma(100))[Projet de Fin d'Études — Session Juin 2026]\
      #v(0.15cm)
      #text(13pt, weight: "bold", fill: theme-color)[Conception et Développement d'un Système de Gestion de Stock et Point de Vente (POS) « Resto Tétouan »]
    ]
  )
  
  #v(0.4cm)
  
  #block(
    width: 28%,
    stroke: 2pt + theme-color,
    radius: 10pt,
    clip: true,
    image("/screenshots/placeholder.jpg", width: 100%)
  )
  
  #v(0.35cm)
  #text(11pt, fill: text-color)[Lieu du stage : *Paperless, Tétouan (Maroc)*]
  
  #v(0.35cm)
  
  #rect(
    width: 100%,
    stroke: (left: 4pt + theme-color),
    fill: bg-light,
    inset: 11pt,
    radius: (right: 6pt)
  )[
    #grid(
      columns: (1.1fr, 0.9fr),
      gutter: 10pt,
      align(left)[
        #text(10pt, weight: "bold", fill: theme-color)[Réalisé par :]\
        #v(2pt)
        #text(11pt, weight: "bold")[Oussama El Khamlichi]\
        #v(8pt)
        #text(10pt, weight: "bold", fill: theme-color)[Filière :]\
        #v(2pt)
        #text(10pt)[Développement Digital\ (Option Web Full Stack)]
      ],
      align(left)[
        #text(10pt, weight: "bold", fill: theme-color)[Encadré par :]\
        #v(2pt)
        #text(11pt, weight: "bold")[Mr. Saad TEYAR]\
        #text(9pt, fill: luma(100))[Directeur & Tuteur (Paperless)]\
        #v(8pt)
        #text(10pt, weight: "bold", fill: theme-color)[Encadrant Académique :]\
        #v(2pt)
        #text(11pt, weight: "bold")[Mr. Oussama Rahmouni]\
        #text(9pt, fill: luma(100))[Formateur ISMO]
      ]
    )
  ]
]

#pagebreak()

// --- PAGE 2: SOMMAIRE ---
#v(0.5cm)
#align(center)[
  #text(11pt, weight: "bold", fill: subtitle-color)[ANNÉE ACADÉMIQUE : 2025-2026]\
  #v(0.15cm)
  #line(length: 25%, stroke: 1.5pt + border-color)
]
#v(0.8cm)

// Show rule for a modern table of contents (sommaire)
#show outline.entry: it => {
  let title-text = it.element.body
  let page-num = it.element.location().page()
  if it.level == 1 {
    v(0.35cm)
    strong(text(fill: theme-color, size: 11pt)[#title-text])
    h(1fr)
    strong(text(fill: theme-color, size: 11pt)[#page-num])
  } else if it.level == 2 {
    v(0.15cm)
    h(1.2em)
    text(fill: text-color, size: 9.5pt)[#title-text]
    h(0.5em)
    box(width: 1fr, baseline: 30%, repeat(text(fill: border-color, size: 8pt)[. #h(0.15cm)]))
    h(0.5em)
    text(fill: text-color, size: 9.5pt)[#page-num]
  }
}

#outline(title: [Sommaire de l'Ouvrage], indent: 1.5em, depth: 2)

#pagebreak()

// --- PAGE 3: DÉDICACES ---
#v(3cm)
#align(center)[
  #text(20pt, weight: "bold", fill: theme-color)[Dédicaces]
]
#v(2cm)

#align(center)[
  #text(11pt, style: "italic")[
    Je dédie ce travail de fin d'études... \
    \
    À mes très chers parents, \
    Pour leur affection incomparable, leur soutien quotidien \
    et leurs précieux sacrifices. \
    \
    À mon tuteur en entreprise et directeur, Mr. *Saad TEYAR*, \
    Pour son encadrement constructif, sa disponibilité \
    et pour m'avoir donné l'opportunité de développer ce projet. \
    \
    À mon encadrant académique, Mr. *Oussama Rahmouni*, \
    Pour ses remarques précieuses et sa bienveillance pédagogique. \
    \
    À l'ensemble de mes formateurs de la filière DEVOWFS \
    du l'Institut Spécialisé des Métiers de l'Offshoring (ISMO) de Tétouan. \
    \
    À tous mes amis et collègues de promotion.
  ]
]

#pagebreak()

// --- PAGE 4: REMERCIEMENTS ---
#v(2cm)
#align(center)[
  #text(20pt, weight: "bold", fill: theme-color)[Remerciements]
]
#v(1.5cm)
#text(11pt)[
  Au terme de ce projet de fin d'études, je tiens à remercier chaleureusement toutes les personnes qui ont contribué au bon déroulement de ce stage et à la rédaction de ce rapport.

  J'adresse ma gratitude à Mr. *Saad TEYAR*, directeur de l'entreprise *Paperless*, pour son accueil et pour m'avoir accompagné tout au long de ma présence en entreprise. Son expertise métier a été essentielle pour identifier les axes d'amélioration opérationnelle de l'établissement.

  Je tiens à exprimer ma profonde reconnaissance à mon enseignant encadrant, Mr. *Oussama Rahmouni*, pour le suivi régulier et structuré qu'il a assuré durant la phase académique, m'aidant ainsi à modéliser et à architecturer proprement l'application.

  Enfin, je remercie l'ensemble des enseignants du *ISMO Tétouan* pour la qualité de l'apprentissage dispensé durant ce cursus Full Stack.
]
#v(2cm)
#align(right)[
  #text(11pt, weight: "bold")[Oussama El Khamlichi]
]

#pagebreak()

// --- PAGE 5: RÉSUMÉS ---
#v(1.5cm)
#align(center)[
  #text(20pt, weight: "bold", fill: theme-color)[Résumé]
]
#v(0.8cm)
#text(11pt)[
  Ce rapport présente la conception et le développement de la plateforme *Resto Tétouan*, une application intégrée de Point de Vente (POS) et de suivi de cuisine (KDS) pour terminaux web et mobiles. La solution vise à simplifier la prise de commandes en salle et à sécuriser la comptabilité comptable.
  L'architecture repose sur un serveur d'API REST développé en *Node.js* et *Express*, sécurisé par *JWT* et relié à une base de données MySQL. L'interface se compose d'une console web *React* pour la caisse et d'une application mobile *React Native (Expo)* pour les serveurs et la cuisine.
]

#v(1.5cm)
#align(center)[
  #text(20pt, weight: "bold", fill: theme-color)[Abstract]
]
#v(0.8cm)
#text(11pt)[
  This report details the implementation of *Resto Tétouan*, a unified Point of Sale (POS) and Kitchen Display System (KDS) application. The project digitalizes order taking and secures cashier financial sessions.
  The decoupled architecture uses a *Node.js/Express* REST API, secured via *JWT* tokens and persisted in a MySQL database. The client interfaces consist of a *React* web app for cashiers and administrators, and a *React Native (Expo)* mobile app for servers and kitchen displays.
]

#pagebreak()

// --- PAGE 6: INTRODUCTION GENERALE ---
#v(1.5cm)
#align(center)[
  #text(20pt, weight: "bold", fill: theme-color)[Introduction Générale]
]
#v(1.5cm)
#text(11pt)[
  La transition digitale est devenue un pilier fondamental de la compétitivité et de la qualité de service dans le secteur de la restauration. La fluidité dans la transmission des commandes et la fiabilité des flux comptables d'encaissement sont indispensables. La gestion sur papier présente de nombreuses limites (erreurs de saisie, pertes de bons, manque d'historique analytique).

  C'est dans cette optique de modernisation logicielle que s'inscrit ce projet de fin d'études, mené lors d'un stage de fin d'études d'un mois au sein de l'entreprise *Paperless*. Ce travail consiste à concevoir et développer une application Point de Vente (POS) et KDS connectée, reliant la salle, la cuisine et la caisse.

  Le présent rapport décrit la conception et la réalisation de cette solution, depuis les spécifications des besoins jusqu'aux phases de test et de validation de l'application logicielle.
]

#pagebreak()

= 1. Présentation du Projet Resto Tétouan POS

== 1.1 Contexte Général
Le projet de fin d'études a été réalisé au sein de l'entreprise *Paperless* à Tétouan, pour le compte du restaurant client *Resto Tétouan*. Cet établissement de restauration propose des spécialités locales et de la restauration rapide (grillades, sandwichs, tagines) et emploie 15 salariés répartis sur les postes de service, de cuisine et de caisse.

La transition digitale touche désormais directement les commerces locaux au Maroc, encouragée par les réseaux locaux Wi-Fi et l'usage des smartphones. Resto Tétouan a souhaité remplacer ses anciens carnets de bons papier auto-copiants pour supprimer les déplacements répétés des serveurs et réduire les erreurs de lecture en cuisine.

#v(0.5cm)
#table(
  columns: (150pt, 1fr),
  [*Fiche descriptive*], [*Détail de l'organisme*],
  [Raison sociale], [Resto Tétouan S.A.R.L],
  [Secteur d'activité], [Restauration commerciale],
  [Ville / Adresse], [Tétouan, Maroc],
  [Taille de l'entreprise], [15 collaborateurs sur site]
)


== 1.2 Objectifs du Projet
Le projet Resto Tétouan POS répond à plusieurs objectifs stratégiques et techniques. Sur le plan fonctionnel, l'application vise à offrir une expérience utilisateur fluide et intuitive pour l'ensemble des acteurs de l'établissement. Sur le plan technique, elle pose les fondations d'une architecture extensible, sécurisée et maintenable à long terme en local.

Les objectifs principaux se regroupent selon les axes suivants :
- *Accessibilité* : Permettre aux serveurs d'accéder au catalogue de vente et de passer des commandes directement depuis leur smartphone, sans contrainte matérielle complexe.
- *Performance locale (LAN)* : Assurer un fonctionnement ininterrompu même en cas de coupure de la connexion Internet externe, grâce à un hébergement sur le réseau local Wi-Fi.
- *Ordonnancement temps réel* : Remplacer les tickets papier en cuisine par un KDS tactile ordonné chronologiquement avec alertes visuelles.
- *Sécurisation de la caisse* : Mettre en œuvre des sessions de caisse obligatoires avec déclaration du fonds physique et déduplication des requêtes d'encaissement (idempotence).

#v(0.5cm)
#alertbox("Indicateurs visés par le projet", [
  - Réduction du temps de transmission des commandes : ~4 minutes.
  - Taux d'erreur de préparation ciblé : < 0.5%.
  - Taux de perte d'historique de chiffre d'affaires : 0%.
])


== 1.3 Périmètre Technique — Partie Backend & Caisse
Dans le cadre de ce stage, Oussama El Khamlichi a pris en charge la modélisation et le développement complet du système de persistance et du panneau de contrôle web d'encaissement.

#v(0.5cm)
#table(
  columns: (130pt, 180pt, 1fr),
  [*Module*], [*Description synthétique*], [*Importance pour le projet*],
  [Back-end API REST], [Création du serveur Express, modèles Sequelize et base MySQL.], [Cœur logique central et persistance des données métier.],
  [Authentification & Rôles], [Middleware de décodage JWT et gestion des routes par rôles.], [Condition d'accès sécurisé aux différentes fonctionnalités.],
  [Console Web Caisse], [Prise en charge des paiements (espèces, carte) et du split de note.], [Sécurisation financière et comptable en fin de shift.]
)


== 1.4 Périmètre Technique — Partie Mobile & KDS
En plus du backend et de la console d'encaissement, Oussama El Khamlichi a conçu et réalisé l'ensemble des interfaces tactiles interactives pour les serveurs et l'équipe de cuisine.

#v(0.5cm)
#table(
  columns: (130pt, 180pt, 1fr),
  [*Module*], [*Description synthétique*], [*Importance pour le projet*],
  [POS Mobile (Salle)], [Prise de commande tactile et gestion du plan de table.], [Interface de travail directe des serveurs en salle.],
  [KDS Cuisine], [File d'attente dynamique et notifications sur écran tactile.], [Remplacement complet des bons papier en cuisine.],
  [Impression Thermique], [Pont TCP Node.js transmettant des instructions binaires ESC/POS.], [Automatisant physiquement l'édition des reçus clients.]
)


== 1.5 Acteurs du Projet et Encadrement
Le projet a été développé en totale autonomie par Oussama El Khamlichi, sous la double supervision et validation du tuteur en entreprise et de l'encadrant académique :
- *Oussama El Khamlichi (Développeur Full Stack)* : Responsable unique de la conception de la base de données, du développement de l'API REST, des interfaces React et React Native, et de l'intégration du système.
- *Mr. Saad TEYAR (Directeur & Tuteur Entreprise - Paperless)* : Chargé de valider les besoins métier, de définir les flux d'encaissement et de tester la robustesse du système en situation réelle.
- *Mr. Oussama Rahmouni (Encadrant Académique - ISMO)* : Validation des choix d'architecture (UML, base de données relationnelle) et suivi méthodologique de la rédaction.

#v(0.5cm)
#alertbox("Synthèse du Chapitre 1", [
  Ce chapitre a défini le contexte, les objectifs, les périmètres techniques de la solution et le rôle des acteurs du projet. Le chapitre suivant présente l'architecture technique.
])

#pagebreak()

= 2. Architecture Technique du Système

== 2.1 Vue d'Ensemble
L'architecture logicielle de Resto Tétouan repose sur un modèle découplé client-serveur local. Ce choix permet de centraliser la logique métier et les données sur un serveur physique unique au sein du restaurant, tout en fournissant des interfaces adaptées et réactives pour chaque profil d'utilisateur.

#v(0.5cm)
#align(center)[
  #rect(width: 90%, stroke: 1pt + theme-color, fill: theme-color.lighten(98%), radius: 6pt, inset: 15pt)[
    #text(12pt, weight: "bold", fill: theme-color)[Schéma d'Architecture Général — Resto Tétouan POS]
    #v(0.5cm)
    #grid(
      columns: (1fr, auto, 1fr),
      align(center + horizon)[
        #text(10pt, weight: "bold")[Clients Réseau (WiFi)] \
        - App Mobile Serveur (Expo) \
        - Tablette Cuisine KDS \
        - Console Caissier React
      ],
      [ $arrow.r.l$ \ HTTP / TCP ],
      align(center + horizon)[
        #text(10pt, weight: "bold")[Serveur Local (Express)] \
        - Routeur API Express.js \
        - Base de données MySQL 8.0 \
        - Pont Impression ESC/POS
      ]
    )
  ]
]


== 2.2 Conception Multi-Client & Réseau Local (LAN Setup)
Pour pallier les coupures Internet intermittentes fréquentes à Tétouan, l'application est déployée sur le réseau Wi-Fi LAN local de l'établissement :
- *Le Serveur Local* : Un ordinateur sur site exécute la base de données MySQL 8.0 et le serveur d'API REST Express.js. Il possède une adresse IP locale fixe (ex : `192.168.1.50`).
- *Les Clients Réseau* : Les smartphones des serveurs (React Native/Expo), la tablette de cuisine (KDS) et le PC de caisse (React/Vite) se connectent au même sous-réseau Wi-Fi local et dirigent leurs requêtes vers l'IP fixe du serveur.
- *Avantages du réseau LAN* :
  - *Résilience* : Fonctionnement indépendant de tout fournisseur d'accès à Internet externe.
  - *Sécurité* : Les données financières et opérationnelles ne quittent jamais le réseau physique du restaurant.
  - *Performances* : Latence réseau réduite (< 10ms), garantissant une réactivité maximale des interfaces tactiles.


== 2.3 Stack Technologique & Benchmarking
Le choix de la pile technique JavaScript unifiée (React, React Native, Node.js) a été comparé aux solutions existantes du marché :

#v(0.5cm)
#table(
  columns: (110pt, 120pt, 120pt, 1fr),
  [*Technologie*], [*Rôle*], [*Alternative écartée*], [*Justification*],
  [Node.js / Express], [API REST & Pont TCP], [PHP / Laravel], [Léger, exécution asynchrone rapide, gestion directe des sockets TCP.],
  [React / Vite.js], [Console Web Caissier], [Angular / SSR], [Build ultra-rapide (Vite), Context API natif léger, courbe d'apprentissage réduite.],
  [React Native / Expo], [Application mobile], [Kotlin / Swift natif], [Base de code unique pour Android et iOS, intégration rapide des APIs Expo.],
  [MySQL 8.0], [Base de données], [MongoDB / PostgreSQL], [Support complet des transactions ACID et verrous d'exclusion concurrentiels (InnoDB).]
)

#pagebreak()

= 3. Analyse des Besoins

== 3.1 Cahier des Charges

=== 3.1.1 Exigences Fonctionnelles — Module Liaison LAN & Configuration
- *Configuration IP Locale* : Saisie et mémorisation manuelle de l'adresse IP locale du serveur d'API dans l'interface.
- *Sauvegarde locale* : Stockage des paramètres de liaison persistants sur le terminal mobile.

=== 3.1.2 Exigences Fonctionnelles — Module Authentification & Rôles
- *Connexion Sécurisée* : Authentification par token JWT crypté.
- *Redirection selon Rôle* : Redirection automatique vers l'écran approprié (Plan de table, Cuisine KDS, Session de caisse).


=== 3.1.5 Exigences Fonctionnelles — Module Catalogue & Menus (Plats)
- *Affichage Structuré* : Organisation des articles par catégories de produits (Entrées, Plats, Desserts, Boissons).
- *Gestion de Rupture (Code 86)* : Possibilité pour la cuisine de marquer temporairement un produit comme indisponible, grisant l'option instantanément en salle.

=== 3.1.6 Exigences Fonctionnelles — Module Commande Tactile & KDS
- *Plan de table interactif* : Visualisation en temps réel de l'état des tables (Libre, Occupée, En attente addition).
- *File d'attente KDS* : Affichage ordonné des tickets de préparation avec compte à rebours de retard.

=== 3.1.7 Exigences Fonctionnelles — Module Caisse & Impression
- *Règlement de factures* : Encaissement global ou fractionné (split) par convive ou par article.
- *Impression direct réseau* : Impression physique automatique des additions sur le port 9100.

=== 3.1.8 Exigences Non-Fonctionnelles
- *Sécurité* : Cryptage des mots de passe avec bcrypt, JWT expirable.
- *Performance* : Temps de latence des requêtes locales < 500ms.


== 3.2 Backlog Produit — User Stories
Le backlog produit organise le développement du système Resto Tétouan sous forme d'User Stories :

#v(0.5cm)
#table(
  columns: (60pt, 80pt, 180pt, 1fr),
  [*ID*], [*Rôle*], [*En tant que...*], [*Je veux... Afin de...*],
  [US-01], [Serveur], [Serveur en salle], [Sélectionner une table libre pour y ouvrir une nouvelle commande.],
  [US-02], [Serveur], [Serveur en salle], [Ajouter des plats avec suppléments et transmettre en cuisine en un clic.],
  [US-03], [Cuisinier], [Cuisinier], [Visualiser la file d'attente des commandes et marquer un plat comme prêt.],
  [US-04], [Caissier], [Caissier], [Ouvrir ma session financière en déclarant mon fonds de caisse initial.],
  [US-05], [Caissier], [Caissier], [Afficher la note d'une table et encaisser (split ou total) avec impression.],
  [US-06], [Gérant], [Gérant de l'établissement], [Consulter les statistiques financières de ventes en temps réel.]
)


== 3.3 Diagrammes de Séquence & Modélisation UML

=== 3.3.1 Séquence : Liaison LAN / Liaison de l'IP locale
Détaille l'intégration réseau lors de la configuration manuelle et de la persistance de l'IP du serveur dans l'application mobile.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 0.5pt + rgb("#cbd5e1"), fill: rgb("#f8fafc"), radius: 6pt, inset: 12pt)[
    ```
    Serveur (Mobile)          Settings View            Local Storage
           │                        │                        │
           │─── Saisir IP ─────────►│                        │
           │                        │─── Enregistrer ────────►│
           │                        │                        │─── Sauvegarder ───►
           │◄── IP configurée ──────│                        │
    ```
  ]
]

=== 3.3.2 Séquence : Authentification JWT
Décrit la cinématique de validation de jeton JWT pour authentifier chaque requête API.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 0.5pt + rgb("#cbd5e1"), fill: rgb("#f8fafc"), radius: 6pt, inset: 12pt)[
    ```
    Client (Web/Mobile)       Node API (JWT Middleware)     Database
            │                             │                     │
            │────── login request ───────►│                     │
            │                             │─── Valider bcrypt ─►│
            │◄───── Retourner JWT ────────│                     │
    ```
  ]
]


=== 3.3.3 Séquence : Prise de Commande par le Serveur
Détaille les échanges lors de la saisie et de la validation d'une nouvelle commande en salle par le serveur.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 0.5pt + rgb("#cbd5e1"), fill: rgb("#f8fafc"), radius: 6pt, inset: 12pt)[
    ```
    Serveur (Mobile)        React Frontend (Client)      Node Backend (API)       Base de Données
           │                           │                         │                       │
           │─── Sélectionner table ───►│                         │                       │
           │─── Envoyer commande ─────►│                         │                       │
           │                           │───── POST /orders ─────►│                       │
           │                           │                         │─── SELECT lock table ─►│
           │                           │                         │◄── Table libre ────────│
           │                           │                         │─── INSERT order ──────►│
           │                           │                         │◄── Confirm order ──────│
           │                           │◄──── JSON Response ─────│                       │
           │◄── Commande validée ──────│                         │                       │
    ```
  ]
]

=== 3.3.4 Séquence : Affichage et Transition KDS Cuisine
Montre le cycle de mise à jour en temps réel des états de préparation cuisine.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 0.5pt + rgb("#cbd5e1"), fill: rgb("#f8fafc"), radius: 6pt, inset: 12pt)[
    ```
    Cuisine (KDS)               Node Express API            Base de Données
          │                             │                          │
          │─── Marquer Préparation ────►│                          │
          │                             │─── UPDATE status PREP ──►│
          │◄── Commande mise à jour ────│                          │
    ```
  ]
]


=== 3.3.5 Séquence : Encaissement et Impression (Caisse)
Décrit la validation de paiement, l'invalidation de la commande active et l'envoi de la socket d'impression TCP.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 0.5pt + rgb("#cbd5e1"), fill: rgb("#f8fafc"), radius: 6pt, inset: 12pt)[
    ```
    Caissier (Web)             Express API             Database             Imprimante TCP
          │                         │                      │                      │
          │─── Valider paiement ───►│                      │                      │
          │                         │─── Enregistrer DB ──►│                      │
          │                         │─── Socket ESC/POS ─────────────────────────►│
          │◄── Paiement validé ─────│                      │                      │
    ```
  ]
]

=== 3.3.6 Modélisation de la Base de Données (MCD & MLD)
Le schéma relationnel MCD décrit les entités (Users, Categories, Products, Orders, OrderItems, Payments, CashierSessions) et leurs relations. Le MLD traduit ces entités en tables relationnelles physiques avec contraintes d'intégrité référentielle, indexations de clés primaires (PK) et de clés étrangères (FK) reliant les commandes à leurs lignes et aux sessions de caisse.

=== 3.3.7 Conception Orientée Objet (Cas d'Utilisation & Diagramme de Classes)
Le diagramme de cas d'utilisation définit les frontières d'actions du serveur, du cuisinier, du caissier et du gérant. Le diagramme de classes structure la logique objet sous-jacente en définissant la composition forte entre la commande et ses lignes de vente, ainsi que l'agrégation des produits.

#pagebreak()

= 4. Réalisation — Développement des Modules

== 4.1 Module Configuration LAN — Liaison du Client

=== 4.1.1 Problématique et Solution
Le client mobile (serveurs et cuisine) doit pouvoir cibler dynamiquement l'adresse IP locale du serveur Express au sein du réseau local LAN de l'établissement sans nécessiter de recompilation.
La solution implémentée s'appuie sur un volet de configuration réseau intégré dans l'écran de connexion mobile, permettant de saisir manuellement l'adresse IP locale du serveur Express.

=== 4.1.2 Mécanisme de Persistance Locale
Une fois saisie par l'utilisateur, l'adresse IP du serveur local est sauvegardée localement dans le stockage persistant de l'appareil (via React Native Async Storage ou le Context Context d'authentification). Cela évite de ressaisir l'adresse IP à chaque lancement de l'application.

=== 4.1.3 Validation de Format et Fallback
Le module intègre des contrôles de validation de format regex pour s'assurer que la chaîne saisie correspond à une adresse IPv4 locale valide (ex: 192.168.1.15) ou un nom d'hôte valide. Si aucun serveur personnalisé n'est configuré, l'application se rabat par défaut sur l'API de production configurée.

=== 4.1.4 Flux Technique de Liaison Réseau
Lors de la validation de la configuration, l'application mobile réinitialise dynamiquement l'adresse de base du client HTTP (Axios) utilisée pour toutes les requêtes ultérieures. Ainsi, toutes les requêtes de connexion et d'envoi de commandes sont immédiatement redirigées vers le serveur LAN local.


== 4.2 Module Authentification & Rôles — Sessions de Caisse

=== 4.2.1 Choix de l'Authentification JWT
Le protocole JWT (JSON Web Tokens) a été retenu pour sa flexibilité sans état (stateless) garantissant l'extensibilité et d'excellentes performances d'accès réseau.

=== 4.2.2 Mécanisme de Session Financière Découpé
Le backend vérifie de manière systématique l'état ouvert de la session du tiroir-caisse pour l'utilisateur connecté avant d'autoriser toute transaction ou écriture comptable.

=== 4.2.3 Gestion de l'Exclusion et Changement d'Utilisateur
En cas de déconnexion, les informations stockées localement sont invalidées, réinitialisant l'état global et redirigeant l'utilisateur vers la page de login sécurisée.


== 4.3 Module Tableau de Bord (Accueil) <sec-43>

=== Description fonctionnelle
Le Tableau de Bord Web d'Administration constitue l'écran principal d'accueil du gérant après authentification. Il présente une série d'indicateurs clés de performance (KPIs) mis à jour en temps réel :
- *Chiffre d'Affaires du jour* : calculé sur la somme des règlements de la session en cours.
- *Panier Moyen* : CA divisé par le nombre de commandes réglées.
- *Taux d'annulation* : commandes annulées par rapport au volume total créé.
- *Graphique hebdomadaire* : courbe d'activité financière des 7 derniers jours.

=== Architecture et flux technique
Dès l'affichage du tableau de bord, des appels parallèles asynchrones sont émis vers l'API d'administration afin de consolider et retourner l'agrégation des ventes.

=== Points forts du code
Pour restituer graphiquement l'évolution financière, nous intégrons la bibliothèque de graphiques vectoriels React. Les requêtes de regroupement SQL optimisent la base de données en agrégeant efficacement les transactions par plages de dates.


== 4.4 Module Espace Catalogue (Menus & Articles) <sec-44>

=== Description fonctionnelle
Le catalogue des articles permet de présenter le menu du restaurant de manière tactile et rapide. Les articles y sont segmentés par catégories, et chaque plat peut être accompagné de notes de cuisine spécifiques.

=== Architecture et flux technique
Afin d'optimiser l'affichage et de limiter les requêtes répétées sur le serveur local, le catalogue de produits est stocké localement sur le terminal mobile. Un mécanisme de vérification de version d'articles permet de ne télécharger le catalogue à nouveau que si des changements de prix ou d'articles ont été validés côté administration.

=== Points forts du code
L'affichage exploite des listes optimisées pour mobiles avec persistance des coordonnées de défilement pour offrir une navigation réactive et fluide sans scintillement visuel.


== 4.5 Module Espace Prise de Commande & Préparation Cuisine (KDS) <sec-45>

=== Description fonctionnelle
Ce module assure la liaison opérationnelle entre la salle et la cuisine. Le serveur saisit la commande sur le plan de table mobile, tandis que le cuisinier gère les tickets de préparation sur la console KDS murale.

=== Architecture et flux technique
La création d'une commande s'effectue via une transaction sécurisée par un verrou de ligne en base de données afin d'éviter qu'une même table ne soit ouverte simultanément par deux serveurs différents en salle. Une fois validé, le ticket est poussé en cuisine.

=== Points forts du code
L'idempotence des requêtes réseau est assurée par une clé unique générée par le terminal avant l'envoi de la commande. De plus, la console KDS empêche la mise en veille automatique de l'appareil pour assurer la visibilité constante.


== 4.6 Module Communication Salle-Cuisine & Impression ESC/POS <sec-46>

=== 4.6.1 Contexte et Objectifs
L'édition physique des additions et des tickets de préparation cuisine est cruciale pour le bon fonctionnement d'un restaurant. En effet, elle matérialise la commande et sert de document de référence pour les serveurs, les cuisiniers et les caissiers. L'application intègre un module d'impression binaire ESC/POS directement implémenté en backend (Node.js/Express) pour envoyer les ordres d'impression à travers le réseau local de l'établissement sans dépendre de pilotes d'impression tiers.

=== 4.6.2 Architecture du Module d'Impression réseau TCP (port 9100)
Le serveur d'API local communique directement avec l'imprimante thermique de tickets via une connexion socket TCP brute sur le port RAW standard `9100`. Le processus suit les étapes techniques suivantes :
1. *Résolution d'adresse IP* : L'imprimante possède une adresse IP locale statique configurable en base de données (ex: `192.168.1.100`).
2. *Ouverture de socket* : Le backend ouvre une connexion TCP brute vers `192.168.1.100:9100` via la classe native `net.Socket` de Node.js.
3. *Génération du Buffer binaire* : Les commandes standard ESC/POS (Epson Standard Codification for Point of Sale) sont construites sous forme de tampons binaires (`Buffer`).
4. *Transmission et fermeture* : Le buffer de données brutes est transmis par la socket, suivi de la commande de découpe physique du papier, puis la socket est proprement fermée pour libérer le canal pour d'autres impressions concurrentes.

=== 4.6.3 Formatage et Commandes Low-Level ESC/POS
Pour structurer et styliser les reçus thermiques, le module génère une séquence d'octets binaires respectant le protocole ESC/POS :
- *Initialisation* : `[0x1B, 0x40]` (ESC @) réinitialise l'état de l'imprimante.
- *Alignement* : `[0x1B, 0x61, 0x01]` aligne le texte au centre pour l'en-tête, tandis que `[0x1B, 0x61, 0x00]` l'aligne à gauche pour le corps du ticket.
- *Taille des caractères* : `[0x1D, 0x21, 0x11]` double la largeur et la hauteur des caractères pour faire ressortir le numéro de table ou les remarques importantes de cuisine.
- *Découpe du papier* : `[0x1D, 0x56, 0x41, 0x00]` (GS V) effectue une découpe complète du papier thermique.

=== 4.6.4 Structure type d'un reçu d'encaissement
Chaque ticket de caisse généré suit un patron d'affichage rigoureux :
- *En-tête (Header)* : Nom de l'établissement (Resto Tétouan), adresse locale, date, heure et numéro de transaction.
- *Corps de la facture* : Un tableau aligné listant chaque produit, la quantité vendue, le prix unitaire et le prix total calculé.
- *Totaux (Footer)* : Le montant total à régler en dirhams (DH) ainsi que la répartition du mode de règlement (Espèces, Carte) et une formule de remerciement pour le client.

#pagebreak()

= 5. Tests et Validation

== 5.1 Stratégie de Tests
La fiabilité du système en conditions réelles d'affluence commerciale repose sur trois niveaux de validation logicielle :
1. *Tests Unitaires* : Validation isolée des calculs de facturation et de la transaction d'écriture.
2. *Tests d'Intégration* : Validation des endpoints REST d'API sous JWT à l'aide de simulations de requêtes.
3. *Tests de Fumée* : Simulation réelle en restaurant sur smartphones physiques et imprimantes connectées au routeur Wi-Fi local.


== 5.2 Environnement de Test
Les tests ont été réalisés dans un environnement reproduisant fidèlement les conditions réelles d'exploitation du restaurant « Resto Tétouan » :
- *Serveur d'API & Base de Données* : Un ordinateur portable exécutant Windows 11, équipé de Node.js v20.10 et MySQL 8.0, servant d'hôte local avec une adresse IP statique dédiée (`192.168.1.50`).
- *Réseau local (Wi-Fi LAN)* : Un routeur Wi-Fi TP-Link Archer configuré sans connexion Internet externe active, pour valider l'autonomie et l'étanchéité du réseau local LAN de l'application.
- *Terminaux clients* :
  - *Console Web (Caisse / Admin)* : Navigateur Google Chrome exécuté sur le même PC serveur local (liaison localhost).
  - *Terminaux mobiles (Serveurs / Cuisine)* : Un smartphone Android (Samsung Galaxy A53) et un iPhone 13 exécutant le client Expo Go connecté au Wi-Fi local de l'établissement.
  - *Matériel d'impression* : Une imprimante thermique réseau compatible ESC/POS (modèle EPSON TM-T20III) connectée au routeur via un câble Ethernet RJ45.


== 5.3 Tests de Fumée sur Appareil Réel
Voici la grille des scénarios fonctionnels critiques validés sur site :

#v(0.5cm)
#table(
  columns: (50pt, 90pt, 130pt, 120pt, 1fr),
  [*ID*], [*Module*], [*Scénario de test*], [*Résultat attendu*], [*Statut*],
  [TF-01], [Liaison LAN], [Configuration IP manuelle], [IP paramétrée et vérifiée], [✔ Passé],
  [TF-02], [Connexion], [Jeton JWT valide], [Authentification OK], [✔ Passé],
  [TF-03], [Plan Salle], [Verrouillage table], [Empêche double commande], [✔ Passé],
  [TF-04], [Commande], [Envoi cuisine], [Affiché sur KDS < 1s], [✔ Passé],
  [TF-05], [Cuisine], [Marquer plat prêt], [Notifie le serveur mobile], [✔ Passé],
  [TF-06], [Caisse], [Ouverture session], [Vérifie déclaration fonds], [✔ Passé],
  [TF-07], [Caisse], [Encaissement split], [Gère paiement partiel], [✔ Passé],
  [TF-08], [Impression], [Reçu ESC/POS], [Impression binaire physique], [✔ Passé]
)

#pagebreak()

= 6. Manuel d'Utilisateur

== 6.1 Prérequis
Pour exploiter l'application, l'établissement doit disposer :
- D'un routeur Wi-Fi local configuré (sans connexion Internet obligatoire).
- D'un ordinateur central dédié au serveur local.
- De terminaux Android/iOS pour les serveurs et d'une tablette tactile pour la cuisine.
- D'une imprimante ticket réseau ESC/POS compatible TCP/IP.

== 6.2 Diagramme de Navigation
Le parcours d'utilisation suit la logique opérationnelle standard :
1. *Configuration initiale* : Configuration de l'adresse IP du serveur local dans les paramètres au premier lancement.
2. *Authentification* : Login avec identifiants pour définir le rôle actif.
3. *Processus Service* : Plan de table -> Prise de commande -> KDS cuisine -> Encaissement caisse -> Impression du reçu ticket.


== 6.3 Guide d'Utilisation Pas à Pas

=== 6.3.1 Configuration & Authentification
1. Ouvrez l'application mobile, ouvrez le panneau de configuration en bas de l'écran, et saisissez l'adresse IP locale du serveur de l'établissement.
2. Saisissez votre identifiant et mot de passe pour charger votre profil d'utilisateur.

=== 6.3.2 Navigation & Tableau de Bord (Accueil)
1. Le gérant consulte les ventes de la journée sur son panneau d'administration.
2. Le caissier saisit obligatoirement le montant du fonds de caisse physique avant de déverrouiller la caisse.

=== 6.3.3 Espace d'Apprentissage (Menus, Plan de table & Commande)
1. Les serveurs cliquent sur une table verte (Libre) pour y associer un panier.
2. Sélectionnez les plats désirés, configurez les options (cuisson, suppléments) et cliquez sur "Transmettre".

=== 6.3.4 Utilisation du KDS & Caisse
1. Les cuisiniers consultent l'ordre chronologique des commandes et passent les plats à l'état "Prêt" par simple appui tactile.
2. Le caissier sélectionne la table occupée (bleue), choisit le mode de paiement et valide pour imprimer le ticket.

#pagebreak()

== 6.4 Écrans Finaux

Dans cette section, nous présentons les captures d'écran réelles de l'application Resto Tétouan POS. Pour chaque grand module fonctionnel du système, nous détaillons son fonctionnement opérationnel accompagné des captures d'écran correspondantes.

=== 6.4.1 Connexion LAN & Plan des Tables (Mobile)
L'application mobile se connecte au serveur d'API local via le réseau LAN en saisissant l'adresse IP de l'ordinateur central dans le panneau de configuration réseau (liaison Wi-Fi locale). Une fois authentifié, le serveur accède au plan de table dynamique de la salle (Salle principale, Terrasse, Mezzanine) lui indiquant en temps réel la disponibilité des tables (vert pour libre, rouge pour occupé).

#grid(
  columns: (1fr, 1fr),
  gutter: 10pt,
  displayscreen("Écran de connexion & paramétrage IP", "/screenshots/partie_mobile/page_connexion.jpeg", width: 78%),
  displayscreen("Plan de table interactif (Service)", "/screenshots/partie_mobile/plan_tables_serveur.jpeg", width: 78%)
)


=== 6.4.2 Prise de Commande, Options & Panier (Mobile)
Pour saisir une commande, le serveur sélectionne une table libre et accède au catalogue des articles organisé par catégories. La modale de personnalisation permet de configurer les suppléments d'un plat (sauces, extras, type de viande) et de saisir des consignes de cuisson pour la cuisine. Le panier récapitule les articles avant l'envoi en cuisine.

#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 8pt,
  displayscreen("Catalogue du menu", "/screenshots/partie_mobile/menu.jpeg", width: 92%),
  displayscreen("Personnalisation d'un plat", "/screenshots/partie_mobile/personalisation_commande.jpeg", width: 92%),
  displayscreen("Récapitulatif du panier de table", "/screenshots/partie_mobile/panier.jpeg", width: 92%)
)

#pagebreak()

=== 6.4.3 Système d'Affichage Cuisine (KDS)
La console KDS tactile remplace les traditionnels bons de commande papier en cuisine. Les tickets s'affichent par ordre chronologique d'arrivée avec le détail des suppléments et remarques. Les cuisiniers peuvent filtrer l'affichage selon leur poste (Cuisine générale ou Grillades) et mettent à jour le statut en un clic ("Démarrer" puis "Prêt").

#displayscreen("Console KDS (Station Cuisine)", "/screenshots/partie_web/kitchen.png", width: 82%)
#displayscreen("Console KDS (Station Grillades)", "/screenshots/partie_web/kitche_grill.png", width: 82%)

#pagebreak()

=== 6.4.4 Terminal de Caisse & Sessions Financières (Web)
Le module de caisse sécurise la comptabilité grâce à des sessions financières individuelles. Le caissier doit déclarer son fonds de caisse initial pour déverrouiller le terminal. Durant le shift, il accède à la file des tables occupées en attente de paiement, encaisse la facture (espèces, carte, ou split par convive) et imprime le ticket via une socket ESC/POS.

#displayscreen("Console de caisse (Session ouverte)", "/screenshots/partie_web/caisse_dashboard.png", width: 82%)
#displayscreen("Ouverture de caisse (Session fermée)", "/screenshots/partie_web/caisse_offline.png", width: 82%)

#pagebreak()

=== 6.4.5 Tableau de Bord & Gestion (Web)
Le gérant de l'établissement dispose d'une interface web d'administration pour suivre l'activité du restaurant. Il peut y visualiser les statistiques financières (revenus, panier moyen, ventes hebdomadaires) via des graphiques et administrer les bases de données du menu, des utilisateurs ainsi que la disponibilité en stock des ingrédients comme les sauces.

#displayscreen("Tableau de bord d'administration React", "/screenshots/partie_web/dashboard_admin.png", width: 82%)
#displayscreen("Gestion du stock des sauces", "/screenshots/partie_web/gestion_sauces.png", width: 82%)

#pagebreak()
= 7. Fiche Technique — Environnement & Déploiement

== 7.1 Environnement d'Exécution
L'application POS Resto Tétouan nécessite l'environnement logiciel suivant :

#v(0.5cm)
#table(
  columns: (130pt, 180pt, 1fr),
  [*Composant*], [*Version / Détail*], [*Justification*],
  [Node.js SDK], [Stable LTS (v18.x ou v20.x)], [Environnement d'exécution performant côté serveur.],
  [Express.js], [v4.18.x], [Framework d'API REST robuste et léger.],
  [React], [v18.x], [Bibliothèque web pour l'interface de caisse et d'administration.],
  [React Native / Expo], [Expo SDK v49 ou v50], [Framework mobile pour serveurs et cuisine.],
  [Sequelize ORM], [v6.x], [Modélisation relationnelle et gestion de transactions SQL.],
  [MySQL], [8.0 (InnoDB)], [Transactions ACID et verrous transactionnels concurrentiels.],
  [Tailwind CSS], [v3.x], [Style d'interface web moderne et réactif.],
  [SQLite], [Local (Développement)], [Moteur de base léger sans configuration pour les tests.]
)


== 7.2 Méthode de Déploiement
Le backend de l'application REST API doit être lancé en mode réseau local LAN pour être accessible par tous les terminaux de l'établissement :

1. *Démarrage du Backend Node/Express (LAN)* :
   - Configurez le serveur local avec une adresse IP locale fixe (ex : `192.168.1.50`).
   - Lancez le serveur Node.js sur l'hôte `0.0.0.0` :
   ```bash
   cd server
   npm install
   node app.js --host=0.0.0.0 --port=5000
   ```
2. *Démarrage du Frontend React (LAN)* :
   - Lancez le serveur de développement web :
   ```bash
   cd client
   npm install
   npm run dev -- --host=0.0.0.0 --port=3000
   ```
3. *Démarrage de l'Application Mobile (LAN)* :
   - Lancez le serveur Expo en configurant l'IP du serveur local :
   ```bash
   cd mobile
   npx expo start --clear
   ```


== 7.3 Comptes de Démonstration (Tenant : Resto Tétouan)
Pour évaluer l'application lors des phases d'essais sur site, les comptes de tests prédéfinis suivants ont été intégrés en base :

#v(0.5cm)
#table(
  columns: (120pt, 120pt, 120pt, 1fr),
  [*Nom d'utilisateur*], [*Mot de passe*], [*Rôle*], [*Description*],
  [admin_test], [admin123], [admin], [Accès au tableau de bord, aux graphes et CRUD.],
  [waiter_test], [waiter123], [waiter], [Accès à la prise de commande mobile et plan de table.],
  [kitchen_test], [kitchen123], [kitchen], [Accès à la console cuisine KDS murale.],
  [cashier_test], [cashier123], [cashier], [Accès aux sessions de caisse et facturation web.]
)

#pagebreak()

= 8. Points Forts, Difficultés et Perspectives

== 8.1 Points Forts du Code

=== 8.1.1 Robustesse du Lock Table SQL
L'utilisation de verrous exclusifs dans les transactions SQL garantit l'intégrité absolue des commandes de table, bloquant momentanément les accès concurrentiels conflictuels.

=== 8.1.2 Architecture Auth Découplée
Le middleware d'autorisation découplé intercepte séparément les requêtes API, assurant une protection efficace contre les accès non autorisés et simplifiant la maintenance.

=== 8.1.3 Gestion d'État et Performance (Caisse & Mobile)
La centralisation du contexte applicatif de session et l'attachement d'intercepteurs réseau permettent une réactivité immédiate de l'interface sous 1.0 seconde.

=== 8.1.4 Dualité REST + ESC/POS dans PrinterProvider
La combinaison de validations d'encaissement via HTTP et de transmission d'instructions binaires sur sockets TCP vers le port d'impression réseau fiabilise l'édition des reçus physiques.


== 8.2 Difficultés Rencontrées et Solutions
Le tableau ci-dessous synthétise les obstacles rencontrés lors du développement et les choix d'ingénierie adoptés pour les surmonter :

#v(0.5cm)
#table(
  columns: (110pt, 80pt, 160pt, 1fr),
  [*Difficulté*], [*Module*], [*Solution adoptée*], [*Résultat*],
  [Déconnexion après F5], [Auth / Admin], [Rechargement automatique du jeton local dans useEffect.], [Résolu — Session active maintenue.],
  [Doubles encaissements de tickets], [Caisse], [Clé d'idempotence unique stockée en base de données.], [Résolu — Aucun ticket double en caisse.],
  [Rupture de stock invisible en salle], [Catalogue], [Mise en place d'un polling de rafraîchissement.], [Résolu — Plats en rupture grisés instantanément.],
  [Erreur CORS lors de l'impression], [Impression], [Configuration du sous-réseau local autorisée CORS.], [Résolu — Impression réseau fonctionnelle.]
)

== 8.3 Pistes d'Amélioration
Pour faire évoluer l'application « Resto Tétouan POS » à l'avenir, nous prévoyons les améliorations suivantes :
- *Impression Bluetooth* : Permettre l'impression de notes provisoires directement depuis le smartphone des serveurs via imprimantes portatives de ceinture.
- *QR Code commande table* : Intégrer un portail web externe pour commander par scan de QR Code sur table.
- *Hébergement Cloud (SaaS)* : Faire évoluer le backend Express pour supporter une architecture multi-tenant et louer l'application à d'autres restaurants.

#pagebreak()

= Conclusion Générale & Perspectives

== Conclusion Générale
La réalisation de ce projet de fin d'études a permis de concevoir et de développer une solution complète de Point de Vente et de Kitchen Display System (POS/KDS) répondant précisément aux besoins de modernisation de l'établissement *Resto Tétouan*. Le déploiement de cette plateforme logicielle a permis d'éliminer définitivement l'usage archaïque du carnet de commandes papier, de supprimer les allers-retours répétitifs des serveurs en salle, de réduire de manière significative les erreurs de préparation en cuisine et de sécuriser les flux de recettes financières au poste d'encaissement grâce à un contrôle strict des ouvertures et clôtures de sessions de caisse.

Sur le plan technique, ce projet a constitué une excellente opportunité de consolidation et de mise en pratique des compétences acquises lors de ma formation au sein du *ISMO Tétouan* (Filière Développement Digital — Option Web Full Stack). La mise en œuvre d'une architecture découplée m'a permis d'appréhender les problématiques d'intégration client-serveur, de sécurisation d'API REST par jetons JWT, de modélisation relationnelle MySQL sous contraintes de performance et de développement mobile cross-platform avec React Native (Expo). L'utilisation de la méthodologie Scrum, rythmée par des sprints hebdomadaires, a été essentielle pour structurer l'avancement du projet, intégrer les retours réguliers de mon tuteur de stage et directeur Mr. *Saad TEYAR* et bénéficier du suivi pédagogique avisé de mon encadrant académique Mr. *Oussama Rahmouni*.

== Perspectives d'Évolution
Pour assurer la pérennité et l'évolution de la plateforme *Resto Tétouan*, plusieurs axes de développement technologique et fonctionnel sont envisagés :
- *Hébergement Cloud & Mode multi-tenant (SaaS)* : Faire évoluer le serveur d'API Express et la base de données MySQL vers une infrastructure cloud (ex. AWS ou GCP) pour proposer l'application sous forme de service (Software as a Service) à d'autres restaurants, tout en maintenant un mode local hybride résilient en cas de panne réseau.
- *Intégration de la Prise de Commande par QR Code* : Permettre aux clients du restaurant de scanner un QR Code placé sur leur table pour accéder directement au menu digital, passer commande en autonomie et régler leur addition en ligne via une passerelle de paiement sécurisée (ex. Stripe ou CMI).
- *Impression sans fil Bluetooth (BLE)* : Développer un module de connexion Bluetooth Low Energy dans l'application mobile pour permettre aux serveurs d'imprimer des notes provisoires ou des tickets de préparation directement depuis leur smartphone sur des imprimantes portatives de ceinture.

#pagebreak()

= Bibliographie et Webographie

== Documentation Technique Officielle
- *Node.js & Express.js Documentation* : _#link("https://nodejs.org/en/docs/")_
- *React.js Reference Guide* : _#link("https://react.dev/reference/react")_
- *Sequelize ORM Documentation* : _#link("https://sequelize.org/docs/v6/")_
- *Tailwind CSS Documentation* : _#link("https://tailwindcss.com/docs")_
- *Vite.js Configuration Guide* : _#link("https://vitejs.dev/guide/")_
- *Expo & React Native Documentation* : _#link("https://docs.expo.dev/")_
- *Axios HTTP Client Guide* : _#link("https://axios-http.com/docs/intro")_
- *React Router v6 Documentation* : _#link("https://reactrouter.com/en/main")_
- *PM2 Process Manager Guide* : _#link("https://pm2.keymetrics.io/docs/usage/quick-start/")_
- *Recharts Library Documentation* : _#link("https://recharts.org/en-US/")_
- *jsPDF and jsPDF-AutoTable guides* : _#link("https://github.com/simonbengtsson/jspdf-autotable")_
- *Lucide Icons Reference* : _#link("https://lucide.dev/icons")_

#pagebreak()

= Annexes

== Annexe A – Liste des Endpoints d'API REST
#table(
  columns: (60pt, 130pt, 160pt, 1fr),
  [*Méthode*], [*Endpoint*], [*Description*], [*Authentification*],
  [POST], [/api/auth/login], [Authentification et token], [Aucune],
  [POST], [/api/auth/register], [Création de compte employé], [Administrateur],
  [GET], [/api/auth/me], [Profil de l'utilisateur connecté], [Oui (JWT)],
  [GET], [/api/menu/products], [Catalogue complet des produits], [Oui (JWT)],
  [POST], [/api/orders], [Création d'une commande], [Oui (JWT)],
  [PUT], [/api/orders/:id/status], [Mise à jour (KDS / Caisse)], [Oui (JWT)],
  [POST], [/api/payments], [Enregistrement de paiement], [Oui (JWT)]
)

#pagebreak()

== Annexe B – Planification Gantt de Projet
#table(
  columns: (150pt, 50pt, 50pt, 50pt, 1fr),
  [*Tâche*], [*S1 (Sem 1)*], [*S2 (Sem 2)*], [*S3 (Sem 3)*], [*S4 (Sem 4)*],
  [Analyse & Conception], [██████], [], [], [],
  [Conception BDD (MySQL)], [██████], [], [], [],
  [Développement Backend], [], [██████], [], [],
  [Développement Mobile App], [], [██████], [], [],
  [Développement Web POS], [], [], [██████], [],
  [Sécurisation & Idempotence], [], [], [], [██████],
  [Validation & Rédaction], [░░░░░░], [██████], [██████], [██████]
)
