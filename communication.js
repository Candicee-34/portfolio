/* =========================================================
   Pile de posts Instagram en éventail
   - sans rien faire : les posts défilent tout seuls
   - on attrape le post du dessus et on le tire : il suit la souris,
     et si on le tire assez loin il s'envole vers la gauche
   - un simple clic sur le post du dessus ouvre son carrousel
   ========================================================= */

const pile = document.getElementById('pile');
let posts = Array.from(pile.querySelectorAll('.post'));
let enCours = false;

// Réglages de l'éventail
const DECALAGE_X = 7;     // décalage vers la droite entre deux posts (en %)
const ROTATION = 6;       // rotation entre deux posts (en degrés)
const VISIBLES = 6;       // nombre de posts visibles dans l'éventail
const DELAI = 3000;       // temps entre deux posts (en millisecondes)
const SEUIL = 90;         // distance (px) à tirer pour faire partir un post

function positionDe(i) {
    const rang = Math.min(i, VISIBLES - 1);
    return `translateX(${rang * DECALAGE_X}%) rotate(${rang * ROTATION}deg)`;
}

// Place chaque post à sa position dans l'éventail
function placer() {
    posts.forEach((post, i) => {
        post.style.zIndex = posts.length - i;
        post.style.transform = positionDe(i);
        post.style.opacity = i < VISIBLES ? 1 : 0;
        post.classList.toggle('post--dessus', i === 0);
    });
}

// Fait partir le post du dessus et le remet au fond
function suivant() {
    if (enCours) return;
    enCours = true;

    const dessus = posts[0];
    dessus.classList.remove('post--tenu');
    dessus.classList.add('post--sort');

    posts.push(posts.shift());
    posts.forEach((post, i) => {
        if (post === dessus) return;
        post.style.transform = positionDe(i);
        post.style.opacity = i < VISIBLES ? 1 : 0;
        post.style.zIndex = posts.length - i;
        post.classList.toggle('post--dessus', i === 0);
    });

    // Il réapparaît en fondu (avec un flou) au fond de la pile
    setTimeout(() => {
        dessus.style.transition = 'none';
        dessus.classList.remove('post--sort', 'post--dessus');
        dessus.classList.add('post--revient');
        placer();
        dessus.offsetHeight;
        dessus.style.transition = '';
        dessus.classList.remove('post--revient');
        enCours = false;
    }, 700);
}

/* ---------- Défilement automatique ---------- */
let minuteur = setInterval(suivant, DELAI);
function relancerMinuteur() {
    clearInterval(minuteur);
    minuteur = setInterval(suivant, DELAI);
}
function arreterMinuteur() { clearInterval(minuteur); }

/* ---------- Glisser le post du dessus à la souris / au doigt ---------- */
let departX = 0, departY = 0, tenu = null;

pile.addEventListener('pointerdown', (e) => {
    const post = posts[0];
    if (e.target !== post || enCours) return;
    e.preventDefault();
    tenu = post;
    departX = e.clientX;
    departY = e.clientY;
    post.setPointerCapture(e.pointerId);
    post.classList.add('post--tenu');
    arreterMinuteur();
});

pile.addEventListener('pointermove', (e) => {
    if (!tenu) return;
    const dx = e.clientX - departX;
    const dy = e.clientY - departY;
    // le post suit la souris et penche dans le sens du mouvement
    tenu.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 15}deg)`;
});

function lacher(e) {
    if (!tenu) return;
    const post = tenu;
    tenu = null;
    const distance = Math.hypot(e.clientX - departX, e.clientY - departY);
    post.classList.remove('post--tenu');

    if (distance < 6) {
        // presque pas bougé : c'est un clic → on ouvre le carrousel
        post.style.transform = positionDe(0);
        ouvrirCarrousel(post);
    } else if (Math.abs(e.clientX - departX) > SEUIL) {
        suivant();                         // tiré assez loin : il s'envole
        relancerMinuteur();
    } else {
        post.style.transform = positionDe(0); // pas assez loin : il revient
        relancerMinuteur();
    }
}
pile.addEventListener('pointerup', lacher);
pile.addEventListener('pointercancel', lacher);

placer();

/* =========================================================
   Pop-up : le carrousel complet
   ========================================================= */
const popup = document.getElementById('popup');
const slide = document.getElementById('slide');
const points = document.getElementById('points');
const btnPrec = document.getElementById('slide-prec');
const btnSuiv = document.getElementById('slide-suiv');

let carrousel = '', nbSlides = 0, slideActuelle = 0;

function afficherSlide() {
    const numero = String(slideActuelle + 1).padStart(2, '0');
    slide.src = `sources/com/${carrousel}/${numero}.jpg`;
    btnPrec.disabled = slideActuelle === 0;
    btnSuiv.disabled = slideActuelle === nbSlides - 1;
    points.querySelectorAll('span').forEach((p, i) => {
        p.classList.toggle('actif', i === slideActuelle);
    });
}

function ouvrirCarrousel(post) {
    carrousel = post.dataset.carrousel;
    nbSlides = Number(post.dataset.slides);
    slideActuelle = 0;
    slide.alt = post.alt;
    points.innerHTML = '<span></span>'.repeat(nbSlides);
    afficherSlide();
    popup.classList.add('popup--ouvert');
    popup.setAttribute('aria-hidden', 'false');
    arreterMinuteur();
}

function fermerCarrousel() {
    popup.classList.remove('popup--ouvert');
    popup.setAttribute('aria-hidden', 'true');
    relancerMinuteur();
}

function changerSlide(sens) {
    const nouvelle = slideActuelle + sens;
    if (nouvelle < 0 || nouvelle >= nbSlides) return;
    slideActuelle = nouvelle;
    afficherSlide();
}

btnPrec.addEventListener('click', () => changerSlide(-1));
btnSuiv.addEventListener('click', () => changerSlide(1));
document.getElementById('fermer').addEventListener('click', fermerCarrousel);

// clic sur le fond (hors de l'image et des flèches) : on ferme
popup.addEventListener('click', (e) => {
    if (e.target === popup) fermerCarrousel();
});

// clavier : flèches et Échap
document.addEventListener('keydown', (e) => {
    if (!popup.classList.contains('popup--ouvert')) return;
    if (e.key === 'ArrowRight') changerSlide(1);
    if (e.key === 'ArrowLeft') changerSlide(-1);
    if (e.key === 'Escape') fermerCarrousel();
});
