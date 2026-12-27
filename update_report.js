const fs = require('fs');
const filePath = 'c:/systme_pos/rapport.typ';

try {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Convert all occurrences of rgb("#1E4620") to theme-color
  content = content.replace(/rgb\("#1E4620"\)/g, 'theme-color');

  // 2. Define the new top configuration (lines 1 to 70 approx)
  const oldTopStart = '// Typst Template matching 1778259658951.pdf exactly';
  const oldTopEnd = '// Styling for boxes (Alert style)';
  const topStartIdx = content.indexOf(oldTopStart);
  const topEndIdx = content.indexOf(oldTopEnd);

  if (topStartIdx !== -1 && topEndIdx !== -1) {
    const boxStylingEndIdx = content.indexOf('}', topEndIdx) + 1;
    const newTop = `// Typst Template matching 1778259658951.pdf exactly
// Compilateur : typst compile rapport.typ rapport.pdf

#set document(title: "Rapport de Stage PFE - Resto Tétouan POS", author: "Ayoub Alouhmy & Mohamed Meftouh")

#let theme-color = rgb("#0c54a0") // Cobalt blue from user's template

// Setup page size, margins, header, footer, and background frame
#set page(
  paper: "a4",
  margin: (top: 3cm, bottom: 3cm, left: 2.2cm, right: 2.2cm),
  header: context {
    let page-num = here().page()
    if page-num > 1 [
      #align(center)[
        #block(width: 100%)[
          #align(center)[
            #text(9pt, weight: "bold", fill: theme-color)[OFPPT]\
            #text(7pt, fill: luma(80))[Office de la Formation Professionnelle et de la Promotion du Travail]
          ]
        ]
        #v(0.1cm)
        #line(length: 100%, stroke: 0.5pt + theme-color)
      ]
    ]
  },
  footer: context {
    let page-num = here().page()
    if page-num > 0 [
      #place(bottom + center, dy: 0.5cm)[
        #text(9pt, weight: "bold", fill: theme-color)[#page-num]
      ]
      #place(bottom + left, dy: 0.5cm)[
        #text(7.5pt, fill: luma(100))[Rapport de Stage • Resto Tétouan POS]
      ]
      #place(bottom + right, dy: 0.5cm)[
        #text(7.5pt, fill: luma(100))[CFPMS Tit Mellil]
      ]
    ]
  },
  background: context {
    let page-num = here().page()
    if page-num > 1 [
      // Outer border frame
      #place(center + horizon)[
        #rect(
          width: 18.6cm,
          height: 27cm,
          stroke: 1pt + theme-color.lighten(10%),
          radius: 10pt
        )
      ]
      // Decorative cobalt blue corner ribbons to match user photos
      #place(left + top, dx: 1.2cm, dy: 1.35cm)[
        #rect(width: 12pt, height: 12pt, fill: theme-color, radius: (top-left: 4pt))
      ]
      #place(right + bottom, dx: -1.2cm, dy: -1.35cm)[
        #rect(width: 12pt, height: 12pt, fill: theme-color, radius: (bottom-right: 4pt))
      ]
    ]
  }
)

#set text(
  font: "Liberation Sans", 
  size: 11pt,
  fill: rgb("#2d3748")
)

#set par(justify: true, leading: 0.8em)

// Style for Headings
#show heading: it => [
  #set text(fill: theme-color, weight: "bold")
  #v(0.4cm)
  #it
  #v(0.2cm)
]

// Styling for boxes (Alert style)
#let alertbox(title, content) = {
  rect(
    width: 100%,
    fill: rgb("#f7fafc"),
    stroke: (left: 4pt + theme-color),
    inset: 12pt,
    radius: (right: 4pt)
  )[
    #text(11pt, weight: "bold", fill: theme-color)[#title]\
    #v(4pt)
    #text(10pt, fill: luma(80))[#content]
  ]
}

// Screenshot and Diagram Placeholder function
#let placeholder(title) = {
  v(0.3cm)
  align(center)[
    #rect(
      width: 100%,
      height: 6.5cm,
      stroke: (paint: theme-color.lighten(30%), thickness: 1pt, dash: "dashed"),
      fill: rgb("#fcfdfe"),
      radius: 8pt
    )[
      #align(center + horizon)[
        #text(22pt, fill: theme-color.lighten(50%))[📷]\
        #v(4pt)
        #text(10pt, fill: theme-color, weight: "bold")[[ Emplacement Capture : #title ]]\
        #v(2pt)
        #text(8.5pt, fill: luma(120))[Insérez votre image avec : \\#image("path/to/image.png", width: 85%)]
      ]
    ]
  ]
  v(0.3cm)
}

// Tech/Logo grid function matching user's photo layout
#let logo-grid(title, desc, fig-num, logo-name) = {
  v(0.4cm)
  grid(
    columns: (1fr, 110pt),
    gutter: 15pt,
    align(left + horizon)[
      #text(11.5pt, weight: "bold", fill: theme-color)[#title]\
      #v(4pt)
      #text(10.5pt)[#desc]
    ],
    align(center + horizon)[
      #rect(width: 90pt, height: 80pt, stroke: 0.5pt + luma(180), radius: 6pt, fill: white)[
        #align(center + horizon)[
          #text(28pt)[#if logo-name == "java" { "☕" }
                        else if logo-name == "spring" { "🍃" }
                        else if logo-name == "react" { "⚛️" }
                        else if logo-name == "node" { "🟢" }
                        else if logo-name == "postgres" { "🐘" }
                        else if logo-name == "mysql" { "🐬" }
                        else if logo-name == "sqlite" { "💾" }
                        else if logo-name == "tailwind" { "🌀" }
                        else if logo-name == "vscode" { "💻" }
                        else if logo-name == "postman" { "🚀" }
                        else if logo-name == "git" { "🔧" }
                        else if logo-name == "github" { "🐙" }
                        else { "🛠️" }]\
          #v(3pt)
          #text(8pt, weight: "bold", fill: luma(100))[#logo-name.upper()]
        ]
      ]
      #v(3pt)
      #text(7.5pt, fill: luma(120), style: "italic")[Figure #fig-num - Logo #title]
    ]
  )
  v(0.4cm)
}`;
    content = newTop + content.substring(boxStylingEndIdx);
  }

  // 3. Update the Sommaire text in Chapter 4 section to match our new POS app screens
  content = content.replace(/\[\s*4\.4\.1 Page de connexion\],\s*\[35\],\s*\[\s*4\.4\.2 Tableau de bord\],\s*\[35\],\s*\[\s*4\.4\.3 Module Finances\],\s*\[36\],\s*\[\s*4\.4\.4 Module Véhicule\],\s*\[36\],\s*\[\s*4\.4\.5 Module Charges Fixes\],\s*\[37\],/g, 
                            `[   4.4.1 Page de connexion], [35],
  [   4.4.2 Tableau de bord administrateur], [35],
  [   4.4.3 Interface de prise de commande (POS)], [36],
  [   4.4.4 Console de cuisine (KDS)], [36],
  [   4.4.5 Console caissier], [37],`);

  // 4. Update Section 3.3 "Modélisation de la Base de Données" (around page 24/25)
  const oldDbSectionStart = '== 3.3 Modélisation de la Base de Données';
  const oldDbSectionEnd = '== 3.4 Modélisation UML';
  const dbStartIdx = content.indexOf(oldDbSectionStart);
  const dbEndIdx = content.indexOf(oldDbSectionEnd);

  if (dbStartIdx !== -1 && dbEndIdx !== -1) {
    const newDbSection = `== 3.3 Modélisation de la Base de Données

Le schéma relationnel et la modélisation de la base de données permettent de structurer la persistance des données opérationnelles et comptables. Le système POS Resto Tétouan utilise une base SQLite en développement et MySQL 8.0 en production pour stocker ces informations de manière sécurisée et intègre.

=== 3.3.1 Modèle Conceptuel de Données (MCD)

Le Modèle Conceptuel de Données (MCD) décrit de manière sémantique les entités clés de notre système (les Employés/Utilisateurs, les Produits, les Commandes, les Sessions de Caisse, etc.) et les relations logiques qui les unissent.

#placeholder("Modèle Conceptuel de Données (MCD)")
#align(center)[
  #text(10pt, style: "italic", fill: luma(120))[Figure 2 - Modèle Conceptuel de Données (MCD) du POS]
]

#pagebreak()

=== 3.3.2 Modèle Logique de Données (MLD)

Le Modèle Logique de Données (MLD) découle directement de la conversion du MCD en un schéma relationnel de tables. Les entités deviennent des tables physiques, les identifiants deviennent des clés primaires (PK), et les associations de cardinalités multiples (ex: une commande a plusieurs lignes) génèrent des clés étrangères (FK) pour assurer l'intégrité référentielle.

#placeholder("Modèle Logique de Données (MLD)")
#align(center)[
  #text(10pt, style: "italic", fill: luma(120))[Figure 3 - Modèle Logique de Données (MLD) Relationnel]
]

#pagebreak()

=== 3.3.3 Description des tables (Dictionnaire de données)

Le dictionnaire de données décrit la structure physique de chaque table, spécifiant les types de champs, les clés d'indexation (PK/FK) et les contraintes appliquées (comme l'unicité du nom d'utilisateur ou les valeurs énumérées des rôles) :

- *Table \`users\`* : Enregistre les comptes du personnel. Attributs : \`id\` (PK), \`username\` (Unique), \`password\` (hashé bcrypt), \`role\` (admin, waiter, kitchen, cashier).
- *Table \`categories\`* : Organise le menu du restaurant. Attributs : \`id\` (PK), \`name\` (ex: "Tagines"), \`icon\` (icône graphique), \`printer_location\` (destination d'impression).
- *Table \`products\`* : Catalogue de plats. Attributs : \`id\` (PK), \`name\`, \`price\` (TTC), \`description\`, \`image_url\`, \`category_id\` (FK), \`is_available\` (gestion rupture 86).
- *Table \`orders\`* : Commandes. Attributs : \`id\` (PK), \`ticket_number\` (numéro atomique AAAA-XXXX), \`table_number\` (concerne table ou emporter), \`status\` (CREATED, SENT_TO_KITCHEN, PREPARING, READY, SERVED, PAID, cancelled), \`total_amount\`, \`payment_method\`, \`user_id\` (FK serveur).
- *Table \`orderItems\`* : Lignes de commande. Attributs : \`id\` (PK), \`order_id\` (FK), \`product_id\` (FK), \`quantity\`, \`price_at_time\` (prix figé), \`notes\` (choix sauces, extras).
- *Table \`payments\`* : Historique des paiements. Attributs : \`id\` (PK), \`order_id\` (FK), \`sessionId\` (FK), \`amount\`, \`method\`, \`payment_idempotency_key\` (FK unique).
- *Table \`cashierSessions\`* : Sessions de caisse. Attributs : \`id\` (PK), \`cashierId\` (FK), \`startingCash\`, \`cashSales\`, \`cardSales\`, \`totalSales\`, \`expectedClosingCash\`, \`actualClosingCash\`, \`status\` (open, closed).

#pagebreak()

=== 3.3.4 Relations et Cardinalités entre Tables

Pour garantir la normalisation (3NF) et éviter les anomalies de suppression, les tables partagent des liaisons strictes résumées ci-dessous :

#v(0.5cm)
#align(center)[
  #text(12pt, weight: "bold", fill: theme-color)[Relations et Cardinalités entre Tables]
]
#v(0.5cm)
`;
    content = content.substring(0, dbStartIdx) + newDbSection + content.substring(dbStartIdx + oldDbSectionStart.length);
  }

  // 5. Update UML Modélisation (UML section)
  // Let's replace the sections: Cas d'utilisation, classes et séquences to include visual diagram placeholders
  content = content.replace(/== 3.4 Modélisation UML/g, `== 3.4 Modélisation UML

La modélisation UML permet d'adopter une vue orientée objet pour la conception de l'application web et mobile, en définissant les cas d'utilisation, les structures de données (classes) et les interactions chronologiques.`);

  content = content.replace(/=== 3\.4\.1 Diagramme de cas d'utilisation\s+#pagebreak\(\)\s+\/\/ --- PAGE 28: USE CASE UML ---[\s\S]+?#pagebreak\(\)\s+\/\/ --- PAGE 29: CLASS DIAGRAM UML ---/g, 
`=== 3.4.1 Diagramme de cas d'utilisation

Le diagramme de cas d'utilisation UML définit les interactions entre les différents acteurs (Serveur, Cuisinier, Caissier et Administrateur) et les services offerts par l'application POS Resto Tétouan.

#placeholder("Diagramme de Cas d'Utilisation UML (Use Case)")
#align(center)[
  #text(10pt, style: "italic", fill: luma(120))[Figure 4 - Diagramme de Cas d'Utilisation UML]
]

#v(1cm)
#align(center)[
  #rect(width: 90%, stroke: 1pt + theme-color, fill: rgb("#f7fafc"), radius: 8pt, inset: 12pt)[
    #grid(
      columns: (100pt, 1fr),
      align(center + horizon)[
        #text(12pt, weight: "bold")[Acteurs]\
        #v(1cm)
        - Serveur\
        - Caissier\
        - Cuisine\
        - Admin
      ],
      [
        #line(length: 100%, stroke: 0.5pt + luma(180))
        #align(left)[
          - *Serveur* : [Consulter table plan] $arrow$ [Créer commande] $arrow$ [Saisir plats & options] $arrow$ [Demander facture]
          - *Cuisine* : [Visualiser KDS] $arrow$ [Préparer plats] $arrow$ [Marquer prêt]
          - *Caissier* : [Ouvrir session] $arrow$ [Encaisser facture] $arrow$ [Imprimer reçu] $arrow$ [Fermer caisse]
          - *Admin* : [Gérer produits / catégories] $arrow$ [Gérer comptes] $arrow$ [Consulter rapports PDF]
        ]
        #line(length: 100%, stroke: 0.5pt + luma(180))
      ]
    )
  ]
]

#pagebreak()
// --- PAGE 29: CLASS DIAGRAM UML ---`);

  content = content.replace(/=== 3\.4\.2 Diagramme de classes\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 3 : Diagramme de Classes UML Simplifié\]\s*\]\s*#v\(0\.8cm\)/g,
`=== 3.4.2 Diagramme de classes

Le diagramme de classes décrit la structure statique du système en représentant les classes de données (User, Order, OrderItem, Payment, etc.), leurs attributs, leurs méthodes principales et leurs relations d'association et de composition.

#placeholder("Diagramme de Classes UML")
#align(center)[
  #text(10pt, style: "italic", fill: luma(120))[Figure 5 - Diagramme de Classes UML Général]
]

#v(0.8cm)
#align(center)[
  #text(12pt, weight: "bold", fill: theme-color)[Structure des Classes Simplifiée]
]
#v(0.5cm)`);

  content = content.replace(/=== 3\.4\.3 Diagramme de séquence – Enregistrement d'une transaction\s+#pagebreak\(\)\s+\/\/ --- PAGE 30: SEQUENCE DIAGRAM UML ---[\s\S]+?\/\/ --- PAGE 31: SYNTHÈSE DU CHAPITRE 3 ---/g,
`=== 3.4.3 Diagramme de séquence – Prise de Commande

Le diagramme de séquence UML détaille les échanges chronologiques de messages entre les différents composants logiques lors de la création et de l'enregistrement d'une commande par un serveur.

#placeholder("Diagramme de Séquence UML")
#align(center)[
  #text(10pt, style: "italic", fill: luma(120))[Figure 6 - Diagramme de Séquence - Prise de Commande]
]

#pagebreak()
// --- PAGE 30: SEQUENCE DIAGRAM UML ---
#v(1.5cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 7 : Diagramme de Séquence UML (Prise de Commande)]
]
#v(1cm)

#align(center)[
  #rect(width: 90%, stroke: 1pt + theme-color, fill: rgb("#f7fafc"), inset: 12pt)[
    #align(left)[
      \`\`\`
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
      \`\`\`
    ]
  ]
]

#pagebreak()
// --- PAGE 31: SYNTHÈSE DU CHAPITRE 3 ---`);

  // 6. Update Section 4.1 "Environnement de Développement" to use logo-grids
  const oldRealisationStart = '== 4.1 Environnement de Développement';
  const oldRealisationEnd = '== 4.2 Développement du Back-end Node/Express';
  const realStartIdx = content.indexOf(oldRealisationStart);
  const realEndIdx = content.indexOf(oldRealisationEnd);

  if (realStartIdx !== -1 && realEndIdx !== -1) {
    const newRealisation = `== 4.1 Environnement de Développement, Technologies et Outils

La mise en place de l'environnement de développement et le choix de la stack technologique ont été guidés par des critères de performance, de rapidité d'exécution et de robustesse en production.

#logo-grid(
  "Node.js & Express.js",
  "Node.js est un environnement d'exécution JavaScript côté serveur rapide et léger, idéal pour les applications d'API RESTful. Express simplifie le routage et la gestion des middlewares.",
  "8",
  "node"
)

#logo-grid(
  "React & Vite.js",
  "React est une bibliothèque JavaScript déclarative et efficace pour concevoir des interfaces utilisateur web dynamiques. Vite assure un rechargement à chaud ultra-rapide.",
  "9",
  "react"
)

#logo-grid(
  "React Native & Expo",
  "Expo facilite le développement d'applications mobiles cross-platform. Il permet aux serveurs de saisir les commandes en salle directement sur leur smartphone.",
  "10",
  "react"
)

#pagebreak()

#logo-grid(
  "SQLite (Développement)",
  "Un moteur de base de données SQL léger et sans configuration serveur, parfait pour le stockage local et les tests rapides de structure en cours de développement.",
  "11",
  "sqlite"
)

#logo-grid(
  "MySQL (Production)",
  "Système de gestion de base de données relationnelle robuste et hautement disponible, gérant efficacement les transactions financières concurrentes lors des heures d'affluence.",
  "12",
  "mysql"
)

#logo-grid(
  "Tailwind CSS",
  "Framework CSS utilitaire permettant de concevoir rapidement des interfaces modernes et responsive pour le POS caisse et le tableau de bord administrateur.",
  "13",
  "tailwind"
)

#pagebreak()

=== Outils de développement et de gestion de projet

#logo-grid(
  "Visual Studio Code",
  "Éditeur de code source extensible et hautement personnalisable, utilisé pour coder l'ensemble de la stack JavaScript avec linting et gestion Git intégrée.",
  "14",
  "vscode"
)

#logo-grid(
  "Postman",
  "Outil indispensable de test et de validation des API REST, facilitant la simulation des requêtes d'authentification JWT et de création de commandes.",
  "15",
  "postman"
)

#logo-grid(
  "Git & GitHub",
  "Système de contrôle de version distribué pour le suivi des modifications du code source, la collaboration et l'hébergement sécurisé du dépôt du projet.",
  "16",
  "github"
)

#v(0.5cm)
`;
    content = content.substring(0, realStartIdx) + newRealisation + content.substring(realEndIdx);
  }

  // 7. Update Interface Presentations (Section 4.4, pages 39+) to include screenshot placeholders
  content = content.replace(/INTERFACE LOGIN PAGE ---\s+#v\(1\.5cm\)\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 10 : Interface de la Page de Connexion\]\s*\]\s*#v\(1cm\)/g,
`INTERFACE LOGIN PAGE ---
#v(1cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 10 : Interface de la Page de Connexion]
]

#placeholder("Page de connexion (Web & Mobile)")
#v(0.5cm)`);

  content = content.replace(/INTERFACE DASHBOARD & KPIS ---\s+#v\(1\.5cm\)\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 11 : Interface du Tableau de Bord Admin\]\s*\]\s*#v\(1cm\)/g,
`INTERFACE DASHBOARD & KPIS ---
#v(1cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 11 : Interface du Tableau de Bord Admin]
]

#placeholder("Tableau de bord administrateur (Statistiques, KPIs, graphiques)")
#v(0.5cm)`);

  content = content.replace(/INTERFACE POS MENU & CART ---\s+#v\(1\.5cm\)\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 12 : Interface de Prise de Commande \(POS\)\]\s*\]\s*#v\(1cm\)/g,
`INTERFACE POS MENU & CART ---
#v(1cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 12 : Interface de Prise de Commande (POS)]
]

#placeholder("Interface de prise de commande mobile serveurs")
#v(0.5cm)`);

  content = content.replace(/INTERFACE KITCHEN KDS ---\s+#v\(1\.5cm\)\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 13 : Interface de la Console Cuisine \(KDS\)\]\s*\]\s*#v\(1\.5cm\)/g,
`INTERFACE KITCHEN KDS ---
#v(1cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 13 : Interface de la Console Cuisine (KDS)]
]

#placeholder("Console de cuisine (KDS) des cuisiniers")
#v(0.5cm)`);

  content = content.replace(/INTERFACE CASHIER DASHBOARD ---\s+#v\(1\.5cm\)\s+#align\(center\)\[\s*#text\(14pt, weight: "bold", fill: theme-color\)\[Figure 14 : Interface de la Console Caissier\]\s*\]\s*#v\(1cm\)/g,
`INTERFACE CASHIER DASHBOARD ---
#v(1cm)
#align(center)[
  #text(14pt, weight: "bold", fill: theme-color)[Figure 14 : Interface de la Console Caissier]
]

#placeholder("Console caissier (Ouverture session, encaissement, reçu)")
#v(0.5cm)`);

  // Write changes back to the file
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully completed comprehensive updates to rapport.typ!');
} catch (err) {
  console.error('Error rewriting file:', err);
}
