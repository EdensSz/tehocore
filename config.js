/* =====================================================================
   TehoCore — RÉGLAGES DU SITE (le seul fichier à modifier au quotidien)
   Après modification : renvoie ce fichier sur ton hébergement, c'est tout.
   ===================================================================== */
window.TEHOCORE = {

  /* Adresse publique du site (sans / final) */
  siteUrl: 'https://www.tehocore.com',

  /* ---------- Les 3 formules ----------
     price / compare : prix en euros (compare = prix barré, laisse null pour ne pas en afficher)
     stripeLink      : lien de paiement Stripe de la formule (https://buy.stripe.com/...)
     stock           : stock RÉEL restant (nombre) ou null pour ne rien afficher            */
  variants: [
    { name: 'TehoCore-vyö',                           price: 69,  compare: 129, image: 'img/paketti-1.png', stripeLink: 'https://buy.stripe.com/fZu14neCf7dwdFH2FT1gs02', stock: null },
    { name: 'Täydellinen setti (vyö + käsivarret)',   price: 99,  compare: 189, image: 'img/paketti-2.png', stripeLink: 'https://buy.stripe.com/28E9AT9hV7dw3133JX1gs01', stock: null },
    { name: 'Ultra-setti (vyö + käsivarret + jalat)', price: 149, compare: 289, image: 'img/paketti-3.png', stripeLink: 'https://buy.stripe.com/28E7sLbq39lE1WZbcp1gs00', stock: null }
  ],
  defaultVariant: 2,          // formule pré-sélectionnée sur la page produit (1, 2 ou 3)
  defaultVariantHome: 1,      // formule pré-sélectionnée sur l'accueil

  /* ---------- Offre en cours (bandeau du haut + compte à rebours) ---------- */
  offer: {
    title: '⚡ Joulutarjous',
    subtitle: '–40 % jouluun asti',
    badgeTop: '–40 %',          // pastille ronde du hero
    badgeBottom: 'Joulu',
    end: '2026-12-24T23:59:00+02:00'   // heure de Finlande. À cette date le bandeau disparaît.
  },

  /* Encart « Kysyntä on kovaa » : stock de départ de l'opération (sert au % vendu,
     calculé avec les stocks ci-dessus). 0 = barre masquée, seul le compte à rebours reste. */
  demandInitial: 0,

  /* Délais affichés dans la frise (jours ouvrés) */
  shipDays: 1,
  deliverDays: 5,

  /* ---------- Note et avis (uniquement de VRAIS avis clients) ---------- */
  rating: { value: '4,8', count: 2847 },
  reviews: [
    { name: 'Antti M.', stars: 5, title: 'Vatsalihakset erottuvat vihdoin', text: 'Teen 15 minuutin treenin joka ilta töiden jälkeen. Kolmen viikon kohdalla vyötärö oli kaventunut ja vatsalihakset tuntuivat huomattavasti kovemmilta.', photo: 'img/tuote-3.jpg' },
    { name: 'Sami L.', stars: 5, title: 'Loistava lisä salitreenin rinnalle', text: 'Käytän Ultra-settiä kolme kertaa viikossa. Supistukset menevät todella syvälle lihakseen, eikä geelityynyjä tarvitse ostella jatkuvasti.', photo: 'img/tuote-4.jpg' },
    { name: 'Pekka H.', stars: 5, title: 'Kauluspaidat istuvat taas mukavasti', text: 'Istumatyön takia vatsan seutu oli päässyt pehmenemään. 30 päivän jälkeen turvotus on poissa ja ryhti on parantunut selvästi.', photo: 'img/tuote-5.jpg' },
    { name: 'Jukka K.', stars: 5, title: 'Helppokäyttöinen ja tehokas kotioloissa', text: 'Ei enää tekosyitä ajanpuutteesta. Vyö päälle ruoanlaiton tai työpäivän lomassa, ja treeni hoituu itsestään.', photo: 'img/tuote-6.jpg' }
  ],

  /* ---------- « Mitatut tulokset » ---------- */
  results: {
    items: [
      { value: '94 %', text: 'tunsi vatsalihasten työskentelevän jo ensimmäisellä kerralla.' },
      { value: '87 %', text: 'näki tuloksia alle 3 viikossa säännöllisellä käytöllä.' },
      { value: '96 %', text: 'suosittelee TehoCorea läheisilleen.' }
    ],
    source: 'Asiakaskysely, TehoCore-asiakkaat.'
  },

  /* ---------- Photos de la page produit (uniquement les 17 images demandées) ---------- */
  gallery: [
    'img/tarina-1.jpg',
    'img/galleria-02.jpg', 'img/galleria-03.jpg', 'img/galleria-04.jpg', 'img/galleria-05.jpg',
    'img/galleria-06.jpg', 'img/galleria-07.jpg', 'img/galleria-08.jpg', 'img/galleria-09.jpg',
    'img/galleria-10.jpg', 'img/galleria-11.jpg', 'img/galleria-12.jpg', 'img/galleria-13.jpg',
    'img/galleria-14.jpg', 'img/galleria-15.jpg', 'img/galleria-16.jpg', 'img/galleria-17.jpg'
  ],

  /* ---------- Bulles vidéo (format vertical 9:16) ---------- */
  stories: [
    { video: 'video/story-1.mp4', thumb: 'img/story-1.jpg', label: '21 päivän esittely' },
    { video: 'video/story-2.mp4', thumb: 'img/story-2.jpg', label: 'Jaron kokemus' },
    { video: 'video/story-3.mp4', thumb: 'img/story-3.jpg', label: 'Mikko R. palaute' },
    { video: 'video/story-4.mp4', thumb: 'img/story-4.jpg', label: 'Antti V. palaute' },
    { video: 'video/story-5.mp4', thumb: 'img/story-5.jpg', label: 'Tomi L. palaute' }
  ],

  /* ---------- Entreprise (sans divulgation d'identité personnelle) ---------- */
  company: {
    name: 'TehoCore',
    businessId: '',
    address: 'www.tehocore.com',
    email: 'contact@tehocore.com',
    phone: '',
    vatNote: 'Hinnat ilmoitetaan euroina ja ne ovat lopullisia.'
  },

  /* ---------- Réseaux sociaux (laisser vide pour masquer) ---------- */
  social: { facebook: '', instagram: '', tiktok: '' },

  /* ---------- Google Ads / Analytics ---------- */
  googleTagId: ''
};