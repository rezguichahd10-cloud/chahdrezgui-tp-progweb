/* =========================================================
   CV / Portfolio — interactivité
   1. Mode sombre / clair (mémorisé dans le localStorage)
   2. Bouton « retour en haut »
   3. Barres de compétences animées
   4. Validation du formulaire de contact
   ========================================================= */

/* ---------------------------------------------------------
   1. MODE SOMBRE / CLAIR
   --------------------------------------------------------- */
const boutonTheme = document.getElementById("boutonTheme");
const texteTheme = document.getElementById("texteTheme");
const racine = document.documentElement; // la balise <html>

// Applique un thème ("clair" ou "sombre") et met à jour le bouton
function appliquerTheme(theme) {
    if (theme === "sombre") {
        racine.setAttribute("data-theme", "dark");
        texteTheme.textContent = "Mode clair";
        boutonTheme.setAttribute("aria-pressed", "true");
    } else {
        racine.removeAttribute("data-theme");
        texteTheme.textContent = "Mode sombre";
        boutonTheme.setAttribute("aria-pressed", "false");
    }
}

// Au chargement : thème mémorisé, sinon préférence du système
let themeInitial = "clair";
try {
    const memorise = localStorage.getItem("theme");
    if (memorise) {
        themeInitial = memorise;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        themeInitial = "sombre";
    }
} catch (erreur) {
    // localStorage peut être bloqué (navigation privée) : on garde le thème clair
}
appliquerTheme(themeInitial);

boutonTheme.addEventListener("click", function () {
    const nouveau = racine.getAttribute("data-theme") === "dark" ? "clair" : "sombre";
    appliquerTheme(nouveau);
    try {
        localStorage.setItem("theme", nouveau);
    } catch (erreur) {
        // pas grave : le choix ne sera simplement pas mémorisé
    }
});

/* ---------------------------------------------------------
   2. BOUTON RETOUR EN HAUT
   --------------------------------------------------------- */
const boutonHaut = document.getElementById("boutonHaut");

// Le bouton apparaît après 300 px de défilement
window.addEventListener("scroll", function () {
    boutonHaut.classList.toggle("visible", window.scrollY > 300);
});

boutonHaut.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------------------------------------------------------
   3. BARRES DE COMPÉTENCES ANIMÉES
   Chaque barre a un attribut data-niveau (ex. 80). Quand la
   section devient visible, on donne à la barre sa largeur finale :
   la transition CSS fait le reste.
   --------------------------------------------------------- */
const barres = document.querySelectorAll(".barre__remplie");
const sectionCompetences = document.getElementById("competences");

function remplirBarres() {
    for (let i = 0; i < barres.length; i++) {
        barres[i].style.width = barres[i].dataset.niveau + "%";
    }
}

if ("IntersectionObserver" in window) {
    const observateur = new IntersectionObserver(function (entrees, obs) {
        if (entrees[0].isIntersecting) {
            remplirBarres();
            obs.disconnect(); // l'animation ne se joue qu'une fois
        }
    }, { threshold: 0.3 });
    observateur.observe(sectionCompetences);
} else {
    remplirBarres(); // vieux navigateurs : affichage direct
}

/* ---------------------------------------------------------
   4. FORMULAIRE DE CONTACT
   --------------------------------------------------------- */
const formulaire = document.getElementById("formContact");
const champNom = document.getElementById("nom");
const champEmail = document.getElementById("email");
const champMessage = document.getElementById("message");
const messageConfirmation = document.getElementById("confirmation");

function marquerErreur(champ, idErreur, message) {
    document.getElementById(idErreur).textContent = message;
    champ.classList.add("invalide");
    champ.classList.remove("valide");
    return false;
}

function marquerValide(champ, idErreur) {
    document.getElementById(idErreur).textContent = "";
    champ.classList.remove("invalide");
    champ.classList.add("valide");
    return true;
}

// Nom : au moins 3 caractères, sans chiffres
function verifierNom() {
    const nom = champNom.value.trim();
    if (nom === "") {
        return marquerErreur(champNom, "erreurNom", "Veuillez saisir votre nom.");
    }
    if (nom.length < 3) {
        return marquerErreur(champNom, "erreurNom", "Le nom doit contenir au moins 3 caractères.");
    }
    if (/[0-9]/.test(nom)) {
        return marquerErreur(champNom, "erreurNom", "Le nom ne doit pas contenir de chiffres.");
    }
    return marquerValide(champNom, "erreurNom");
}

// E-mail : un seul @, du texte avant, et un point après le @
function verifierEmail() {
    const email = champEmail.value.trim();
    const arobase = email.indexOf("@");
    const dernierPoint = email.lastIndexOf(".");

    if (email === "") {
        return marquerErreur(champEmail, "erreurEmail", "Veuillez saisir votre adresse e-mail.");
    }
    if (arobase < 1 || email.indexOf("@", arobase + 1) !== -1 ||
        dernierPoint < arobase + 2 || dernierPoint === email.length - 1 ||
        email.indexOf(" ") !== -1) {
        return marquerErreur(champEmail, "erreurEmail", "Adresse invalide (exemple : nom@site.com).");
    }
    return marquerValide(champEmail, "erreurEmail");
}

// Message : entre 10 et 500 caractères
function verifierMessage() {
    const longueur = champMessage.value.trim().length;
    if (longueur < 10) {
        return marquerErreur(champMessage, "erreurMessage", "Le message doit contenir au moins 10 caractères.");
    }
    if (longueur > 500) {
        return marquerErreur(champMessage, "erreurMessage", "Le message est trop long (500 caractères maximum).");
    }
    return marquerValide(champMessage, "erreurMessage");
}

function validerFormulaire(event) {
    event.preventDefault(); // empêche le rechargement de la page

    // "&" et non "&&" : toutes les vérifications s'exécutent, donc toutes les erreurs s'affichent
    const ok = verifierNom() & verifierEmail() & verifierMessage();

    if (ok) {
        messageConfirmation.textContent = "Merci " + champNom.value.trim() +
            ", votre message est valide ! (Site statique : aucun envoi réel n'est effectué.)";
        formulaire.reset();
        champNom.classList.remove("valide");
        champEmail.classList.remove("valide");
        champMessage.classList.remove("valide");
    } else {
        messageConfirmation.textContent = "";
    }
}

formulaire.addEventListener("submit", validerFormulaire);
champNom.addEventListener("blur", verifierNom);
champEmail.addEventListener("blur", verifierEmail);
champMessage.addEventListener("blur", verifierMessage);
