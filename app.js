/* =========================================================
   Objets déplaçables de la partie Projets
   - on glisse  → l'objet se déplace
   - on clique  → on va sur la page du domaine
   ========================================================= */

let plusHaut = 10; // pour que l'objet saisi passe au-dessus des autres

document.querySelectorAll('.objet').forEach((objet) => {
    let departX, departY, gaucheInitiale, hautInitial;
    let aBouge = false;

    // 1. On appuie sur l'objet
    objet.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        objet.setPointerCapture(e.pointerId);

        departX = e.clientX;
        departY = e.clientY;
        gaucheInitiale = objet.offsetLeft;
        hautInitial = objet.offsetTop;
        aBouge = false;

        plusHaut++;
        objet.style.zIndex = plusHaut;
        objet.classList.add('objet--saisi');
    });

    // 2. On bouge en restant appuyé
    objet.addEventListener('pointermove', (e) => {
        if (!objet.hasPointerCapture(e.pointerId)) return;

        const dx = e.clientX - departX;
        const dy = e.clientY - departY;

        // petit seuil : en dessous de 6 px, on considère que c'est un clic
        if (!aBouge && Math.hypot(dx, dy) < 6) return;
        aBouge = true;

        const zone = objet.parentElement;
        objet.style.left = ((gaucheInitiale + dx) / zone.clientWidth) * 100 + '%';
        objet.style.top = ((hautInitial + dy) / zone.clientHeight) * 100 + '%';
    });

    // 3. On relâche
    const relacher = (e) => {
        if (objet.hasPointerCapture(e.pointerId)) {
            objet.releasePointerCapture(e.pointerId);
        }
        objet.classList.remove('objet--saisi');
    };
    objet.addEventListener('pointerup', relacher);
    objet.addEventListener('pointercancel', relacher);

    // 4. Si on a déplacé l'objet, on n'ouvre pas la page
    objet.addEventListener('click', (e) => {
        if (aBouge) e.preventDefault();
    });
});


/* =========================================================
   HEADER STICKY : blanc sur la couverture, vieux rose ensuite
   ========================================================= */
const couverture = document.querySelector(".couverture");
const entete = document.querySelector(".entete");

function couleurHeader() {
    // le bas de la couverture est-il passé sous le header ?
    const basCouverture = couverture.getBoundingClientRect().bottom;
    const basHeader = entete.getBoundingClientRect().bottom;
    document.body.classList.toggle("header-sombre", basCouverture < basHeader);
}

window.addEventListener("scroll", couleurHeader, { passive: true });
window.addEventListener("resize", couleurHeader);
couleurHeader();