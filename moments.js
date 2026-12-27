// Le bon moment pour chaque lieu dont le texte donne un conseil d'heure. Le moteur cale la visite dessus, la page l'affiche.
// tot : dès l'ouverture. matin : avant midi. aprem : l'après-midi. fin : en fin de journée. couchant : au coucher du soleil.
// soir : du coucher du soleil à la nuit. nuit : une fois la nuit tombée. bord : tôt ou tard, jamais au milieu de la journée.
const MOMENTS={};
for(const[m,l]of Object.entries({
tot:'tower abbey neals li-tram ma-youssef ma-bahia ma-bacha to-tsukiji w-bali-1 w-bali-2 w-bali-sentier-de-campuhan w-bangkok-1 w-bangkok-wat-benchamabophit w-chicago-2 w-lecaire-1 w-prague-1 w-rio-1 w-santorin-sentier-de-fira-a-oia w-seville-3 w-stockholm-1 w-strasbourg-2',
matin:'holland ro-campo w-amsterdam-4 w-athenes-marche-aux-puces-de-monast w-bordeaux-marche-des-capucins w-bordeaux-quais-et-marche-des-chartr w-bruges-tour-en-barque-sur-les-can w-bruxelles-marche-aux-puces-du-jeu-de w-budapest-2 w-dubai-mosquee-de-jumeirah w-florence-marche-central-et-san-lore w-grenade-2 w-hanoi-3 w-malte-grotte-bleue w-marseille-1 w-nice-3 w-prague-marche-de-naplavka w-sanfrancisco-ferry-building w-valence-quartier-de-ruzafa',
aprem:'w-copenhague-1',
fin:'ba-sagrada w-amalfi-3 w-dublin-6 w-dubrovnik-kayak-autour-des-remparts w-florence-basilique-san-miniato-al-m w-madrid-5 w-malte-2 w-milan-1',
couchant:'eye li-graca ma-jemaa to-skytree to-sky w-bangkok-bar-sur-un-toit w-bruxelles-7 w-dubai-1 w-grenade-mirador-de-san-nicolas w-lecaire-parc-al-azhar w-oslo-3 w-porto-jardin-du-morro-et-serra-d w-rio-2 w-rio-4 w-santorin-1 w-santorin-phare-d-akrotiri w-seville-4 w-valence-1',
soir:'chinatown pa-eiffel to-odaiba to-tour w-bangkok-5 w-bruxelles-1 w-budapest-4 w-copenhague-2 w-milan-colonnes-et-basilique-san w-nice-5 w-seoul-6 w-seville-alameda-de-hercules w-singapour-2 w-vienne-8',
nuit:'lights south ny-times pa-croisiere ro-forums w-athenes-bars-sur-les-toits-face-a w-amalfi-verre-au-dessus-de-la-plag w-bruges-quai-du-rosaire w-budapest-croisiere-de-nuit-sur-le-d w-cracovie-1 w-dubai-fontaines-de-dubai w-dubai-soiree-sur-la-marina-et-jb w-edimbourg-grassmarket-le-soir w-florence-glace-et-pont-santa-trinit w-grenade-alhambra-de-nuit w-kyoto-yasaka-et-gion-la-nuit w-lecaire-son-et-lumiere-aux-pyramid w-malte-verre-au-bord-de-l-eau-a-b w-montreal-quartier-des-spectacles w-porto-bar-sur-les-toits-de-gaia w-sanfrancisco-baie-de-nuit-depuis-l-emba',
bord:'ro-pierre ro-trevi w-berlin-1 w-bruges-2 w-budapest-3 w-miami-2'}))for(const id of l.split(' '))MOMENTS[id]=m;
