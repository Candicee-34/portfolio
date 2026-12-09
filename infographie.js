/* =========================================================
   Infographie : un dossier par projet,
   un clic ouvre le carrousel de ses images
   ========================================================= */

// Le contenu de chaque carrousel, dans l'ordre.
// Pour ajouter une photo ou une vidéo : mets le fichier dans
// sources/infographie/<nom du projet>/ et ajoute son nom ici.
// Pour un nouveau projet : copie un bloc ci-dessous et un <button class="dossier"> dans infographie.html.
const projets = {
    'supports-resetclub': {
        titre: 'Supports de retraites ResetClub',
        medias: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg', '06.jpg', '07.jpg'],
    },
    'packaging-vitavie': {
        titre: 'Packaging Vita Vie',
        medias: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg'],
    },
    'affiche-paella': {
        titre: 'Affiche revisitée — Fête de la Paëlla',
        // une seule « slide » qui montre les deux affiches côte à côte
        medias: [{ avant: 'avant.jpg', apres: 'apres.jpg' }],
    },
    'maison-muse': {
        titre: 'Identité visuelle — Maison Muse',
        medias: ['01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg', '06.jpg', '07.jpg',
                 '08.jpg', '09.jpg', '10.jpg', '11.jpg', '12.jpg', '13.jpg'],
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

// Taille d'une image : la plus grande possible sans dépasser 70 % de la largeur
// et 76 % de la hauteur de l'écran (moins sur téléphone)
function dimensionner(img) {
    if (!img.naturalWidth) return;
    const telephone = window.innerWidth <= 800;
    const maxL = window.innerWidth * (telephone ? 0.74 : 0.70);
    const maxH = window.innerHeight * (telephone ? 0.70 : 0.76);
    const echelle = Math.min(maxL / img.naturalWidth, maxH / img.naturalHeight);
    img.style.width = Math.round(img.naturalWidth * echelle) + 'px';
    img.style.height = Math.round(img.naturalHeight * echelle) + 'px';
    img.style.maxWidth = 'none';
    img.style.maxHeight = 'none';
}

window.addEventListener('resize', () => {
    const img = media.querySelector(':scope > img');
    if (img) dimensionner(img);
});

function afficher() {
    const fichier = atelier.medias[index];
    const chemin = `sources/infographie/${atelier.dossier}/${fichier}`;

    if (typeof fichier === 'object') {
        // comparaison avant / après
        const dossier = `sources/infographie/${atelier.dossier}/`;
        media.innerHTML = `
            <div class="comparaison">
                <figure><img src="${dossier}${fichier.avant}" alt="Affiche d'origine"><figcaption>Avant</figcaption></figure>
                <figure><img src="${dossier}${fichier.apres}" alt="Ma version"><figcaption>Après</figcaption></figure>
            </div>`;
    } else if (fichier.endsWith('.mp4')) {
        const poster = chemin.replace('.mp4', '.jpg');
        media.innerHTML = `<video src="${chemin}" poster="${poster}" autoplay muted loop playsinline controls></video>`;
    } else {
        // on fixe la taille de l'image nous-mêmes : toutes les slides ont la même taille,
        // même avant la fin du chargement (évite qu'une slide s'affiche plus petite)
        const img = new Image();
        img.alt = atelier.titre;
        img.onload = () => dimensionner(img);
        img.src = chemin;
        media.innerHTML = '';
        media.appendChild(img);
        if (img.complete) dimensionner(img);
    }

    popup.classList.toggle('popup--seul', atelier.medias.length === 1);
    btnPrec.disabled = index === 0;
    btnSuiv.disabled = index === atelier.medias.length - 1;
    points.querySelectorAll('span').forEach((p, i) => p.classList.toggle('actif', i === index));
}

function ouvrir(nom) {
    const a = projets[nom];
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
    v.addEventListener('click', () => ouvrir(v.dataset.projet));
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

// On précharge les images de chaque projet
Object.entries(projets).forEach(([nom, a]) => {
    a.medias.filter((f) => typeof f === 'string' && f.endsWith('.jpg'))
        .forEach((f) => { new Image().src = `sources/infographie/${nom}/${f}`; });
});