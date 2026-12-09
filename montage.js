/* =========================================================
   Défilé de reels en boucle
   - les reels sont mélangés à chaque visite
   - on arrive au centre : il y a des reels à gauche et à droite
   - le défilé tourne en boucle dans les deux sens
   - le reel du centre est grand et joue ; le titre suit son univers
   ========================================================= */

const defile = document.querySelector('.defile');
const piste = document.getElementById('piste');
const points = document.getElementById('points');
const btnPrec = document.getElementById('precedent');
const btnSuiv = document.getElementById('suivant');
const btnSon = document.getElementById('son');

let sonActive = false;

/* ---------- 1. Mélange des reels ---------- */
const originaux = Array.from(piste.querySelectorAll('.reel'));
for (let i = originaux.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [originaux[i], originaux[j]] = [originaux[j], originaux[i]];
}
const N = originaux.length;

/* ---------- 2. Trois copies côte à côte pour faire la boucle ----------
   [copie gauche] [reels du milieu] [copie droite]
   On reste toujours dans la série du milieu ; quand on en sort,
   on saute discrètement au reel identique du milieu. */
piste.innerHTML = '';
const reels = [];
for (let copie = 0; copie < 3; copie++) {
    originaux.forEach((r, i) => {
        const reel = copie === 1 ? r : r.cloneNode(true);
        reel.dataset.index = i;            // position "réelle" du reel
        piste.appendChild(reel);
        reels.push(reel);
    });
}

let actuel = N;   // on démarre au début de la série du milieu

/* ---------- Titre et texte de chaque univers ---------- */
const univers = {
    culinaires: {
        titre: 'sources/reels-encre.png',
        alt: 'Reels culinaires',
        texte: "Vidéos que j'ai montées pour la créatrice de contenu @valin_food, pendant mon alternance en 2026.",
    },
    immersifs: {
        titre: 'sources/immersifs-encre.png',
        alt: 'Reels immersifs',
        texte: "Vidéos que j'ai montées pour ResetClub, une agence de voyage qui propose des retraites bien-être, pendant mon alternance en 2026.",
    },
    interviews: {
        titre: 'sources/interviews-encre.png',
        alt: 'Interviews',
        texte: "Interviews de participantes aux retraites ResetClub, que j'ai réalisées et montées pendant mon alternance en 2026.",
    },
};

const intro = document.getElementById('intro');
const introTitre = document.getElementById('intro-titre');
const introTexte = document.getElementById('intro-texte');
let universActuel = '';

Object.values(univers).forEach((u) => { new Image().src = u.titre; });

function changerUnivers(nom) {
    if (nom === universActuel || !univers[nom]) return;
    const premiereFois = universActuel === '';
    universActuel = nom;
    const appliquer = () => {
        introTitre.src = univers[nom].titre;
        introTitre.alt = univers[nom].alt;
        introTexte.textContent = univers[nom].texte;
    };
    if (premiereFois) { appliquer(); return; }   // au chargement : pas de fondu
    intro.classList.add('intro--change');
    setTimeout(() => {
        appliquer();
        intro.classList.remove('intro--change');
    }, 350);
}

/* ---------- Les petits points ---------- */
points.innerHTML = '<span></span>'.repeat(N);
const lesPoints = Array.from(points.querySelectorAll('span'));

/* ---------- Déplacement ---------- */
function centrer(animer) {
    if (!animer) piste.style.transition = 'none';
    const reel = reels[actuel];
    const centreReel = reel.offsetLeft + reel.offsetWidth / 2;
    piste.style.transform = `translateX(${defile.clientWidth / 2 - centreReel}px)`;
    if (!animer) {
        piste.offsetHeight;                 // applique tout de suite
        piste.style.transition = '';
    }
}

function mettreAJour(animerReels = true) {
    reels.forEach((r, i) => {
        const video = r.querySelector('video');
        const estActif = i === actuel;
        if (!animerReels) r.style.transition = 'none';
        r.classList.toggle('reel--actif', estActif);
        if (!animerReels) { r.offsetHeight; r.style.transition = ''; }
        if (estActif) {
            video.muted = !sonActive;
            video.play().catch(() => {});
        } else {
            video.pause();
            video.muted = true;
        }
    });
    const index = Number(reels[actuel].dataset.index);
    lesPoints.forEach((p, i) => p.classList.toggle('actif', i === index));
    changerUnivers(reels[actuel].dataset.groupe);
}

function aller(nouveau) {
    actuel = nouveau;
    centrer(true);
    mettreAJour(true);
}

// Après chaque glissement : si on est sorti de la série du milieu,
// on saute sans animation au reel identique du milieu (invisible à l'œil)
piste.addEventListener('transitionend', (e) => {
    if (e.target !== piste) return;
    if (actuel < N || actuel >= 2 * N) {
        const temps = reels[actuel].querySelector('video').currentTime;
        actuel = N + Number(reels[actuel].dataset.index);
        reels[actuel].querySelector('video').currentTime = temps;
        centrer(false);
        mettreAJour(false);
    }
});

/* ---------- Commandes ---------- */
btnPrec.addEventListener('click', () => aller(actuel - 1));
btnSuiv.addEventListener('click', () => aller(actuel + 1));

lesPoints.forEach((p, i) => p.addEventListener('click', () => aller(N + i)));

reels.forEach((r, i) => r.addEventListener('click', () => {
    if (i !== actuel) aller(i);
}));

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') aller(actuel + 1);
    if (e.key === 'ArrowLeft') aller(actuel - 1);
});

let departX = null;
defile.addEventListener('touchstart', (e) => { departX = e.touches[0].clientX; }, { passive: true });
defile.addEventListener('touchend', (e) => {
    if (departX === null) return;
    const dx = e.changedTouches[0].clientX - departX;
    if (dx < -40) aller(actuel + 1);
    if (dx > 40) aller(actuel - 1);
    departX = null;
});

btnSon.addEventListener('click', () => {
    sonActive = !sonActive;
    btnSon.textContent = sonActive ? 'son : on' : 'son : off';
    btnSon.setAttribute('aria-label', sonActive ? 'Couper le son' : 'Activer le son');
    reels[actuel].querySelector('video').muted = !sonActive;
});

window.addEventListener('resize', () => centrer(false));

/* ---------- Au chargement ---------- */
centrer(false);
mettreAJour(false);
