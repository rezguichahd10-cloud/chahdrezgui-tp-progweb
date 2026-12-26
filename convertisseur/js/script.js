/* =========================================================
   Convertisseur d'unités et de devises
   Notions utilisées : const / let, objets, fonctions,
   getElementById, querySelectorAll, addEventListener,
   textContent, createElement, isNaN, Math.
   ========================================================= */

/* ---------------------------------------------------------
   1. Données : une catégorie = un objet qui contient ses unités.
   Pour longueur, masse et devise, chaque unité a un "facteur" :
   valeur en unité de base = valeur saisie × facteur.
   --------------------------------------------------------- */
const CATEGORIES = {
    longueur: {
        base: "m",
        unites: {
            mm: { nom: "Millimètre (mm)", facteur: 0.001 },
            cm: { nom: "Centimètre (cm)", facteur: 0.01 },
            m: { nom: "Mètre (m)", facteur: 1 },
            km: { nom: "Kilomètre (km)", facteur: 1000 },
            in: { nom: "Pouce (in)", facteur: 0.0254 },
            ft: { nom: "Pied (ft)", facteur: 0.3048 },
            mi: { nom: "Mile (mi)", facteur: 1609.344 }
        },
        defaut: ["km", "m"]
    },
    masse: {
        base: "kg",
        unites: {
            mg: { nom: "Milligramme (mg)", facteur: 0.000001 },
            g: { nom: "Gramme (g)", facteur: 0.001 },
            kg: { nom: "Kilogramme (kg)", facteur: 1 },
            t: { nom: "Tonne (t)", facteur: 1000 },
            lb: { nom: "Livre (lb)", facteur: 0.45359237 },
            oz: { nom: "Once (oz)", facteur: 0.0283495231 }
        },
        defaut: ["kg", "lb"]
    },
    temperature: {
        // Pas de facteur ici : la conversion n'est pas proportionnelle.
        unites: {
            C: { nom: "Celsius (°C)" },
            F: { nom: "Fahrenheit (°F)" },
            K: { nom: "Kelvin (K)" }
        },
        defaut: ["C", "F"]
    },
    devise: {
        base: "TND",
        // Taux indicatifs : valeur de 1 unité exprimée en dinars (TND).
        // À modifier ici pour mettre les taux à jour.
        unites: {
            TND: { nom: "Dinar tunisien (TND)", facteur: 1 },
            EUR: { nom: "Euro (EUR)", facteur: 3.4 },
            USD: { nom: "Dollar américain (USD)", facteur: 3.1 },
            GBP: { nom: "Livre sterling (GBP)", facteur: 4.0 }
        },
        defaut: ["EUR", "TND"]
    }
};

/* ---------------------------------------------------------
   2. Accès aux éléments de la page
   --------------------------------------------------------- */
const formulaire = document.getElementById("formConversion");
const champValeur = document.getElementById("valeur");
const listeDepart = document.getElementById("uniteDepart");
const listeArrivee = document.getElementById("uniteArrivee");
const boutonInverser = document.getElementById("boutonInverser");
const boutonsCategories = document.querySelectorAll(".categorie");
const zoneErreur = document.getElementById("erreur");
const zoneResultat = document.getElementById("resultat");
const zoneDetail = document.getElementById("detail");
const zoneNote = document.getElementById("noteTaux");

// Catégorie actuellement sélectionnée
let categorieActive = "longueur";

/* ---------------------------------------------------------
   3. Fonctions utilitaires
   --------------------------------------------------------- */

// Remplit une liste déroulante avec les unités de la catégorie active
function remplirListe(liste, unites) {
    liste.innerHTML = "";
    for (const code in unites) {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = unites[code].nom;
        liste.appendChild(option);
    }
}

// Arrondit et met en forme un nombre à la française (ex. 12 345,6789)
function formater(nombre) {
    // Évite l'écriture 0 pour de très petits résultats non nuls
    const abs = Math.abs(nombre);
    const decimales = abs !== 0 && abs < 0.001 ? 8 : 4;
    return nombre.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
}

// Lit la valeur saisie. Retourne un nombre, ou null si elle est invalide
// (et affiche alors le message d'erreur correspondant).
function lireValeur() {
    const texte = champValeur.value.trim().replace(",", ".");

    if (texte === "") {
        afficherErreur("Veuillez saisir une valeur.", false);
        return null;
    }
    // Number("12abc") donne NaN, contrairement à parseFloat qui l'accepterait
    const nombre = Number(texte);
    if (isNaN(nombre)) {
        afficherErreur("« " + champValeur.value.trim() + " » n'est pas un nombre valide.", true);
        return null;
    }
    // Règles de cohérence physique
    if (categorieActive === "temperature") {
        const enCelsius = versCelsius(nombre, listeDepart.value);
        if (enCelsius < -273.15) {
            afficherErreur("Température impossible : en dessous du zéro absolu.", true);
            return null;
        }
    } else if (nombre < 0) {
        afficherErreur("La valeur ne peut pas être négative pour cette catégorie.", true);
        return null;
    }
    return nombre;
}

function afficherErreur(message, champEnErreur) {
    zoneErreur.textContent = message;
    if (champEnErreur) {
        champValeur.classList.add("invalide");
    }
    // Un champ simplement vide n'est pas entouré en rouge : l'utilisateur n'a pas encore commencé.
}

function effacerErreur() {
    zoneErreur.textContent = "";
    champValeur.classList.remove("invalide");
}

/* ---------------------------------------------------------
   4. Logique de conversion
   --------------------------------------------------------- */
function versCelsius(valeur, unite) {
    if (unite === "F") {
        return (valeur - 32) * 5 / 9;
    }
    if (unite === "K") {
        return valeur - 273.15;
    }
    return valeur;
}

function depuisCelsius(valeur, unite) {
    if (unite === "F") {
        return valeur * 9 / 5 + 32;
    }
    if (unite === "K") {
        return valeur + 273.15;
    }
    return valeur;
}

function convertir(valeur, depart, arrivee) {
    if (categorieActive === "temperature") {
        return depuisCelsius(versCelsius(valeur, depart), arrivee);
    }
    const unites = CATEGORIES[categorieActive].unites;
    const enBase = valeur * unites[depart].facteur;
    return enBase / unites[arrivee].facteur;
}

// Fonction principale : lit, vérifie, convertit puis affiche
function mettreAJourResultat() {
    effacerErreur();
    const valeur = lireValeur();

    if (valeur === null) {
        zoneResultat.textContent = "—";
        zoneDetail.textContent = "Saisissez une valeur pour commencer.";
        return;
    }

    const depart = listeDepart.value;
    const arrivee = listeArrivee.value;
    const resultat = convertir(valeur, depart, arrivee);

    zoneResultat.textContent = formater(resultat) + " " + symbole(arrivee);
    zoneDetail.textContent = formater(valeur) + " " + symbole(depart) +
        " = " + formater(resultat) + " " + symbole(arrivee);
}

// Récupère le symbole entre parenthèses du nom, ex. "Mètre (m)" -> "m"
function symbole(code) {
    const nom = CATEGORIES[categorieActive].unites[code].nom;
    const debut = nom.indexOf("(");
    return debut === -1 ? code : nom.substring(debut + 1, nom.length - 1);
}

/* ---------------------------------------------------------
   5. Changement de catégorie
   --------------------------------------------------------- */
function choisirCategorie(nom) {
    categorieActive = nom;
    const categorie = CATEGORIES[nom];

    // Mise à jour de l'aspect des boutons
    for (let i = 0; i < boutonsCategories.length; i++) {
        const bouton = boutonsCategories[i];
        const estActif = bouton.dataset.categorie === nom;
        bouton.classList.toggle("actif", estActif);
        bouton.setAttribute("aria-pressed", estActif);
    }

    // Nouvelles unités dans les deux listes
    remplirListe(listeDepart, categorie.unites);
    remplirListe(listeArrivee, categorie.unites);
    listeDepart.value = categorie.defaut[0];
    listeArrivee.value = categorie.defaut[1];

    // Note sur les taux pour les devises
    zoneNote.textContent = nom === "devise"
        ? "Taux indicatifs et fixes, définis dans l'objet CATEGORIES du fichier script.js."
        : "";

    mettreAJourResultat();
}

/* ---------------------------------------------------------
   6. Inversion des unités
   --------------------------------------------------------- */
function inverserUnites() {
    const temporaire = listeDepart.value;
    listeDepart.value = listeArrivee.value;
    listeArrivee.value = temporaire;
    mettreAJourResultat();
}

/* ---------------------------------------------------------
   7. Événements
   --------------------------------------------------------- */
for (let i = 0; i < boutonsCategories.length; i++) {
    boutonsCategories[i].addEventListener("click", function () {
        choisirCategorie(boutonsCategories[i].dataset.categorie);
    });
}

champValeur.addEventListener("input", mettreAJourResultat);
listeDepart.addEventListener("change", mettreAJourResultat);
listeArrivee.addEventListener("change", mettreAJourResultat);
boutonInverser.addEventListener("click", inverserUnites);

// Touche Entrée : on empêche le rechargement de la page
formulaire.addEventListener("submit", function (event) {
    event.preventDefault();
    mettreAJourResultat();
});

/* ---------------------------------------------------------
   8. Initialisation
   --------------------------------------------------------- */
choisirCategorie("longueur");
