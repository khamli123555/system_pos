// Typst Slide - Le Besoin (Cahier des Charges)
// Compilateur : typst compile slide_besoin.typ slide_besoin.pdf

#set page(
  paper: "presentation-16-9",
  margin: (x: 1.5cm, y: 1cm),
  fill: rgb("#090d16") // Fond sombre zellij premium
)

#set text(
  font: "Liberation Sans",
  size: 16pt,
  fill: rgb("#f8fafc")
)

// Décoration d'en-tête (Ligne zellij cobalt et vert)
#place(top + left, dx: -1.5cm, dy: -1cm)[
  #rect(width: 29.7cm, height: 8pt, fill: gradient.linear(rgb("#005CA9"), rgb("#007A53")))
]

#v(0.6cm)

// Titre de la Slide
#grid(
  columns: (1fr, auto),
  align(left)[
    #text(28pt, weight: "bold", fill: rgb("#38bdf8"))[01 . LE BESOIN]\
    #text(14pt, weight: "bold", fill: rgb("#94a3b8"), tracking: 1.5pt)[CAHIER DES CHARGES OPÉRATIONNEL]
  ],
  align(right)[
    #text(12pt, fill: rgb("#007A53"), weight: "bold")[RESTO TÉTOUAN POS]
  ]
)

#v(0.8cm)

// Grille des 4 Besoins Clés
#grid(
  columns: (1fr, 1fr),
  gutter: 1.2cm,
  
  // Carte 1 : Mobilité en Salle
  rect(
    width: 100%,
    height: 5.5cm,
    fill: rgb("#1e293b"),
    inset: 15pt,
    radius: 12pt,
    stroke: 1.5pt + rgb("#005CA9")
  )[
    #grid(
      columns: (30pt, 1fr),
      align(center + top)[#text(20pt)[📱]],
      [
        #text(16pt, weight: "bold", fill: rgb("#38bdf8"))[Mobilité & Prise de Commande]\
        #v(4pt)
        #text(12pt, fill: rgb("#cbd5e1"))[
          - Saisie instantanée à la table sur smartphone.
          - Personnalisation complète (sauces, extras, cuisson).
          - Suppression des allers-retours papier des serveurs.
        ]
      ]
    )
  ],

  // Carte 2 : Cuisine (KDS)
  rect(
    width: 100%,
    height: 5.5cm,
    fill: rgb("#1e293b"),
    inset: 15pt,
    radius: 12pt,
    stroke: 1.5pt + rgb("#007A53")
  )[
    #grid(
      columns: (30pt, 1fr),
      align(center + top)[#text(20pt)[👨‍🍳]],
      [
        #text(16pt, weight: "bold", fill: rgb("#4ade80"))[Console KDS (Cuisine)]\
        #v(4pt)
        #text(12pt, fill: rgb("#cbd5e1"))[
          - Remplacement des bons papier perdus ou tachés.
          - Notification haptique/sonore lors des nouvelles commandes.
          - Regroupement automatique des cuissons (cumulatif).
        ]
      ]
    )
  ],

  // Carte 3 : Encaissement & Session
  rect(
    width: 100%,
    height: 5.5cm,
    fill: rgb("#1e293b"),
    inset: 15pt,
    radius: 12pt,
    stroke: 1.5pt + rgb("#d97706")
  )[
    #grid(
      columns: (30pt, 1fr),
      align(center + top)[#text(20pt)[💵]],
      [
        #text(16pt, weight: "bold", fill: rgb("#fbbf24"))[Sécurisation de la Caisse]\
        #v(4pt)
        #text(12pt, fill: rgb("#cbd5e1"))[
          - Sessions de caisse avec fonds de départ/comptage.
          - Double-protection contre le multipaiement (idempotence).
          - Intégration du partage de notes (split) espèces/CB.
        ]
      ]
    )
  ],

  // Carte 4 : Décisionnel & Stock
  rect(
    width: 100%,
    height: 5.5cm,
    fill: rgb("#1e293b"),
    inset: 15pt,
    radius: 12pt,
    stroke: 1.5pt + rgb("#8b5cf6")
  )[
    #grid(
      columns: (30pt, 1fr),
      align(center + top)[#text(20pt)[📈]],
      [
        #text(16pt, weight: "bold", fill: rgb("#c084fc"))[Suivi de Stock & Rapports]\
        #v(4pt)
        #text(12pt, fill: rgb("#cbd5e1"))[
          - Désactivation automatique des plats en rupture (code 86).
          - Graphiques de ventes en temps réel pour le gérant.
          - Export de rapports d'activité journalière sous format PDF.
        ]
      ]
    )
  ]
)

#v(0.6cm)
#align(center)[
  #text(10pt, fill: rgb("#64748b"))[Rapport de Stage • Resto Tétouan POS]
]
