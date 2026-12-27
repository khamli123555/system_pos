const fs = require('fs');
const filePath = 'c:/systme_pos/rapport.typ';

try {
  let content = fs.readFileSync(filePath, 'utf8');

  const startTerm = '== 6.4 Écrans Finaux';
  const endTerm = '= 7. Fiche Technique — Environnement & Déploiement';

  const startIdx = content.indexOf(startTerm);
  const endIdx = content.indexOf(endTerm);

  if (startIdx === -1) {
    console.error("Could not find start index");
    process.exit(1);
  }
  if (endIdx === -1) {
    console.error("Could not find end index");
    process.exit(1);
  }

  console.log(`Found start index at ${startIdx}, end index at ${endIdx}`);

  const newScreenshotsSection = `== 6.4 Écrans Finaux

Dans cette section, nous présentons les captures d'écran de l'application Resto Tétouan POS, ordonnées selon les étapes clés du parcours utilisateur. Pour chaque écran, un titre, une description détaillée de ses fonctionnalités ainsi que sa capture d'écran encadrée sont fournis.

=== 1. Page de Connexion (Mobile)
Cette interface constitue le point d'accès pour les serveurs et l'équipe de cuisine sur leurs terminaux mobiles. Elle intègre un volet de configuration réseau masqué pour saisir manuellement l'adresse IP locale du serveur Express afin d'établir la liaison au réseau LAN.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Saisie des identifiants (Login)", "/media/image5.jpeg"),
  displayscreen("Session mobile active", "/media/image6.jpeg")
)

#pagebreak()

=== 2. Plan de Table Interactif (Salle)
Cet écran présente le plan de salle dynamique permettant aux serveurs de suivre l'état d'occupation de chaque table. Les tables libres s'affichent en vert pour l'ouverture d'une nouvelle commande, et les tables occupées en bleu.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Disposition physique des tables", "/media/image12.jpeg"),
  displayscreen("Suivi des états des tables (Salle)", "/media/image13.png")
)

#pagebreak()

=== 3. Catalogue des Plats & Catégories
Cet écran permet au serveur de naviguer tactilement dans le catalogue de plats et boissons par catégorie. Il offre une interface fluide pour saisir rapidement la commande du client et l'ajouter au panier de la table.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Grille des catégories de produits", "/media/image8.jpeg"),
  displayscreen("Liste des plats de la catégorie", "/media/image9.jpeg")
)

#pagebreak()

=== 4. Personnalisation des Plats et Options
Cette modale offre une personnalisation de chaque article (suppléments, extras, sauces). Le serveur peut également y ajouter une note textuelle de cuisson qui sera imprimée ou affichée sur la file de préparation cuisine.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Modale des suppléments et extras", "/media/image10.jpeg"),
  displayscreen("Validation de la note de cuisson", "/media/image11.jpeg")
)

#pagebreak()

=== 5. Récapitulatif et Envoi du Panier
Cet écran récapitule les articles commandés par la table avant validation. Dès validation, la commande est transmise en cuisine, enregistrée en base de données SQL et affichée instantanément sur la file KDS.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Récapitulatif des plats commandés", "/media/image14.jpeg"),
  displayscreen("Action de confirmation de commande", "/media/image15.jpeg")
)

#pagebreak()

=== 6. Console Cuisine KDS
Cette console tactile murale liste en temps réel les tickets de préparation commandés en salle par ordre d'arrivée. Les cuisiniers cliquent sur un plat pour lancer la préparation ou le marquer comme prêt, notifiant le serveur.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Vue d'ensemble de la file KDS", "/media/image16.jpeg"),
  displayscreen("Détail d'un ticket de préparation", "/media/image17.jpeg")
)

#pagebreak()

=== 7. Console d'Encaissement du Caissier (Web)
Cette interface web centralise les factures des tables occupées en attente de paiement final. Le caissier y valide le règlement par espèces ou carte bancaire et peut effectuer des divisions de note (split).

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Liste des factures et tables actives", "/media/image18.jpeg"),
  displayscreen("Sélection du mode d'encaissement", "/media/image19.jpeg")
)

#pagebreak()

=== 8. Rapports Financiers & Session de Caisse
Cet écran permet la déclaration du fonds de caisse physique d'ouverture et de clôture du shift. Il propose également des options pour tester la connectivité réseau TCP avec l'imprimante thermique ticket.

#grid(
  columns: (1fr, 1fr),
  gutter: 15pt,
  displayscreen("Rapport de clôture et fonds de caisse", "/media/image20.jpeg"),
  displayscreen("Test de connexion et socket impression", "/media/image21.jpeg")
)

#pagebreak()

=== 9. Tableau de Bord Administrateur (Web)
Cette console présente au gérant les indicateurs financiers clés agrégés en temps réel (chiffre d'affaires journalier, panier moyen). Elle intègre des graphiques hebdomadaires vectoriels interactifs.

#displayscreen("Panneau de statistiques admin web React", "/media/image7.jpeg", width: 85%)

#pagebreak()
`;

  content = content.substring(0, startIdx) + newScreenshotsSection + content.substring(endIdx);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log("Successfully replaced screens section!");
} catch (e) {
  console.error("Error running clean_screens.js:", e);
}
