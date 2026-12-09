/* =========================================================
   Carnet de voyage : on tourne les pages avec les flèches
   ========================================================= */

// Liste des doubles pages, dans l'ordre.
// Pour ajouter une page : mets l'image dans sources/carnet/ et ajoute son nom ici.
const pages = [
    'p01.webp', 'p02.webp', 'p03.webp', 'p04.webp', 'p05.webp', 'p06.webp',
    'p07.webp', 'p08.webp', 'p09.webp', 'p10.webp', 'p11.webp', 'p12.webp',
];
const dossier = 'sources/carnet/';

const imagePage = document.getElementById('page-actuelle');
const compteur = document.getElementById('compteur');
const boutonPrecedent = document.getElementById('precedent');
const boutonSuivant = document.getElementById('suivant');

let pageActuelle = 0;

// On précharge toutes les pages pour que ça tourne sans attente
pages.forEach((nom) => { new Image().src = dossier + nom; });

function mettreAJour() {
    const numero = String(pageActuelle + 1).padStart(2, '0');
    const total = String(pages.length).padStart(2, '0');
    compteur.textContent = `${numero} / ${total}`;
    boutonPrecedent.disabled = pageActuelle === 0;
    boutonSuivant.disabled = pageActuelle === pages.length - 1;
}

function tournerPage(sens) {
    const nouvelle = pageActuelle + sens;
    if (nouvelle < 0 || nouvelle >= pages.length) return;

    // On change la page d'un coup, sans transition
    imagePage.src = dossier + pages[nouvelle];

    pageActuelle = nouvelle;
    mettreAJour();
}

boutonPrecedent.addEventListener('click', () => tournerPage(-1));
boutonSuivant.addEventListener('click', () => tournerPage(1));

// Bonus : les flèches du clavier marchent aussi
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') tournerPage(1);
    if (e.key === 'ArrowLeft') tournerPage(-1);
});

mettreAJour();