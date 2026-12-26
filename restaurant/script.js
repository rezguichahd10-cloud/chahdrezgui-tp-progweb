/* =========================================================
   Le Jasmin — interactivité
   1. Menu hamburger (mobile)
   2. Validation du formulaire de réservation
   ========================================================= */

/* ---------------------------------------------------------
   1. MENU HAMBURGER
   --------------------------------------------------------- */
const boutonMenu = document.getElementById("boutonMenu");
const menu = document.getElementById("menuPrincipal");
const liensMenu = menu.getElementsByTagName("a");

// Ouvre ou ferme le menu et met à jour aria-expanded (accessibilité)
function basculerMenu() {
    const estOuvert = menu.classList.toggle("ouvert");
    boutonMenu.setAttribute("aria-expanded", estOuvert);
}

function fermerMenu() {
    menu.classList.remove("ouvert");
    boutonMenu.setAttribute("aria-expanded", "false");
}

boutonMenu.addEventListener("click", basculerMenu);

// Un clic sur un lien referme le menu
for (let i = 0; i < liensMenu.length; i++) {
    liensMenu[i].addEventListener("click", fermerMenu);
}

// La touche Échap referme aussi le menu
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        fermerMenu();
    }
});

/* ---------------------------------------------------------
   2. FORMULAIRE DE RÉSERVATION
   --------------------------------------------------------- */
const formulaire = document.getElementById("formReservation");
const champNom = document.getElementById("nom");
const champDate = document.getElementById("date");
const champPersonnes = document.getElementById("personnes");
const messageConfirmation = document.getElementById("confirmation");

// Date du jour au format AAAA-MM-JJ (celui du champ <input type="date">)
function dateDuJour() {
    const maintenant = new Date();
    const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
    const jour = String(maintenant.getDate()).padStart(2, "0");
    return maintenant.getFullYear() + "-" + mois + "-" + jour;
}

// Empêche de choisir une date passée dans le calendrier
champDate.min = dateDuJour();

// Affiche un message d'erreur et colore le champ en rouge
function marquerErreur(champ, idErreur, message) {
    document.getElementById(idErreur).textContent = message;
    champ.classList.add("invalide");
    champ.classList.remove("valide");
    return false;
}

// Efface l'erreur et colore le champ en vert
function marquerValide(champ, idErreur) {
    document.getElementById(idErreur).textContent = "";
    champ.classList.remove("invalide");
    champ.classList.add("valide");
    return true;
}

// Nom : au moins 3 caractères, lettres, espaces, tirets et apostrophes uniquement
function verifierNom() {
    const nom = champNom.value.trim();
    const motif = /^[A-Za-zÀ-ÿ' -]+$/;

    if (nom === "") {
        return marquerErreur(champNom, "erreurNom", "Veuillez saisir votre nom.");
    }
    if (nom.length < 3) {
        return marquerErreur(champNom, "erreurNom", "Le nom doit contenir au moins 3 caractères.");
    }
    if (!motif.test(nom)) {
        return marquerErreur(champNom, "erreurNom", "Le nom ne doit contenir que des lettres.");
    }
    return marquerValide(champNom, "erreurNom");
}

// Date : remplie et pas dans le passé (la comparaison de textes AAAA-MM-JJ fonctionne)
function verifierDate() {
    const date = champDate.value;

    if (date === "") {
        return marquerErreur(champDate, "erreurDate", "Veuillez choisir une date.");
    }
    if (date < dateDuJour()) {
        return marquerErreur(champDate, "erreurDate", "Cette date est déjà passée.");
    }
    return marquerValide(champDate, "erreurDate");
}

// Nombre de personnes : entier entre 1 et 12
function verifierPersonnes() {
    const texte = champPersonnes.value.trim();
    const nombre = Number(texte);

    if (texte === "") {
        return marquerErreur(champPersonnes, "erreurPersonnes", "Indiquez le nombre de personnes.");
    }
    if (isNaN(nombre) || !Number.isInteger(nombre)) {
        return marquerErreur(champPersonnes, "erreurPersonnes", "Saisissez un nombre entier.");
    }
    if (nombre < 1 || nombre > 12) {
        return marquerErreur(champPersonnes, "erreurPersonnes", "Nous acceptons de 1 à 12 personnes (au-delà, appelez-nous).");
    }
    return marquerValide(champPersonnes, "erreurPersonnes");
}

// Met en forme la date pour la confirmation, ex. "samedi 19 décembre 2026"
function dateLisible(dateISO) {
    const morceaux = dateISO.split("-");
    const date = new Date(morceaux[0], morceaux[1] - 1, morceaux[2]);
    return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function validerFormulaire(event) {
    event.preventDefault();

    // "&" (et non "&&") : on exécute toutes les vérifications pour afficher toutes les erreurs
    const ok = verifierNom() & verifierDate() & verifierPersonnes();

    if (ok) {
        const personnes = Number(champPersonnes.value);
        messageConfirmation.textContent = "Merci " + champNom.value.trim() + " ! Table réservée pour " +
            personnes + (personnes > 1 ? " personnes" : " personne") + " le " + dateLisible(champDate.value) + ".";
        formulaire.reset();
        // Après reset, on retire les couleurs de validation
        champNom.classList.remove("valide");
        champDate.classList.remove("valide");
        champPersonnes.classList.remove("valide");
    } else {
        messageConfirmation.textContent = "";
    }
}

formulaire.addEventListener("submit", validerFormulaire);

// Vérification dès que l'utilisateur quitte un champ
champNom.addEventListener("blur", verifierNom);
champDate.addEventListener("change", verifierDate);
champPersonnes.addEventListener("blur", verifierPersonnes);

