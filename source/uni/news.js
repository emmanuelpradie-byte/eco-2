// ══ QUOI DE NEUF + RAPPEL DES NOTIFICATIONS (accueil) ═══════════════════
// Après une mise à jour, une fenêtre « Quoi de neuf » présente les
// nouveautés une seule fois (puis elle reste accessible depuis la cloche).
// Sur l'accueil, un bandeau propose d'activer les notifications de messages
// tant qu'elles ne le sont pas sur cet appareil (masquable 14 jours).
var NEWS=[
  {id:'2027-01-02c',date:'2 janvier 2027',items:[
    ['image','Photos et livres scannés mieux lus','L’import de recettes a un nouveau lecteur. Il supporte une photo penchée ou avec une ombre, et lit aussi les PDF scannés et plusieurs photos à la suite. Au premier usage, il se télécharge (30 Mo, Wi-Fi conseillé).'],
    ['check','Il demande quand il doute','Une quantité peu lisible est montrée avec le morceau de photo : touche la bonne valeur ou corrige-la. L’écriture à la main est à relire ligne par ligne.']]},
  {id:'2027-01-02b',date:'2 janvier 2027',items:[
    ['sparkle','L’appli s’appelle ecoBymie','Nouveau nom et nouveau logo. Rien d’autre ne change : même adresse, même compte, mêmes recettes et mêmes livres.'],
    ['image','Icônes redessinées','Toutes les icônes ont des traits épais et fins, comme les lettres du logo. L’accueil devient une boutique, le catalogue un sac de farine, le livre un livre ouvert.'],
    ['mobile','Nouvelle icône sur le téléphone','Si l’ancienne icône reste sur ton écran d’accueil, vérifie que tout est enregistré, supprime le raccourci puis ajoute l’appli à nouveau.']]},
  {id:'2026-12-31b',date:'31 décembre 2026',items:[
    ['edit','Sous-recettes modifiables','Dans l’aperçu du livre, touche la page d’une sous-recette : elle s’ouvre comme une recette. Déplace, fixe, change les textes ou ajoute une photo. Ta recette du carnet ne change pas.'],
    ['book','Coupe de France, bloc par bloc','Chaque préparation est un bloc à part, la méthode de la 2e page se modifie aussi, et un bloc peut passer d’une page à l’autre. Avec une photo en haut de page, les préparations restent affichées.'],
    ['image','Photo jamais sur le texte','Une photo ajoutée se met dans un espace libre. S’il n’y en a pas, ou si tu la glisses sur un texte, le texte se décale.']]},
  {id:'2026-12-31a',date:'31 décembre 2026',items:[
    ['folder','La recette va dans le bon chapitre','Quand tu ajoutes une recette à un livre avec des chapitres, elle se range toute seule dans celui qui porte le nom de sa catégorie, au lieu d’« Autres recettes ».']]},
  {id:'2026-12-30h',date:'30 décembre 2026',items:[
    ['lock','Fixer ne décale plus rien','Quand tu fixes un texte ou une photo, la page reste exactement pareille. Et quand tu déplaces un autre bloc, ce qui est fixé reste à sa place.'],
    ['list','Un seul nom partout','Change le titre d’une page intercalaire : la catégorie et le sommaire suivent. Dans le sommaire, « Modifier » sur la liste permet de renommer catégories, chapitres et textes d’un coup.']]},
  {id:'2026-12-30g',date:'30 décembre 2026',items:[
    ['grid','Toutes les pages du livre','Couverture, sommaire, intercalaires, textes, bon, index : touche une page dans l’aperçu pour déplacer ses blocs, les fixer, réécrire un titre ou changer sa police. Pareil pour les recettes avec « Mon thème » et tes styles.'],
    ['image','Des photos partout','Ajoute une photo sur n’importe quelle page avec « Ajouter ». Le bouton « Ajouter une photo » est de retour sur les recettes sans photo, et un appui long dans l’aperçu ouvre les options.'],
    ['check','Enregistrer avant de quitter','En quittant un livre ou une page modifiée, l’appli demande si tu veux enregistrer.']]},
  {id:'2026-12-30f',date:'30 décembre 2026',items:[
    ['sparkle','Style « Coupe de France » refait','Les crèmes et garnitures sont sur la page de leur recette, chacune sous son titre. La photo reste toujours à gauche, la recette en face. Le grand nom du chapitre est dans la bande.'],
    ['edit','Argumentation commerciale','Avec ce style, écris « Argumentation commerciale : » puis ton texte à la fin de la méthode : il se place dans un cadre en bas de page.']
  ]},
  {id:'2026-12-30d',date:'30 décembre 2026',items:[
    ['edit','Le texte se déplace comme les photos','Dans l’aperçu du livre, touche une recette : elle s’ouvre en grand. Fais glisser le titre, les ingrédients, la méthode ou la photo, tire un coin pour changer la largeur. Le reste se range autour.'],
    ['check','Fixer un bloc','Avec le cadenas, un texte ou une photo ne bouge plus quand tu déplaces les autres.'],
    ['menu','Appui long sur un texte','Modifier, agrandir, changer la police, aligner, fixer ou remettre comme avant.'],
    ['sparkle','21 polices','Dans Style, choisis la police des titres et celle du texte, y compris des écritures à la main.'],
    ['grid','Notes, cadres et mise en page partout','Ajoute une note, un texte, un trait ou un cadre, copie ta mise en page sur les autres recettes, annule ou reviens à une étape. Les boutons en double du livre ont disparu.']]},
  {id:'2026-12-30c',date:'30 décembre 2026',items:[
    ['book','Le livre, revu de fond en comble','Plus de grand vide quand la photo est au milieu, noms longs jamais coupés, titre lisible sur une photo claire, produit détouré affiché en grand, bon d’économat plus court, pourcentages dans tous les styles.'],
    ['check','Des coûts honnêtes','S’il manque un prix, même dans une sous-recette, le coût porte un * et l’appli dit quel ingrédient compléter : dans la recette, la fiche, le livre et le bon.'],
    ['grid','Index complet','L’index des ingrédients du livre compte aussi ceux des sous-recettes.'],
    ['edit','Deux fenêtres ouvertes, rien de perdu','Si l’appli est ouverte deux fois sur le même appareil, les changements de l’une arrivent dans l’autre. Et « Annuler » ne remet que la photo que tu viens de toucher.']
  ]},
  {id:'2026-12-30b',date:'30 décembre 2026',items:[
    ['sparkle','Le fond s’enlève tout seul','Dans l’aperçu du livre, reste appuyé sur une photo puis touche « Enlever le fond » : l’appli trouve le produit, même au milieu du fournil. « Enlever le fond partout » le fait pour toutes les recettes. Tes photos restent sur ton appareil.'],
    ['image','Toucher les photos, même avec une page tournée','Une page tournée dans « Organiser » n’empêche plus de déplacer les photos des autres pages.']
  ]},
  {id:'2026-12-30a',date:'30 décembre 2026',items:[
    ['image','Déplace tes photos au doigt','Dans l’aperçu du livre, fais glisser la photo d’une recette : le texte se range autour en direct. Tire un coin pour changer sa taille. Pour une grande photo, touche-la d’abord.'],
    ['menu','Reste appuyé pour les options','Un appui long sur une photo (clic droit sur ordinateur) : recadrer, enlever le fond, remplacer, page entière, ou même place pour toutes les recettes.'],
    ['edit','Recadrer et régler tes photos','Cadre à tirer par les coins, rotation, miroir, règle pour redresser, formats, lumière, couleurs et filtres. La photo de ta recette reste intacte.'],
    ['sparkle','Fond enlevé d’un geste','« Enlever le fond » garde seulement le produit. S’il reste un morceau, ouvre « Retoucher le détourage » et touche-le : il disparaît.']
  ]},
  {id:'2026-12-29h',date:'29 décembre 2026',items:[
    ['book','Des fiches mieux remplies','Dans tes livres, le texte d’une recette courte s’agrandit pour occuper la page. Les notes sur les allergènes à compléter ne s’impriment plus : elles restent dans le contrôle avant le PDF.'],
    ['edit','Corriger le détourage au doigt','Dans l’aperçu, reste appuyé sur la photo puis touche « Retoucher le détourage » : efface ce qui est en trop, remets ce qui manque ou entoure le produit. Ça marche dans tous les styles.'],
    ['image','Une couverture à ton goût','Étape Couverture, « Placer le titre et la photo » : choisis la place du titre, agrandis la photo et fais-la glisser.'],
    ['grid','Déplacer les pages dans l’aperçu','Sous chaque page : monter, descendre, ou glisser la poignée. Touche « Page 5 » pour l’envoyer à un autre numéro ou dans une autre catégorie.'],
    ['file','Le bon suit le livre','Si le livre change, l’appli te dit que ton bon n’est plus à jour et le met à jour en un geste. Ce que tu as ajouté toi-même au bon reste.'],
    ['sparkle','Tes couleurs dans tous les styles','Étape Style, « Mettre mes couleurs » : pars de Marbre, Cosmos, Carnet ou Deux encres et choisis tes couleurs. Tu vois la couverture et une recette avant d’enregistrer.'],
    ['download','Word dans le style du livre','Le livre en Word garde les photos, le fond, les couleurs et les polices du style, avec des textes et des tableaux modifiables.']
  ]},
  {id:'2026-12-29g',date:'29 décembre 2026',items:[
    ['sparkle','Le style « Marbre », en sept coloris','Le style Pétrole devient Marbre : pétrole, blanc, noir, vert, bordeaux, rose ou sable. Un produit photographié sur un fond uni est posé directement sur le marbre.'],
    ['folder','Une partie « Annexe »','Dans tes livres, le bon d’économat et l’index sont rangés dans « Annexe », à la fin et dans le sommaire.']
  ]},
  {id:'2026-12-29f',date:'29 décembre 2026',items:[
    ['grid','Organiser les pages, en mieux','Le bouton « Organiser » est au-dessus de l’aperçu du livre. Glisse une page (au téléphone : appui long) : son numéro et ceux des autres changent tout de suite, et le sommaire suit.'],
    ['folder','La catégorie suit la page','Pose une recette dans une autre partie : elle change de catégorie, seulement dans ce livre. Tu peux aussi créer, renommer ou déplacer une partie entière.'],
    ['undo','Annuler et rétablir','Chaque changement peut être annulé. Tu peux aussi envoyer une recette à une page précise avec le bouton « ⋯ ».']
  ]},
  {id:'2026-12-29e',date:'29 décembre 2026',items:[
    ['sub','Range tes sous-recettes dans le livre','Dans l’étape Recettes, carte « Sous-recettes » : pour chacune, choisis si sa fiche va dans « Sous-recettes » à la fin ou si elle reste dans sa catégorie. Avec des chapitres, elle suit la recette qui l’utilise.']
  ]},
  {id:'2026-12-29d',date:'29 décembre 2026',items:[
    ['image','Choisis la place de la photo','Dans Contenu : en haut, en bas, à gauche ou à droite de la recette. Pour une seule recette, touche « Placer la photo » dans l’aperçu : tu choisis aussi la partie à garder visible.'],
    ['sparkle','Des photos dans le ton du livre','Quand le produit est sur un fond uni, ce fond prend la couleur du style. Sinon la photo est teintée comme le livre. « Naturelles » remet les vraies couleurs.'],
    ['bon','Le bon et la commande dans le style du livre','Le bon d’économat a la mise en page de tes bons, avec les polices et les couleurs du livre. L’appli te demande si tu veux l’ajouter aussi dans « Bons », et tu peux le mettre à jour depuis le livre.']
  ]},
  {id:'2026-12-29c',date:'29 décembre 2026',items:[
    ['image','Tes photos dans les livres','La couverture, les pages de catégorie et les fiches prennent les photos de tes recettes. Dans Contenu, « Photo de la recette » permet la page entière. Dans Couverture, choisis la photo ou aucune. Une recette sans photo reste en texte.'],
    ['sparkle','Trois nouveaux styles','Cosmos : tes produits détourés en planètes dans un ciel de farine. Carnet : titres et cuissons écrits à la main sur la photo. Deux encres : photos tramées en rouge et bleu, comme une affiche.']
  ]},
  {id:'2026-12-29b',date:'29 décembre 2026',items:[
    ['book','Styles de livre refaits','Plus de dessins ni de motifs : neuf styles sobres, avec une police, des filets et du blanc, comme de vrais livres de boulangerie. Tes livres déjà faits passent tout seuls au style le plus proche.'],
    ['image','Couvertures sans photo toute faite','Les quatre photos proposées sont retirées. La couverture est en texte seul, et tu peux toujours y mettre ta propre photo.']
  ]},
  {id:'2026-12-29a',date:'29 décembre 2026',items:[
    ['image','Couverture photo en pleine page','Dans l’étape Couverture : mets ta photo en pleine page. Le titre reste lisible, sur une photo claire comme foncée. « Image seule » accepte une couverture déjà faite, dans Canva par exemple.'],
    ['sparkle','Des fiches plus lisibles','Le texte prend la plus grande taille qui tient sur la page, et le procédé se lit en étapes.'],
    ['book','Tes livres sur une étagère','La liste montre la vraie couverture de chaque livre. Les dossiers vides sont rangés à la fin, et les filtres tiennent sur une ligne.']
  ]},
  {id:'2026-12-28h',date:'28 décembre 2026',items:[
    ['sparkle','11 nouvelles mises en page de livre','Blé clair, Nuit dorée, Odyssée, Croûte, Feuilleté, Rosace, Goûter, Stage, Livret, Gerbe et Cahier de production. Chacune a sa couverture dessinée, ses fiches, sa police de titres et ses pages intercalaires.'],
    ['image','Choisis ton style en le voyant','Dans l’étape Style, chaque style montre sa vraie couverture et une vraie fiche. « Nouveau style » permet de partir de l’un d’eux et de tout régler.']
  ]},
  {id:'2026-12-28g',date:'28 décembre 2026',items:[
    ['edit','Modifie directement dans l’aperçu du livre','Touche un titre, une quantité ou un procédé sur la page pour le changer. Seul ce livre est modifié, tes recettes restent intactes et tu peux revenir à l’origine.'],
    ['list','Contenu du livre plus complet','Pâte arrondie aux 10 g ou 100 g, hydratation et pourcentages du boulanger, une colonne par recette pour les préparations communes, pages intercalaires, page « Commande » au début et bon d’économat à la fin.'],
    ['sparkle','12 styles, et les tiens','Moisson, Bistrot, Plan de travail et Vitrine arrivent. Avec « Nouveau style », l’appli reprend les couleurs et la mise en page de ton propre livre à partir de son PDF ou d’une photo.']
  ]},
  {id:'2026-12-28f',date:'28 décembre 2026',items:[
    ['book','Le livre se construit sous tes yeux','La création de livre se fait en cinq étapes : Recettes, Contenu, Style, Couverture, Finir. Les vraies pages s’affichent à côté et se mettent à jour toutes seules. Touche une page pour la modifier.'],
    ['sparkle','8 styles de livre','Fournil, Moulin, Ardoise, Marché, Agrumes, Épure, Concours ou ton thème. Impression en couleur, claire (moins d’encre) ou en noir et blanc.'],
    ['list','Pièces à réaliser','Indique 40 × 80 g : la fiche ajoute la colonne « À réaliser », et le planning, les sous-recettes et le bon d’économat suivent.']
  ]},
  {id:'2026-12-28e',date:'28 décembre 2026',items:[
    ['users','Choisis qui voit un dossier','Dans Partage, chaque dossier peut être montré à tous les membres ou seulement aux personnes choisies. Les autres ne voient même pas son nom.'],
    ['box','Catalogue commun dans Partage','Il a quitté la page Catalogue : il est maintenant dans son propre onglet de la page Partage.']
  ]},
  {id:'2026-12-28d',date:'28 décembre 2026',items:[
    ['check','Rien ne se perd','Fermer un bon non enregistré pose la question, et un bon resté ouvert est retrouvé au retour. Une recette modifiée prévient aussi si la page est fermée ou rechargée.'],
    ['swap','Supprimer sans casser les recettes','Un ingrédient ou une sous-recette encore utilisé peut être remplacé partout, en une fois, avant d’être supprimé.'],
    ['refresh','Synchronisation plus sûre','Après une session expirée, elle reprend toute seule. Si une recette est modifiée sur deux appareils, la plus récente est gardée et l’autre va dans son Historique.'],
    ['doc','Bons validés et sauvegardes','Un bon validé garde ses prix d’origine. La restauration depuis un fichier fonctionne à nouveau et l’export CSV s’ouvre bien dans Excel.']
  ]},
  {id:'2026-12-28c',date:'28 décembre 2026',items:[
    ['sparkle','D’autres clés pour la lecture par IA','En plus de Google et Claude : NVIDIA et OpenRouter (gratuits), Mistral et OpenAI. Collez votre clé, l’appli reconnaît le service toute seule.']
  ]},
  {id:'2026-12-28b',date:'28 décembre 2026',items:[
    ['sparkle','Lecture par IA des photos et des livres scannés','Avec une clé Google (gratuite) ou Claude, l’IA regarde directement la page au lieu d’un texte mal déchiffré. À activer dans Importer une recette ou dans Réglages, avec les étapes et un bouton pour vérifier la clé.'],
    ['refresh','Relire les recettes douteuses','Dans la liste des recettes trouvées, un bouton fait relire par l’IA seulement celles dont le total ne tombe pas juste.']
  ]},
  {id:'2026-12-28a',date:'28 décembre 2026',items:[
    ['download','L’import comprend beaucoup plus de documents','Livrets de concours, livres scannés, cours en Word, cahier Excel : l’appli lit « 500 g de farine » comme « Farine : 500 g », ignore les pourcentages du boulanger, comprend « 50 à 80 g » et suit une recette sur plusieurs pages.'],
    ['layers','Les préparations restent séparées','Crème, dorure, pâte, glaçage : chaque préparation titrée devient une sous-recette de la bonne recette, avec sa méthode.']
  ]},
  {id:'2026-12-27a',date:'27 décembre 2026',items:[
    ['download','Import de recettes amélioré','Un livre entier est mieux découpé recette par recette. Tu vois la liste de ce qui a été trouvé, tu coches et tu enregistres tout d’un coup. L’appli compare la somme des ingrédients au total écrit sur le document et te signale les écarts.'],
    ['link','Recettes reliées toutes seules','Quand une recette du document en utilise une autre (béchamel, mayonnaise, pâte de tradition), elle est reliée comme sous-recette, avec le bon poids.'],
    ['file','Word et texte collé','Tu peux maintenant importer un fichier Word (.docx) ou coller une recette copiée d’un message ou d’un site.']
  ]},
  {id:'2026-12-25d',date:'25 décembre 2026 (nuit)',items:[
    ['download','L’appli à télécharger','Économat Pro s’installe maintenant sur Windows, Mac et Android, avec son icône et sa propre fenêtre : bouton « Télécharger l’appli » en haut de l’écran sur ordinateur, dans « Plus » sur téléphone.']
  ]},
  {id:'2026-12-25c',date:'25 décembre 2026 (soir)',items:[
    ['users','Vu par et En ligne, pour tout le monde','Dans Messages, touche un message puis « Vu par » pour savoir qui l’a lu, et ouvre « En ligne » pour voir qui est là. Les conversations privées restent visibles seulement par les deux personnes.']
  ]},
  {id:'2026-12-25b',date:'25 décembre 2026 (après-midi)',items:[
    ['users','Messages lus et présence','Les admins peuvent maintenant voir qui a lu un message dans leurs discussions et qui est en ligne. Ils ne voient pas les conversations privées des autres.']
  ]},
  {id:'2026-12-25',date:'25 décembre 2026',items:[
    ['file','Réimporter une fiche PDF','Quand tu importes le PDF d’une fiche faite par l’appli, les quantités et les unités sont maintenant les bonnes, même avec les % boulanger ou des noms longs.']
  ]},
  {id:'2026-12-23',date:'23 décembre 2026',items:[
    ['list','Recettes : le total en bas seulement','Dans le tableau d’une recette, le nom et le poids ne sont plus répétés en haut : le total est en bas, dans l’appli, le PDF, Word et Excel.'],
    ['download','Word et Excel comme le PDF','Mêmes tableaux dans Word, et dans Excel le procédé passe à la ligne pour tenir sur la page.'],
    ['book','Index du livre en tableau','L’index montre le nom des recettes en face de chaque ingrédient, partout pareil.']
  ]},
  {id:'2026-12-22d',date:'22 décembre 2026 (soir)',items:[
    ['chat','Salon général : les infos','Dans Messages, le salon général sert maintenant aux infos : les mises à jour de l’appli, les ajouts d’Économat Pro dans Partage et les messages des admins. Tout le monde peut lire.']
  ]},
  {id:'2026-12-22b',date:'22 décembre 2026 (soir)',items:[
    ['search','Une seule façon de chercher','Ingrédient, recette, bon ou document : partout la même barre, les lettres A-Z et les filtres de la page Recettes.'],
    ['layers','Sans quitter ta page','La recherche s’ouvre dans une fenêtre : tu ajoutes une recette à un bon, un livre ou un message sans changer de page.']
  ]},
  {id:'2026-12-22',date:'22 décembre 2026',items:[
    ['wheat','Pourcentages boulanger','Dans une recette avec de la farine : le % de chaque ingrédient, le TH et le sel, calculés pendant que tu écris. Ils sont aussi sur la fiche, en PDF, Word et Excel.'],
    ['bon','Bons types','Garde un bon comme modèle (« Semaine normale »…) et refais-le en un geste, aux prix du jour.'],
    ['grid','Menu du téléphone allégé','4 boutons en bas, et « Plus » pour les messages, le livre, le partage, les fournisseurs et les réglages.'],
    ['settings','Accueil à ta main','En bas de l’accueil, « Personnaliser l’accueil » : choisis ce que tu veux voir, et dans quel ordre.'],
    ['clock','Historique sur tous tes appareils','Les anciennes versions d’une recette te suivent sur ton téléphone et ton ordinateur.']
  ]},
  {id:'2026-12-20',date:'20 décembre 2026',items:[
    ['home','Accueil « Aujourd’hui »','En haut de l’accueil : le bon du jour, tes messages non lus et le dernier livre, à ouvrir d’un geste. Et une barre pour chercher partout.'],
    ['search','Recherche partout','Une seule recherche pour les recettes, ingrédients, bons, fournisseurs, livres, messages, documents partagés et pages de l’appli.'],
    ['undo','Annuler','Après une modification de recette ou d’ingrédient, ou la suppression d’un livre, un bouton « Annuler » apparaît quelques secondes.'],
    ['clock','Historique des recettes','Dans une recette, la carte « Historique » garde les 10 dernières versions : tu peux les voir et revenir en arrière.'],
    ['cloud','Hors connexion plus clair','Une pastille en haut indique si tout est enregistré, en cours d’envoi ou hors connexion.'],
    ['shield','Sauvegarde complète','« Tout sauvegarder » garde aussi les livres, fournisseurs, dossiers, réglages et, au choix, les photos et PDF.'],
    ['sparkle','Plus léger et plus doux','Mode sombre corrigé, petites animations, et les anciens fichiers rangés dans le stockage : l’appli charge plus vite.']
  ]},
  {id:'2026-12-19c',date:'19 décembre 2026 (soir)',items:[
    ['sparkle','Livres aux couleurs de ton thème','Le livre, les fiches et les bons prennent les couleurs du thème choisi dans les Réglages : bandeau, encre, titres. La couverture suit aussi le thème, sauf si tu choisis une autre couleur.'],
    ['download','Word et Excel comme le PDF','Les fichiers Word et Excel ont maintenant la même présentation que le PDF : bandeau sur le côté, en-têtes de tableau foncés, une ligne sur deux colorée, totaux, numéros de page.']
  ]},
  {id:'2026-12-19b',date:'19 décembre 2026 (matin)',items:[
    ['layers','Sous-recettes à part','Quand tu regardes ou télécharges une recette (PDF, Word, Excel), chaque sous-recette a sa propre fiche, avec son procédé et la quantité à préparer.']
  ]},
  {id:'2026-12-19',date:'19 décembre 2026',items:[
    ['folder','Chapitres dans le livre','Range tes recettes par parties (« Jour 1 », « Pains spéciaux »…), avec une page intercalaire et un sommaire par partie.'],
    ['edit','Pages de texte','Écris l’introduction, les consignes ou le déroulé du stage directement dans le livre.'],
    ['calendar','Planning de fabrication','Place chaque recette dans un jour : page planning dans le livre et un bon d’économat par jour.'],
    ['search','Index et renvois','Index des ingrédients et des allergènes, et « voir p. N » à côté de chaque sous-recette.'],
    ['check','Contrôle avant le PDF','Procédé manquant, prix ou allergènes absents : la liste s’affiche avant de créer le livre.'],
    ['lock','Éditions figées','Fige une édition pour qu’elle ne change plus ; un bandeau signale les recettes modifiées depuis le dernier PDF.'],
    ['users','Livre à plusieurs','Invite des collègues à monter le même livre, chacun depuis son appareil.']
  ]},
  {id:'2026-12-18',date:'18 décembre 2026',items:[
    ['download','Télécharger depuis l’accueil','Une nouvelle carte sur l’accueil : chaque bon, livre ou recette en PDF, en Word ou en Excel, en un geste.'],
    ['download','Télécharger partout','Le même bouton sur chaque bon, recette et livre, et dans les éditeurs : PDF, Word ou Excel.'],
    ['search','Une seule recherche','Toutes les recherches de l’appli (bons, livres, partage, messages, recherche générale…) trouvent pareil : début de mot, sans accent, pluriel accepté.'],
    ['file','Word et Excel modifiables','Les fichiers Word et Excel s’ouvrent dans Word, Excel, Pages, Numbers ou Google Docs/Sheets, et se modifient librement.']
  ]},
  {id:'2026-12-17b',date:'17 décembre 2026 (soir)',items:[
    ['image','Couverture du livre','Choisis une couleur, ajoute une photo, ton logo et le nom de ta boulangerie.'],
    ['book','Fiches du livre','Complètes, « atelier » sans prix pour les stagiaires, ou deux fiches par feuille.'],
    ['users','Partager un livre','En un geste : dans un dossier de Partage ou dans une conversation.'],
    ['search','Même recherche partout','Ajouter un ingrédient à une recette se fait comme dans le bon : mêmes résultats, mêmes filtres.']
  ]},
  {id:'2026-12-17',date:'17 décembre 2026',items:[
    ['book','Livres sauvegardés','Tes livres de recettes sont maintenant enregistrés sur ton compte : tu les retrouves sur tous tes appareils.'],
    ['users','Partages protégés','Un document partagé ne peut plus disparaître tout seul : seul celui qui le retire peut le retirer.'],
    ['file','Fichiers plus rapides','Les PDF et les photos sont rangés à part sur le serveur : l’appli est plus légère et les documents s’ouvrent plus vite.'],
    ['bell','Notifications sur l’accueil','Un rappel sur l’accueil t’aide à activer les notifications de messages.']
  ]},
  {id:'2026-12-08',date:'8 décembre 2026',items:[
    ['chat','Messagerie','Plusieurs fichiers par message (photos, PDF…) et groupes privés.'],
    ['search','Recherche','La même recherche, plus précise, dans le Livre et dans le bon d’économat.'],
    ['book','Livre de recettes','Ouvert à tous avec le code 1811. Organise les pages comme tu veux et crée un bon d’économat à partir du livre.'],
    ['layers','Sous-recettes additionnées','Une même préparation utilisée dans plusieurs recettes est comptée une seule fois, avec les quantités additionnées.']
  ]}
];
var NEWS_TRY=0;
function newsSeen(){ try{ return LS.getItem('v4_news_seen')||''; }catch(e){ return ''; } }
function newsHTML(all){
  var L=all?NEWS:NEWS.slice(0,1);
  return L.map(function(n){
    return '<div class="nw-v"><div class="nw-d">'+esc(n.date)+'</div>'+n.items.map(function(it){
      return '<div class="nw-i"><span class="nw-ic">'+ic(it[0])+'</span><div><b>'+esc(it[1])+'</b><p>'+esc(it[2])+'</p></div></div>';
    }).join('')+'</div>';
  }).join('');
}
function newsOpen(all){
  var m=document.getElementById('m-news');
  if(!m){
    var d=document.createElement('div');
    d.innerHTML='<div class="ov" id="m-news"><div class="modal" style="max-width:480px"><div class="m-grip"></div><div class="m-hdr"><h3>'+ic('star')+' Quoi de neuf</h3><button type="button" class="m-x" onclick="newsClose()" aria-label="Fermer">'+ic('x')+'</button></div>'+
      '<div class="m-body" id="news-body"></div><div class="m-foot"><button type="button" class="btn btn-gold btn-full" onclick="newsClose()">C’est noté</button></div></div></div>';
    m=d.firstChild; document.body.appendChild(m);
    m.addEventListener('click',function(e){ if(e.target===m) newsClose(); });
  }
  document.getElementById('news-body').innerHTML=newsHTML(all);
  m.classList.add('show');
}
function newsClose(){ var m=document.getElementById('m-news'); if(m) m.classList.remove('show'); try{ LS.setItem('v4_news_seen',NEWS[0].id); }catch(e){} }
// une seule fois par mise à jour, pour quelqu'un qui utilisait déjà l'appli
function newsAuto(){
  try{
    if(newsSeen()>=NEWS[0].id) return;
    if(navigator.webdriver&&!window.NEWS_FORCE) return;   // tests automatiques
    var used=(typeof recipes!=='undefined'&&recipes.length)||(typeof CLOUD!=='undefined'&&CLOUD.sess);
    if(!used){ LS.setItem('v4_news_seen',NEWS[0].id); return; }
    if(typeof onbPending==='function'&&onbPending()){ if(++NEWS_TRY<200) setTimeout(newsAuto,3000); return; }
    // écran de connexion, autre page ou fenêtre ouverte : on réessaie plus tard
    if(document.documentElement.classList.contains('gated')||CUR!=='home'||document.querySelector('.ov.show')){ if(++NEWS_TRY<200) setTimeout(newsAuto,3000); return; }
    newsOpen(false);
  }catch(e){}
}

// ── bandeau « Activer les notifications » sur l'accueil ──
function hpBanHidden(){ try{ var t=Number(LS.getItem('v4_push_hban')||0); return t&&Date.now()-t<14*864e5; }catch(e){ return false; } }
function hpBanPaint(){
  var el=document.getElementById('h-pban'); if(!el) return;
  var st=typeof PUSH!=='undefined'?PUSH.st:null;
  var show=!hpBanHidden()&&typeof chReady==='function'&&chReady()&&(st==='off'||st==='ios-install');
  el.style.display=show?'':'none'; if(!show){ el.innerHTML=''; return; }
  var ios=st==='ios-install';
  el.innerHTML='<span class="ch-pb-i">'+ic('bell')+'</span><span class="ch-pb-t"><b>Active les notifications de messages</b><small>'+(ios?'Sur iPhone, ajoute d’abord l’appli à l’écran d’accueil':'Tu seras prévenu à chaque message, même appli fermée')+'</small></span>'+
    '<button type="button" class="btn btn-gold btn-sm" onclick="'+(ios?'pushSheet()':'pushEnable()')+'">'+(ios?'Comment ?':'Activer')+'</button>'+
    '<button type="button" class="ch-pb-x" aria-label="Masquer" onclick="try{LS.setItem(\'v4_push_hban\',String(Date.now()))}catch(e){};hpBanPaint()">'+ic('x')+'</button>';
}
(function(){
  var _h=renderHome;
  renderHome=function(){
    var r=_h.apply(this,arguments);
    try{
      var bk=document.getElementById('h-backup');
      if(bk&&!document.getElementById('h-pban')) bk.insertAdjacentHTML('beforebegin','<div id="h-pban" class="ch-pban h-pban" style="display:none"></div>');
      if(typeof PUSH!=='undefined'&&PUSH.st) hpBanPaint();
      else if(typeof pushRefresh==='function') pushRefresh().then(hpBanPaint,function(){});
    }catch(e){}
    return r;
  };
  if(typeof pushPaint==='function'){ var _p=pushPaint; pushPaint=function(){ var r=_p.apply(this,arguments); try{ hpBanPaint(); }catch(e){} return r; }; }
  // « Quoi de neuf » accessible depuis la cloche
  if(typeof renderNotifs==='function'){
    var _n=renderNotifs;
    renderNotifs=function(){
      var r=_n.apply(this,arguments);
      try{ var box=document.getElementById('ntf-body'); if(box) box.insertAdjacentHTML('afterbegin','<button type="button" class="nw-lnk" onclick="closeNotifs();newsOpen(true)">'+ic('star')+' Quoi de neuf dans l’appli <span>'+esc(NEWS[0].date)+'</span></button>'); }catch(e){}
      return r;
    };
  }
  setTimeout(newsAuto,2500);
})();
