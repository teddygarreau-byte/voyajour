// Villes desservies par plusieurs aéroports : clé, nom, minutes environ jusqu'au centre (attente comprise), point d'arrivée en ville, moyen.
// Le trajet de ce point au logement est ajouté par le calcul. Temps indicatifs, à revérifier avant de partir.
const AERO={};
{const A=(v,...l)=>AERO[v]=l.map(([k,n,m,p,h])=>({k,n,m,p,h}));
A('londres',['lhr','Heathrow',50,[51.4941,-.1738],'en métro, ligne Piccadilly'],['lgw','Gatwick',45,[51.4952,-.1439],'en train jusqu’à Victoria'],['stn','Stansted',60,[51.5178,-.0823],'en train jusqu’à Liverpool Street'],['ltn','Luton',55,[51.531,-.1255],'en navette puis en train jusqu’à St Pancras'],['lcy','London City',30,[51.5133,-.0886],'en DLR jusqu’à Bank'],['sen','Southend',65,[51.5178,-.0823],'en train jusqu’à Liverpool Street']);
A('paris',['cdg','Roissy Charles-de-Gaulle',45,[48.8809,2.3553],'en RER jusqu’à la gare du Nord'],['ory','Orly',35,[48.8586,2.347],'en métro jusqu’à Châtelet'],['bva','Beauvais',90,[48.878,2.2825],'en navette']);
A('newyork',['jfk','JFK',60,[40.7527,-73.9772],'en train'],['ewr','Newark',50,[40.7506,-73.9935],'en train jusqu’à Penn Station'],['lga','LaGuardia',45,[40.7527,-73.9772],'en bus puis en métro']);
A('tokyo',['hnd','Haneda',35,[35.6556,139.757],'en train'],['nrt','Narita',75,[35.6812,139.7671],'en train']);
A('rome',['fco','Fiumicino',45,[41.9009,12.5019],'en train jusqu’à Termini'],['cia','Ciampino',50,[41.9009,12.5019],'en bus jusqu’à Termini']);
A('barcelone',['bcn','El Prat',35,[41.387,2.17],'en navette jusqu’à la place de Catalogne'],['gro','Gérone',85,[41.3947,2.1823],'en car'],['reu','Reus',100,[41.3793,2.14],'en car ou en train']);
A('w-milan',['mxp','Malpensa',65,[45.4861,9.2046],'en train jusqu’à la gare centrale'],['lin','Linate',20,[45.4665,9.1975],'en métro'],['bgy','Bergame',65,[45.4861,9.2046],'en car jusqu’à la gare centrale']);
A('w-istanbul',['ist','Istanbul Airport',75,[41.0369,28.985],'en métro ou en navette'],['saw','Sabiha Gökçen',85,[41.0369,28.985],'en métro ou en navette']);
A('w-bruxelles',['bru','Zaventem',30,[50.8455,4.3571],'en train'],['crl','Charleroi',75,[50.8358,4.3363],'en car jusqu’à la gare du Midi']);
A('w-bruges',['bru','Bruxelles Zaventem',100,[51.1972,3.2167],'en train'],['crl','Charleroi',130,[51.1972,3.2167],'en car']);
A('w-bangkok',['bkk','Suvarnabhumi',40,[13.7569,100.5349],'en train jusqu’à Phaya Thai'],['dmk','Don Mueang',45,[13.7569,100.5349],'en train ou en taxi']);
A('w-seoul',['icn','Incheon',65,[37.5547,126.9707],'en train jusqu’à la gare de Séoul'],['gmp','Gimpo',35,[37.5547,126.9707],'en métro']);
A('w-venise',['vce','Marco Polo',30,[45.4383,12.318],'en bus jusqu’à Piazzale Roma'],['tsf','Trévise',60,[45.4383,12.318],'en car jusqu’à Piazzale Roma']);
A('w-stockholm',['arn','Arlanda',35,[59.3303,18.0592],'en train'],['nyo','Skavsta',95,[59.3303,18.0592],'en car']);
A('w-oslo',['osl','Gardermoen',30,[59.911,10.7528],'en train'],['trf','Torp',120,[59.911,10.7528],'en car ou en train']);
A('w-chicago',['ord','O’Hare',55,[41.8786,-87.6318],'en métro'],['mdw','Midway',35,[41.8786,-87.6318],'en métro']);
A('w-miami',['mia','Miami International',35,[25.7743,-80.1937],'en métro ou en taxi'],['fll','Fort Lauderdale',65,[25.7743,-80.1937],'en train ou en taxi']);
A('w-sanfrancisco',['sfo','San Francisco International',40,[37.7847,-122.4074],'en BART'],['oak','Oakland',45,[37.7847,-122.4074],'en BART'],['sjc','San José',90,[37.7765,-122.3947],'en train']);
A('w-osaka',['kix','Kansai',55,[34.6646,135.5012],'en train jusqu’à Namba'],['itm','Itami',40,[34.7025,135.4959],'en car']);
A('w-kyoto',['kix','Kansai',90,[34.9858,135.7588],'en train'],['itm','Itami',65,[34.9858,135.7588],'en car']);
A('w-rio',['gig','Galeão',55,[-22.9068,-43.1729],'en taxi'],['sdu','Santos Dumont',15,[-22.9068,-43.1729],'en tramway ou en taxi']);
A('w-buenosaires',['eze','Ezeiza',60,[-34.6037,-58.3816],'en taxi ou en navette'],['aep','Aeroparque',25,[-34.6037,-58.3816],'en taxi']);
A('w-mexico',['mex','Benito Juárez',40,[19.4326,-99.1332],'en taxi ou en métro'],['nlu','Felipe Ángeles',85,[19.4326,-99.1332],'en car']);
A('w-edimbourg',['edi','Édimbourg',40,[55.952,-3.1895],'en tramway'],['gla','Glasgow',90,[55.952,-3.1895],'en car puis en train']);
A('w-florence',['flr','Florence',25,[43.7764,11.2481],'en tramway'],['psa','Pise',85,[43.7764,11.2481],'en train'],['blq','Bologne',75,[43.7764,11.2481],'en train']);
A('w-munich',['muc','Munich',50,[48.1402,11.5586],'en S-Bahn'],['fmm','Memmingen',95,[48.1402,11.5586],'en car']);
A('w-copenhague',['cph','Kastrup',25,[55.6727,12.5646],'en train ou en métro'],['mmx','Malmö',70,[55.6727,12.5646],'en car']);
A('w-vienne',['vie','Vienne',30,[48.2065,16.3847],'en train'],['bts','Bratislava',80,[48.1852,16.3763],'en car']);
A('w-cracovie',['krk','Cracovie',30,[50.0672,19.9477],'en train'],['ktw','Katowice',95,[50.0672,19.9477],'en car']);
A('w-strasbourg',['sxb','Strasbourg',20,[48.5852,7.7345],'en train'],['bsl','Bâle-Mulhouse',100,[48.5852,7.7345],'en navette puis en train']);
A('w-amalfi',['nap','Naples',105,[40.634,14.6027],'en car ou en taxi'],['qsr','Salerne',60,[40.634,14.6027],'en car ou en taxi']);
A('w-grenade',['grx','Grenade',45,[37.1765,-3.5979],'en car'],['agp','Malaga',120,[37.1765,-3.5979],'en car'])}
const aeros=city=>AERO[String(city||'').split('~')[0]]||[],aero=(city,k)=>aeros(city).find(a=>a.k===k);
// Minutes de porte à porte entre l'aéroport choisi et l'endroit où l'on dort (premier logement à l'aller, dernier au retour)
function versAero(city,f,log,sens){const a=f[sens==='a'?'arrM':'depM']==='avion'&&aero(city,f[sens==='a'?'aA':'aD']);if(!a||!VILLES[city])return 0;const av=C;C=VILLES[city];const l=(log||[]).filter(x=>x.p),x=sens==='a'?l.find(y=>!y.du):l.at(-1),m=x?travel(a.p,x.p,f).m:15;C=av;return Math.round((a.m+m)/5)*5}
