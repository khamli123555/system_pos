const fs = require('fs');
const filePath = 'c:/systme_pos/rapport.typ';

try {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Replace CFPMS, Tit Mellil, Casablanca-Settat with ISMO Tétouan and Tanger-Tétouan-Al Hoceima
  content = content.replace(/CFPMS Tit Mellil/g, 'ISMO Tétouan');
  content = content.replace(/CFPMS/g, 'ISMO');
  content = content.replace(/Tit Mellil/g, 'Tétouan');
  content = content.replace(/Casablanca-Settat/g, 'Tanger-Tétouan-Al Hoceima');
  content = content.replace(/Centre de Formation aux Métiers et Services \(ISMO\) de Tétouan/g, "l'Institut Spécialisé des Métiers de l'Offshoring (ISMO) de Tétouan");
  content = content.replace(/Centre de Formation aux Métiers et Services/g, "Institut Spécialisé des Métiers de l'Offshoring");

  // 2. Fix Lieu de Stage and Tutor to Paperless
  content = content.replace(/Lieu du stage : \*Resto Tétouan, Tétouan \(Maroc\)\*/g, 'Lieu du stage : *Paperless, Tétouan (Maroc)*');
  content = content.replace(/Tuteur Entreprise \(Resto Tétouan\)/g, 'Tuteur Entreprise (Paperless)');
  content = content.replace(/responsable au sein de l'établissement \*Resto Tétouan\*/g, "directeur de l'entreprise *Paperless*");
  content = content.replace(/Mr. Youssef Erradi, responsable au sein de l'établissement Resto Tétouan/g, "Mr. Youssef Erradi, directeur de l'entreprise Paperless");
  content = content.replace(/au sein du restaurant \*Resto Tétouan\*, situé à Tétouan \(Maroc\)/g, "au sein de l'entreprise *Paperless* à Tétouan, pour le compte du restaurant client *Resto Tétouan*");
  content = content.replace(/stage de fin d'études d'un mois à l'établissement \*Resto Tétouan\*/g, "stage de fin d'études d'un mois au sein de l'entreprise *Paperless*");

  // 3. Style tables globally in Typst
  // Replace the old table set rule
  const oldTableSet = `#set table(
  stroke: (x, y) => if y == 0 { none } else { 0.5pt + luma(220) },
  fill: (x, y) => if y == 0 { theme-color } else if calc.even(y) { theme-color.lighten(96%) } else { none },
  inset: (x: 10pt, y: 8pt)
)
#show table.cell.where(y: 0): set text(fill: white, weight: "bold")`;

  const newTableSet = `#set table(
  stroke: (x, y) => (
    top: if y == 0 { 1.5pt + theme-color.darken(20%) } else if y == 1 { 1.2pt + theme-color } else { 0.5pt + rgb("#e2e8f0") },
    bottom: if y == 0 { 1.2pt + theme-color } else { 1.2pt + rgb("#cbd5e1") },
    left: none,
    right: none,
  ),
  fill: (x, y) => if y == 0 { theme-color } else if calc.even(y) { rgb("#f8fafc") } else { white },
  inset: (x: 11pt, y: 9.5pt)
)
#show table.cell.where(y: 0): set text(fill: white, weight: "bold", size: 10.5pt)`;

  content = content.replace(oldTableSet, newTableSet);

  // 4. Update the displayscreen helper to have a more prominent styled border
  const oldDisplayscreen = `#let displayscreen(title, img-path, width: 85%) = {
  v(0.2cm)
  align(center)[
    #block(
      width: width,
      stroke: 0.5pt + theme-color.lighten(60%),
      radius: 4pt,
      fill: white,
      inset: 2pt
    )[
      #image(img-path, width: 100%)
    ]
    #v(0.1cm)
    #text(8.5pt, style: "italic", fill: luma(120))[#title]
  ]
  v(0.2cm)
}`;

  const newDisplayscreen = `#let displayscreen(title, img-path, width: 85%) = {
  v(0.2cm)
  align(center)[
    #block(
      width: width,
      stroke: 1.5pt + theme-color.darken(10%),
      radius: 8pt,
      fill: white,
      inset: 4pt,
      outset: 0pt,
      clip: true
    )[
      #image(img-path, width: 100%)
    ]
    #v(0.1.5cm)
    #text(9pt, weight: "bold", style: "italic", fill: theme-color.darken(20%))[#title]
  ]
  v(0.2cm)
}`;

  content = content.replace(oldDisplayscreen, newDisplayscreen);

  // 5. Replace QR Code features with manual IP configuration
  content = content.replace(/- \*Scan de Configuration\* : Découverte et liaison automatique de l'IP du serveur local via un QR Code généré par l'administrateur./g,
    '- *Configuration IP Locale* : Saisie et mémorisation manuelle de l\'adresse IP locale du serveur d\'API dans l\'interface.');

  content = content.replace(/=== 3\.3\.1 Séquence : Liaison LAN \/ Configuration par QR Code\s+Détaille l'intégration réseau lors du scan du QR Code de l'établissement pour la liaison automatique IP\.\s+#v\(0\.3cm\)\s+#align\(center\)\[\s*#rect\(width: 90%, stroke: 1pt \+ theme-color, fill: theme-color\.lighten\(99%\), inset: 10pt\)\[\s*```\s*Serveur \(Mobile\)           App Scanner             Local Storage\s*│                        │                        │\s*│─── Scanner QR Code ───►│                        │\s*│                        │─── Décoder IP\/Port ───►│\s*│                        │                        │─── Enregistrer ───►\s*│◄── Configuration OK ───│                        │\s*```\s*\]\s*\]/g,
    `=== 3.3.1 Séquence : Liaison LAN / Liaison de l'IP locale
Détaille l'intégration réseau lors de la configuration manuelle et de la persistance de l'IP du serveur dans l'application mobile.
#v(0.3cm)
#align(center)[
  #rect(width: 90%, stroke: 1pt + theme-color, fill: theme-color.lighten(99%), inset: 10pt)[
    \`\`\`
    Serveur (Mobile)          Settings View            Local Storage
           │                        │                        │
           │─── Saisir IP ─────────►│                        │
           │                        │─── Enregistrer ────────►│
           │                        │                        │─── Sauvegarder ───►
           │◄── IP configurée ──────│                        │
    \`\`\`
  ]
]`);

  // 6. Update Section 4.1 "Module Configuration LAN"
  const oldSec41 = `== 4.1 Module Configuration LAN — Liaison du Client

=== 4.1.1 Problématique et Solution
Le serveur mobile doit pouvoir cibler dynamiquement l'adresse IP locale du serveur Express au sein de l'établissement sans nécessiter de recompilation ou de configuration manuelle textuelle.
La solution implémentée s'appuie sur la génération d'un QR Code côté administration web, lequel est scanné par la caméra du téléphone via le package de vision pour lier instantanément l'API.

=== 4.1.2 Format de Liaison - URL restotetouan://
Le QR Code généré encode une chaîne structurée au format URI contenant les paramètres d'IP locale fixe de l'établissement et le port d'écoute dédié du service API REST.

=== 4.1.3 Formats de Configuration LAN
Le client mobile intègre des filtres de validation de format supportant les URI personnalisés, les adresses IP IPv4 locales brutes et les noms d'hôtes DNS locaux.

=== 4.1.4 Flux Technique Détaillé - Configuration automatique
Après extraction des paramètres de l'URL par l'application mobile, les données de configuration réseau sont persistées localement de manière sécurisée et durable, mettant à jour dynamiquement l'URL de base du client de requêtes HTTP.`;

  const newSec41 = `== 4.1 Module Configuration LAN — Liaison du Client

=== 4.1.1 Problématique et Solution
Le client mobile (serveurs et cuisine) doit pouvoir cibler dynamiquement l'adresse IP locale du serveur Express au sein du réseau local LAN de l'établissement sans nécessiter de recompilation.
La solution implémentée s'appuie sur un volet de configuration réseau intégré dans l'écran de connexion mobile, permettant de saisir manuellement l'adresse IP locale du serveur Express.

=== 4.1.2 Mécanisme de Persistance Locale
Une fois saisie par l'utilisateur, l'adresse IP du serveur local est sauvegardée localement dans le stockage persistant de l'appareil (via React Native Async Storage ou le Context Context d'authentification). Cela évite de ressaisir l'adresse IP à chaque lancement de l'application.

=== 4.1.3 Validation de Format et Fallback
Le module intègre des contrôles de validation de format regex pour s'assurer que la chaîne saisie correspond à une adresse IPv4 locale valide (ex: 192.168.1.15) ou un nom d'hôte valide. Si aucun serveur personnalisé n'est configuré, l'application se rabat par défaut sur l'API de production configurée.

=== 4.1.4 Flux Technique de Liaison Réseau
Lors de la validation de la configuration, l'application mobile réinitialise dynamiquement l'adresse de base du client HTTP (Axios) utilisée pour toutes les requêtes ultérieures. Ainsi, toutes les requêtes de connexion et d'envoi de commandes sont immédiatement redirigées vers le serveur LAN local.`;

  content = content.replace(oldSec41, newSec41);

  // Smoke test TF-01 and user guide instructions
  content = content.replace(/\[Scan QR Code IP\]/g, '[Configuration IP manuelle]');
  content = content.replace(/Scan du QR Code LAN de liaison au premier lancement\./g, 'Configuration de l\'adresse IP du serveur local dans les paramètres au premier lancement.');
  content = content.replace(/Ouvrez l'application mobile et accordez l'autorisation à la caméra pour scanner le QR Code du serveur\./g, 'Ouvrez l\'application mobile, ouvrez le panneau de configuration en bas de l\'écran, et saisissez l\'adresse IP locale du serveur de l\'établissement.');

  // 7. Rewrite Section 6.4 (Screenshots) with user requested formatting
  const oldScreenshotsStartIdx = content.indexOf('== 6.4 Écrans Finaux');
  if (oldScreenshotsStartIdx !== -1) {
    const newScreenshotsSection = `== 6.4 Écrans Finaux

Dans cette section, nous présentons les captures d'écran finales de l'application Resto Tétouan POS, ordonnées selon les étapes clés du parcours utilisateur. Pour chaque écran, nous fournissons le titre, la description détaillée de ses fonctionnalités ainsi que sa capture d'écran encadrée.

=== 1. Page de Connexion (Mobile)
Cet écran constitue la porte d'entrée sécurisée pour les serveurs et l'équipe de cuisine sur leurs terminaux mobiles. Il intègre un volet de configuration réseau permettant de saisir et sauvegarder l'adresse IP locale du serveur pour les communications LAN.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Saisie des identifiants (Login)", "/media/image5.jpeg"),
  displayscreen("Session mobile active", "/media/image6.jpeg")
)

#pagebreak()

=== 2. Plan de Table Interactif (Salle)
Cette interface présente une cartographie interactive en temps réel de la salle du restaurant. Elle permet aux serveurs de visualiser instantanément l'état d'occupation de chaque table via un code couleur intuitif.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Disposition physique des tables", "/media/image12.jpeg"),
  displayscreen("Suivi des états des tables (Salle)", "/media/image13.png")
)

#pagebreak()

=== 3. Catalogue des Plats & Catégories
Cet écran permet de naviguer de manière fluide à travers les différentes catégories du menu de vente. Il offre une grille interactive et réactive facilitant la sélection rapide des produits demandés par les clients.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Grille des catégories de produits", "/media/image8.jpeg"),
  displayscreen("Liste des plats de la catégorie", "/media/image9.jpeg")
)

#pagebreak()

=== 4. Personnalisation des Plats et Options
Cette modale offre une personnalisation détaillée de chaque article commandé en salle. Le serveur peut y ajouter des suppléments, choisir des sauces ou spécifier une note de cuisson spécifique à transmettre en cuisine.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Modale des suppléments et extras", "/media/image10.jpeg"),
  displayscreen("Validation de la note de cuisson", "/media/image11.jpeg")
)

#pagebreak()

=== 5. Récapitulatif et Envoi du Panier
Cet écran récapitule l'ensemble des articles sélectionnés dans le panier avant validation finale. D'un clic, le serveur transmet la commande en cuisine, ce qui l'enregistre en base de données et met à jour l'affichage KDS.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Récapitulatif des plats commandés", "/media/image14.jpeg"),
  displayscreen("Action de confirmation de commande", "/media/image15.jpeg")
)

#pagebreak()

=== 6. Console Cuisine KDS
Cette console tactile murale affiche chronologiquement la file d'attente des commandes reçues en temps réel pour la préparation. Les cuisiniers peuvent marquer chaque plat comme prêt d'un simple appui sur l'écran.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Vue d'ensemble de la file KDS", "/media/image16.jpeg"),
  displayscreen("Détail d'un ticket de préparation", "/media/image17.jpeg")
)

#pagebreak()

=== 7. Console d'Encaissement du Caissier (Web)
Cette interface web centralise les factures des tables actives de l'établissement. Elle permet d'enregistrer les encaissements complets ou partiels (split de notes) par mode de paiement (espèces, carte).

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Liste des factures et tables actives", "/media/image18.jpeg"),
  displayscreen("Sélection du mode d'encaissement", "/media/image19.jpeg")
)

#pagebreak()

=== 8. Rapports Financiers & Session de Caisse
Cet écran permet au caissier de gérer les sessions de caisse obligatoires et d'effectuer la clôture financière du shift. Il propose également des options pour tester la connectivité réseau TCP avec l'imprimante thermique ticket.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Rapport de clôture et fonds de caisse", "/media/image20.jpeg"),
  displayscreen("Test de connexion et socket impression", "/media/image21.jpeg")
)

#pagebreak()

=== 9. Tableau de Bord Administrateur (Web)
Cette console d'accueil présente au gérant les indicateurs financiers majeurs agrégés en temps réel (chiffre d'affaires, panier moyen, statistiques). Elle intègre des graphiques hebdomadaires vectoriels interactifs.

#displayscreen("Panneau de statistiques admin web React", "/media/image7.jpeg", width: 85%)

#pagebreak()
`;
    content = content.substring(0, oldScreenshotsStartIdx) + newScreenshotsSection + content.substring(content.indexOf('=', oldScreenshotsStartIdx + 30));
  }

  // Write files
  fs.writeFileSync(filePath, content, 'utf8');
  console.log("SUCCESS: Successfully edited rapport.typ with all corrections!");
} catch (e) {
  console.error("ERROR modifying file:", e);
}
