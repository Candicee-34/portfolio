/* =========================================================
   Ateliers : une vignette par atelier,
   un clic ouvre le carrousel de ses photos et vidéos
   ========================================================= */

// Le contenu de chaque carrousel, dans l'ordre.
// Pour ajouter une photo ou une vidéo : mets le fichier dans
// sources/ateliers/<nom de l'atelier>/ et ajoute son nom ici.
const ateliers = {
    'journaling': {
        titre: 'Atelier journaling',
        medias: ['01.jpg', '02.mp4'],
    },
    'lettre': {
        titre: 'Lettre à la moi du futur',
        medias: ['01.jpg', '02.jpg', '03.mp4'],
    },
    'vision-board': {
        titre: 'Vision board',
        medias: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.mp4'],
    },
};

const popup = document.getElementById('popup');
const popupTitre = document.getElementById('popup-titre');
const media = document.getElementById('media');
const points = document.getElementById('points');
const btnPrec = document.getElementById('slide-prec');
const btnSuiv = document.getElementById('slide-suiv');

let atelier = null;
let index = 0;

function afficher() {
    const fichier = atelier.medias[index];
    const chemin = `sources/ateliers/${atelier.dossier}/${fichier}`;

    if (fichier.endsWith('.mp4')) {
        const poster = chemin.replace('.mp4', '.jpg');
        media.innerHTML = `<video src="${chemin}" poster="${poster}" autoplay muted loop playsinline controls></video>`;
    } else {
        media.innerHTML = `<img src="${chemin}" alt="${atelier.titre}">`;
    }

    btnPrec.disabled = index === 0;
    btnSuiv.disabled = index === atelier.medias.length - 1;
    points.querySelectorAll('span').forEach((p, i) => p.classList.toggle('actif', i === index));
}

function ouvrir(nom) {
    const a = ateliers[nom];
    if (!a || a.medias.length === 0) return;      // pas encore de photos
    atelier = { ...a, dossier: nom };
    index = 0;
    popupTitre.textContent = a.titre;
    points.innerHTML = '<span></span>'.repeat(a.medias.length);
    afficher();
    popup.classList.add('popup--ouvert');
    popup.setAttribute('aria-hidden', 'false');
}

function fermer() {
    popup.classList.remove('popup--ouvert');
    popup.setAttribute('aria-hidden', 'true');
    media.innerHTML = '';                          // arrête la vidéo
}

function changer(sens) {
    const nouveau = index + sens;
    if (!atelier || nouveau < 0 || nouveau >= atelier.medias.length) return;
    index = nouveau;
    afficher();
}

document.querySelectorAll('.dossier').forEach((v) => {
    v.addEventListener('click', () => ouvrir(v.dataset.atelier));
});

btnPrec.addEventListener('click', () => changer(-1));
btnSuiv.addEventListener('click', () => changer(1));
document.getElementById('fermer').addEventListener('click', fermer);
popup.addEventListener('click', (e) => { if (e.target === popup) fermer(); });

document.addEventListener('keydown', (e) => {
    if (!popup.classList.contains('popup--ouvert')) return;
    if (e.key === 'ArrowRight') changer(1);
    if (e.key === 'ArrowLeft') changer(-1);
    if (e.key === 'Escape') fermer();
});

// On précharge les photos de chaque atelier
Object.entries(ateliers).forEach(([nom, a]) => {
    a.medias.filter((f) => f.endsWith('.jpg'))
        .forEach((f) => { new Image().src = `sources/ateliers/${nom}/${f}`; });
});
