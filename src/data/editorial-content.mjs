const published = '2026-08-13';
const publishedLabel = '13 août 2026';

export const editorialPosts = [
  {
    path: '/blog/visiter-tanger-en-3-jours',
    title: 'Visiter Tanger en 3 jours : itinéraire pratique entre médina et océan',
    shortTitle: 'Visiter Tanger en 3 jours',
    description: 'Un itinéraire équilibré pour découvrir la médina de Tanger, le cap Spartel, les grottes d’Hercule et les environs sans perdre de temps.',
    excerpt: 'Trois journées pour alterner ruelles de la médina, panoramas du détroit et escapade sur la côte atlantique, avec des conseils de déplacement concrets.',
    category: 'Itinéraire',
    readingTime: '8 min de lecture',
    published,
    publishedLabel,
    featured: true,
    sections: [
      {
        id: 'avant-de-partir',
        title: 'Avant de partir : construire un séjour réaliste',
        paragraphs: [
          'Tanger se découvre mieux en regroupant les visites par zone. Le centre historique se parcourt à pied, tandis que le cap Spartel, les grottes d’Hercule et certaines plages sont plus simples à rejoindre avec un véhicule ou un transport réservé. Cette organisation évite les allers-retours et laisse du temps pour s’arrêter sans courir.',
          'Gardez une marge dans le programme : la circulation, le stationnement et la météo sur le littoral peuvent modifier le rythme d’une journée. Un bon itinéraire fixe deux ou trois priorités, puis conserve le reste comme options.'
        ],
        bullets: [
          'Choisir un hébergement permettant de rejoindre facilement le centre ou les grands axes.',
          'Télécharger une carte hors connexion avant les excursions.',
          'Vérifier les horaires des sites et les conditions de circulation le jour du départ.',
          'Prévoir de bonnes chaussures pour les ruelles en pente de la médina.'
        ]
      },
      {
        id: 'jour-1',
        title: 'Jour 1 : médina, Kasbah et Grand Socco',
        paragraphs: [
          'Commencez par le Grand Socco, point de transition naturel entre la ville moderne et la médina. Poursuivez à pied dans les ruelles, sans chercher à suivre chaque virage au mètre près : une partie du plaisir consiste à observer les portes, les petits commerces et les points de vue qui apparaissent au détour d’un passage.',
          'Montez ensuite vers la Kasbah. Prenez le temps d’admirer la ville, le détroit et les façades blanchies à la chaux avant de redescendre vers le Petit Socco. Cette première journée ne nécessite généralement pas de voiture : marcher permet d’éviter la recherche de stationnement et de mieux sentir l’échelle du quartier.'
        ]
      },
      {
        id: 'jour-2',
        title: 'Jour 2 : cap Spartel, grottes d’Hercule et côte atlantique',
        paragraphs: [
          [
            'Consacrez la deuxième journée à l’ouest de Tanger. Le ',
            { label: 'site officiel de l’Office National Marocain du Tourisme', href: 'https://www.visitmorocco.com/fr/voyage/tanger/nature', external: true },
            ' présente le cap Spartel et les grottes d’Hercule parmi les grands paysages naturels des environs. Partez assez tôt pour profiter des points de vue avant les heures les plus fréquentées.'
          ],
          'Après le cap, poursuivez vers la côte atlantique et choisissez une plage selon la saison et les conditions du jour. Ne surchargez pas cette étape : deux arrêts bien choisis valent mieux qu’une succession de haltes rapides. Pour le retour, gardez du temps afin d’admirer la lumière de fin d’après-midi.'
        ]
      },
      {
        id: 'jour-3',
        title: 'Jour 3 : Asilah, Tétouan ou une journée plus douce à Tanger',
        paragraphs: [
          'Le troisième jour dépend de votre énergie. Asilah convient à une promenade côtière et à une médina plus compacte. Tétouan offre une autre ambiance urbaine et patrimoniale. Si vous préférez ralentir, restez à Tanger pour découvrir la corniche, les jardins et les quartiers modernes.',
          'Évitez de combiner Asilah et Tétouan dans la même journée : les directions et les temps de trajet réduiraient fortement le temps disponible sur place. Une seule excursion, bien préparée, produit une expérience plus agréable.'
        ]
      },
      {
        id: 'choisir-deplacement',
        title: 'Choisir son moyen de déplacement',
        paragraphs: [
          'Pour la médina et le centre, la marche et les petits taxis sont souvent les solutions les plus simples. Une voiture devient surtout intéressante pour le cap Spartel, les plages et les excursions hors de Tanger. Avant de réserver, comparez le prix total, la caution, l’assurance, le kilométrage et les modalités de restitution.',
          [
            'Si vous souhaitez comparer une agence locale avant le séjour, l’offre de ',
            { label: 'location voiture tanger', href: 'https://nassohcar.com/', external: true, rel: 'nofollow external' },
            ' de Nassoh Car détaille notamment les lieux de prise en charge et les principales conditions. Demandez toujours une confirmation écrite correspondant précisément à vos dates et à votre véhicule.'
          ]
        ]
      },
      {
        id: 'checklist',
        title: 'La checklist qui évite les mauvaises surprises',
        paragraphs: [
          'La veille de chaque excursion, vérifiez le niveau de carburant, l’adresse du stationnement prévu, la météo et l’autonomie de votre téléphone. Photographiez l’état du véhicule au départ et conservez les coordonnées utiles hors connexion.',
          [
            'Pour approfondir la préparation, consultez notre ',
            { label: 'checklist de location de voiture au Maroc', href: '/blog/louer-voiture-maroc-checklist' },
            ' ainsi que nos conseils pour ',
            { label: 'conduire sereinement pendant un road trip', href: '/blog/conduire-au-maroc-conseils-securite' },
            '.'
          ]
        ]
      }
    ],
    sources: [
      { label: 'Office National Marocain du Tourisme — Tanger', href: 'https://www.visitmorocco.com/fr/voyage/tanger' },
      { label: 'Office National Marocain du Tourisme — Nature à Tanger', href: 'https://www.visitmorocco.com/fr/voyage/tanger/nature' }
    ],
    related: ['/blog/tanger-chefchaouen-road-trip', '/blog/tanger-avec-ou-sans-voiture']
  },
  {
    path: '/blog/tanger-chefchaouen-road-trip',
    title: 'De Tanger à Chefchaouen en voiture : préparer une excursion sans stress',
    shortTitle: 'De Tanger à Chefchaouen en voiture',
    description: 'Distance, organisation, pauses et stationnement : les bons réflexes pour préparer une journée de Tanger à Chefchaouen.',
    excerpt: 'Comment organiser l’aller-retour vers la ville bleue, choisir son horaire et conserver assez de temps pour profiter de la médina.',
    category: 'Road trip',
    readingTime: '7 min de lecture',
    published,
    publishedLabel,
    featured: true,
    sections: [
      {
        id: 'distance',
        title: 'Une excursion possible, à condition de partir tôt',
        paragraphs: [
          [
            'L’Office National Marocain du Tourisme indique environ 112 kilomètres et un peu plus de deux heures entre Tanger et Chefchaouen. Consultez sa ',
            { label: 'présentation officielle de Chefchaouen', href: 'https://www.visitmorocco.com/fr/voyage/chefchaouen', external: true },
            ' pour préparer les visites qui comptent vraiment pour vous.'
          ],
          'Ces durées restent indicatives. La circulation, la météo et les pauses peuvent rallonger le trajet. Pour une excursion à la journée, un départ matinal permet d’arriver avant le cœur de l’affluence et de conserver une marge confortable pour le retour.'
        ]
      },
      {
        id: 'preparation',
        title: 'Préparer la route la veille',
        paragraphs: [
          'Enregistrez l’itinéraire hors connexion et identifiez un stationnement à l’extérieur de la médina. Vérifiez également le carburant, les pneus et les documents du véhicule. Une bouteille d’eau, une couche supplémentaire et une batterie externe sont utiles, car la température peut varier entre Tanger, la route et les reliefs du Rif.'
        ],
        bullets: [
          'Partir avec un téléphone chargé et une carte disponible hors connexion.',
          'Éviter de fixer une heure de retour trop serrée.',
          'Faire une pause si la concentration diminue, même sur un trajet relativement court.',
          'Ne jamais laisser d’objets visibles dans une voiture stationnée.'
        ]
      },
      {
        id: 'sur-place',
        title: 'À Chefchaouen : laisser la voiture et marcher',
        paragraphs: [
          'La médina se découvre à pied. Une fois stationné, dirigez-vous vers la place Outa El Hammam, puis explorez les ruelles avec un rythme tranquille. La Kasbah, les ateliers et les points de vue suffisent à remplir plusieurs heures sans multiplier les déplacements.',
          'Respectez la vie quotidienne des habitants : demandez avant de photographier une personne, limitez le bruit dans les passages résidentiels et privilégiez les commerces locaux. Chefchaouen n’est pas seulement un décor ; c’est une ville habitée.'
        ]
      },
      {
        id: 'programme',
        title: 'Un programme simple pour la journée',
        paragraphs: [
          'Prévoyez l’arrivée en matinée, une promenade dans la médina, un déjeuner sans horaire trop rigide, puis un dernier point de vue avant de reprendre la route. Si vous souhaitez randonner autour d’Akchour ou dans le parc de Talassemtane, consacrez plutôt une journée distincte ou passez une nuit sur place.',
          'Au retour, réduisez l’allure si la lumière baisse ou si la chaussée est humide. Le meilleur horaire est celui qui vous permet de conduire reposé, pas celui qui maximise chaque minute sur place.'
        ]
      },
      {
        id: 'alternative',
        title: 'Et si vous ne voulez pas conduire ?',
        paragraphs: [
          'Une excursion organisée ou un transfert avec chauffeur peut convenir si personne ne souhaite conduire ou si vous ne voulez pas gérer le stationnement. Comparez alors la durée réellement passée à Chefchaouen, les points de prise en charge et les conditions d’annulation.',
          [
            'Pour décider selon l’ensemble de votre séjour, lisez aussi notre comparaison ',
            { label: 'Tanger avec ou sans voiture', href: '/blog/tanger-avec-ou-sans-voiture' },
            '.'
          ]
        ]
      }
    ],
    sources: [
      { label: 'Office National Marocain du Tourisme — Chefchaouen', href: 'https://www.visitmorocco.com/fr/voyage/chefchaouen' },
      { label: 'Office National Marocain du Tourisme — Médina de Chefchaouen', href: 'https://www.visitmorocco.com/en/travel/chefchaouen/medina' }
    ],
    related: ['/blog/visiter-tanger-en-3-jours', '/blog/conduire-au-maroc-conseils-securite']
  },
  {
    path: '/blog/louer-voiture-maroc-checklist',
    title: 'Louer une voiture au Maroc : la checklist à vérifier avant de signer',
    shortTitle: 'Location de voiture : la checklist',
    description: 'Documents, caution, assurance, état des lieux et restitution : les points à confirmer avant toute location de voiture au Maroc.',
    excerpt: 'Les questions essentielles à poser avant de payer : prix final, caution, assurance, carburant, kilométrage et état du véhicule.',
    category: 'Conseils',
    readingTime: '7 min de lecture',
    published,
    publishedLabel,
    featured: true,
    sections: [
      {
        id: 'prix-total',
        title: '1. Demander le prix total, pas seulement le tarif journalier',
        paragraphs: [
          'Un tarif par jour ne suffit pas pour comparer deux offres. Demandez un récapitulatif écrit comprenant la durée exacte, les frais de prise en charge ou de retour, les options, les taxes éventuelles et les conditions de modification. La devise et le moyen de paiement doivent également être clairs.',
          'Si un élément reste vague, faites-le préciser avant de verser un acompte. Une réservation fiable permet de comprendre ce qui est inclus sans avoir à interpréter une publicité.'
        ]
      },
      {
        id: 'documents',
        title: '2. Confirmer les documents et les conditions du conducteur',
        paragraphs: [
          'Demandez à l’agence quels documents elle exige pour votre situation : permis valide, pièce d’identité ou passeport et moyen de paiement. Pour un permis délivré à l’étranger, vérifiez avant le voyage si une traduction ou un permis international est nécessaire.',
          'Confirmez aussi l’âge minimum, l’ancienneté de permis demandée et les conditions applicables à un conducteur supplémentaire. Ces règles peuvent varier selon l’agence et la catégorie du véhicule.'
        ]
      },
      {
        id: 'caution-assurance',
        title: '3. Comprendre la caution, la franchise et l’assurance',
        paragraphs: [
          'La caution est une somme bloquée ou déposée ; la franchise correspond au montant pouvant rester à votre charge en cas de dommage couvert. Ce ne sont pas la même chose. Demandez le montant, le mode de dépôt, le délai de restitution et les situations pouvant entraîner une retenue.',
          'Lisez les exclusions de l’assurance : pneus, vitres, bas de caisse, erreur de carburant, perte de clé ou conduite sur une voie non autorisée peuvent suivre des règles particulières. Conservez une copie du contrat et du constat de départ.'
        ]
      },
      {
        id: 'etat-des-lieux',
        title: '4. Faire un état des lieux précis',
        paragraphs: [
          'Photographiez chaque côté du véhicule, les jantes, le pare-brise, le kilométrage et le niveau de carburant. Réalisez ces images dans un endroit suffisamment éclairé et signalez immédiatement toute différence avec la fiche remise par l’agence.',
          'Testez les feux, la climatisation, les essuie-glaces et la présence des équipements annoncés. Dix minutes consacrées au départ peuvent éviter une discussion difficile au retour.'
        ]
      },
      {
        id: 'usage-retour',
        title: '5. Vérifier le kilométrage, le carburant et la restitution',
        paragraphs: [
          'Demandez si le kilométrage est limité, quelle politique de carburant s’applique et où le véhicule doit être rendu. Pour un retour à l’aéroport, au port ou en dehors des horaires habituels, obtenez un point de rendez-vous et un numéro joignable.',
          'Au retour, faites contrôler la voiture en votre présence si possible. Photographiez à nouveau le véhicule, le tableau de bord et l’emplacement de restitution, puis conservez le reçu final jusqu’au remboursement complet de la caution.'
        ]
      },
      {
        id: 'avant-route',
        title: '6. Préparer le premier trajet',
        paragraphs: [
          [
            'Avant de quitter l’agence, familiarisez-vous avec les commandes et réglez l’itinéraire. Consultez ensuite nos ',
            { label: 'conseils de sécurité pour conduire au Maroc', href: '/blog/conduire-au-maroc-conseils-securite' },
            ' et prévoyez une première étape courte si vous arrivez après un long voyage.'
          ]
        ],
        bullets: [
          'Contrat et coordonnées d’assistance enregistrés sur le téléphone.',
          'Photos de départ datées et lisibles.',
          'Politique de carburant et lieu de retour confirmés.',
          'Montant et délai de restitution de la caution compris.',
          'Itinéraire initial préparé avant de démarrer.'
        ]
      }
    ],
    sources: [
      { label: 'NARSA — Conseils de sécurité routière', href: 'https://www.narsa-securiteroutiere.ma/fr/' }
    ],
    related: ['/blog/conduire-au-maroc-conseils-securite', '/blog/tanger-avec-ou-sans-voiture']
  },
  {
    path: '/blog/conduire-au-maroc-conseils-securite',
    title: 'Conduire au Maroc : conseils simples pour un road trip plus serein',
    shortTitle: 'Conduire au Maroc sereinement',
    description: 'Préparation, fatigue, distances et conduite sur autoroute : des réflexes simples pour voyager plus sereinement au Maroc.',
    excerpt: 'Un guide pratique axé sur l’anticipation, les pauses, la météo et les bonnes habitudes à conserver sur route comme en ville.',
    category: 'Sécurité',
    readingTime: '6 min de lecture',
    published,
    publishedLabel,
    featured: false,
    sections: [
      {
        id: 'avant-demarrer',
        title: 'Préparer le trajet avant de démarrer',
        paragraphs: [
          'Réglez la navigation, le siège et les rétroviseurs avant de quitter votre stationnement. Gardez les documents du véhicule accessibles et vérifiez que votre téléphone dispose de suffisamment de batterie. Sur un trajet inconnu, identifiez à l’avance les grandes étapes plutôt que de dépendre de chaque instruction de l’écran.',
          'Consultez la météo et l’état général du trafic. En cas de pluie, de brouillard ou de vent fort, réduisez vos ambitions pour la journée et prévoyez davantage de temps.'
        ]
      },
      {
        id: 'conduite-defensive',
        title: 'Adopter une conduite défensive',
        paragraphs: [
          'Respectez la signalisation, augmentez la distance de sécurité et évitez les changements de file tardifs. En ville, observez attentivement les piétons, les deux-roues, les taxis et les véhicules qui peuvent s’arrêter rapidement.',
          'Sur une route secondaire, ne dépassez que si la visibilité est complète et si vous disposez d’une marge importante. Arriver quelques minutes plus tard reste toujours préférable à une manœuvre incertaine.'
        ]
      },
      {
        id: 'autoroute',
        title: 'Sur autoroute : rester prévisible',
        paragraphs: [
          [
            'La ',
            { label: 'NARSA rappelle les bonnes pratiques de conduite sur autoroute', href: 'https://www.narsa-securiteroutiere.ma/fr/les-bonnes-pratiques-de-conduite-sur-lautoroute/', external: true },
            ' : vigilance, respect des distances et comportement responsable. Signalez tôt vos changements de direction et ne restez pas inutilement sur une voie de dépassement.'
          ],
          [
            'Lors des périodes chargées, consultez aussi les informations de la ',
            { label: 'Société Nationale des Autoroutes du Maroc', href: 'https://www.adm.co.ma/fr/', external: true },
            '. Ses conseils de voyage peuvent aider à anticiper les axes fréquentés et à choisir une heure de départ plus confortable.'
          ]
        ]
      },
      {
        id: 'fatigue',
        title: 'Traiter la fatigue comme un vrai signal d’arrêt',
        paragraphs: [
          'Une arrivée en avion, une nuit courte ou une longue journée de visite diminuent la concentration. Dès les premiers signes de fatigue, arrêtez-vous dans un endroit sûr. Ouvrir la fenêtre ou augmenter le volume de la musique ne remplace pas une pause.',
          'Alternez les conducteurs lorsqu’ils sont tous deux autorisés par le contrat. Prévoyez des étapes raisonnables et renoncez à une visite si elle impose un retour tardif dans de mauvaises conditions.'
        ]
      },
      {
        id: 'incident',
        title: 'Savoir quoi faire en cas de problème',
        paragraphs: [
          'Avant le départ, demandez à l’agence la procédure à suivre en cas de panne, de crevaison ou d’accident. Enregistrez le numéro d’assistance et gardez une copie du contrat. Si un incident survient, sécurisez la zone sans vous exposer, puis suivez les consignes des services compétents et du loueur.',
          [
            'Ces réflexes complètent notre ',
            { label: 'checklist à vérifier avant une location', href: '/blog/louer-voiture-maroc-checklist' },
            '.'
          ]
        ]
      }
    ],
    sources: [
      { label: 'NARSA — Bonnes pratiques sur autoroute', href: 'https://www.narsa-securiteroutiere.ma/fr/les-bonnes-pratiques-de-conduite-sur-lautoroute/' },
      { label: 'Autoroutes du Maroc — Informations voyageurs', href: 'https://www.adm.co.ma/fr/' }
    ],
    related: ['/blog/louer-voiture-maroc-checklist', '/blog/tanger-chefchaouen-road-trip']
  },
  {
    path: '/blog/tanger-avec-ou-sans-voiture',
    title: 'Tanger avec ou sans voiture : choisir selon son programme',
    shortTitle: 'Tanger avec ou sans voiture ?',
    description: 'Médina, plages, cap Spartel et excursions : quand une voiture est utile à Tanger et quand les transports locaux suffisent.',
    excerpt: 'La bonne réponse dépend moins de la durée du séjour que des lieux visités, du stationnement et du nombre d’excursions prévues.',
    category: 'Mobilité',
    readingTime: '6 min de lecture',
    published,
    publishedLabel,
    featured: false,
    sections: [
      {
        id: 'sans-voiture',
        title: 'Sans voiture : idéal pour le centre et la médina',
        paragraphs: [
          'Si votre séjour se concentre sur la médina, la Kasbah, le Grand Socco et la corniche, marcher et utiliser ponctuellement un taxi peuvent suffire. Vous évitez ainsi le stationnement, les rues inconnues et la responsabilité d’un véhicule pendant les journées entièrement urbaines.',
          'Cette option convient aussi aux séjours courts avec un programme simple. Choisissez alors un hébergement bien placé et estimez le coût de chaque transfert avant l’arrivée.'
        ]
      },
      {
        id: 'avec-voiture',
        title: 'Avec une voiture : plus de liberté pour les environs',
        paragraphs: [
          'Un véhicule devient utile si vous prévoyez plusieurs sorties vers le cap Spartel, les plages atlantiques, Asilah, Tétouan ou Chefchaouen. Il permet de choisir son horaire, de transporter facilement les bagages et de modifier une étape en fonction de la météo.',
          'Cette liberté a toutefois un coût : location, carburant, péages éventuels et stationnement. Ajoutez aussi le temps nécessaire à la prise en charge, à l’état des lieux et à la restitution.'
        ]
      },
      {
        id: 'solution-hybride',
        title: 'La solution hybride est souvent la plus équilibrée',
        paragraphs: [
          'Pour beaucoup de voyageurs, le meilleur compromis consiste à passer les premiers jours sans voiture, puis à louer uniquement pour les excursions. Vous profitez du centre à pied et ne payez le véhicule que lorsqu’il apporte une vraie valeur.',
          'Vérifiez néanmoins que la prise en charge et le retour s’intègrent bien au programme. Une économie sur le nombre de jours peut disparaître si les horaires imposent plusieurs transferts supplémentaires.'
        ]
      },
      {
        id: 'decider',
        title: 'Quatre questions pour décider rapidement',
        paragraphs: [
          'Listez vos étapes avant de réserver. Si plusieurs réponses ci-dessous indiquent un besoin de flexibilité, la voiture mérite d’être comparée aux autres options. Sinon, conservez un séjour plus léger sans véhicule.'
        ],
        bullets: [
          'Combien de journées complètes se déroulent hors de Tanger ?',
          'Votre hébergement dispose-t-il d’une solution de stationnement claire ?',
          'Voyagez-vous avec des enfants, beaucoup de bagages ou une personne à mobilité réduite ?',
          'Tous les conducteurs prévus se sentent-ils à l’aise sur des routes inconnues ?'
        ]
      },
      {
        id: 'exemples',
        title: 'Deux exemples de programme',
        paragraphs: [
          [
            'Pour trois jours centrés sur Tanger, suivez notre ',
            { label: 'itinéraire médina et océan', href: '/blog/visiter-tanger-en-3-jours' },
            ' et ne louez un véhicule que pour la journée du cap Spartel si nécessaire.'
          ],
          [
            'Pour cinq à sept jours incluant Chefchaouen et Tétouan, une voiture sur plusieurs journées peut simplifier le parcours. Préparez alors l’excursion avec notre guide ',
            { label: 'de Tanger à Chefchaouen', href: '/blog/tanger-chefchaouen-road-trip' },
            '.'
          ]
        ]
      }
    ],
    sources: [
      { label: 'Office National Marocain du Tourisme — Tanger', href: 'https://www.visitmorocco.com/fr/voyage/tanger' }
    ],
    related: ['/blog/visiter-tanger-en-3-jours', '/blog/louer-voiture-maroc-checklist']
  }
];

export const editorialContent = Object.fromEntries(
  editorialPosts.map((post) => [post.path, post])
);

editorialContent['/blog'] = {
  title: 'Guides mobilité et escapades au Maroc',
  description: 'Des itinéraires concrets et des conseils vérifiés pour préparer vos déplacements à Tanger et dans le nord du Maroc.',
  posts: editorialPosts
};
