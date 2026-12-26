/* =========================================================
   To-Do List
   Fonctions : ajouter, terminer, supprimer, modifier,
   filtrer, compter, sauvegarder dans le localStorage.
   Notions utilisées : tableaux et objets, createElement,
   appendChild, addEventListener, localStorage, JSON.
   ========================================================= */

/* ---------------------------------------------------------
   1. Accès aux éléments et état de l'application
   --------------------------------------------------------- */
const formAjout = document.getElementById("formAjout");
const champTache = document.getElementById("champTache");
const zoneErreur = document.getElementById("erreurAjout");
const listeTaches = document.getElementById("listeTaches");
const compteur = document.getElementById("compteur");
const messageVide = document.getElementById("messageVide");
const boutonNettoyer = document.getElementById("boutonNettoyer");
const boutonsFiltres = document.querySelectorAll(".filtre");
const zoneDate = document.getElementById("dateDuJour");

const CLE_STOCKAGE = "todo-taches"; // nom de la clé dans le localStorage

// Chaque tâche est un objet : { id: 1, texte: "Réviser", terminee: false }
let taches = [];
let filtreActif = "toutes"; // "toutes", "actives" ou "terminees"
let idEnEdition = null;     // id de la tâche en cours de modification (ou null)
let idNouvelle = null;      // id de la tâche qui vient d'être ajoutée (pour l'animation)

/* ---------------------------------------------------------
   2. Sauvegarde et chargement (localStorage)
   --------------------------------------------------------- */
function sauvegarder() {
    try {
        // Le localStorage ne stocke que du texte : on convertit le tableau en JSON
        localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
    } catch (erreur) {
        // Stockage bloqué (navigation privée) : l'application marche, sans mémoire
    }
}

function charger() {
    try {
        const texte = localStorage.getItem(CLE_STOCKAGE);
        if (texte !== null) {
            const donnees = JSON.parse(texte);
            if (Array.isArray(donnees)) {
                taches = donnees;
            }
        }
    } catch (erreur) {
        taches = []; // données illisibles : on repart de zéro
    }
}

/* ---------------------------------------------------------
   3. Actions sur les tâches
   --------------------------------------------------------- */
function afficherErreur(message) {
    zoneErreur.textContent = message;
    champTache.classList.toggle("invalide", message !== "");
}

// Nouvel identifiant = plus grand id existant + 1
function nouvelId() {
    let max = 0;
    for (let i = 0; i < taches.length; i++) {
        if (taches[i].id > max) {
            max = taches[i].id;
        }
    }
    return max + 1;
}

function ajouterTache(event) {
    event.preventDefault(); // empêche le rechargement de la page

    const texte = champTache.value.trim();
    if (texte === "") {
        afficherErreur("Écrivez une tâche avant de l'ajouter.");
        champTache.focus();
        return;
    }

    afficherErreur("");
    idNouvelle = nouvelId();
    taches.push({ id: idNouvelle, texte: texte, terminee: false });
    champTache.value = "";
    champTache.focus();
    sauvegarder();
    afficher();
}

function basculerTache(id) {
    for (let i = 0; i < taches.length; i++) {
        if (taches[i].id === id) {
            taches[i].terminee = !taches[i].terminee;
        }
    }
    sauvegarder();
    afficher();
}

function supprimerTache(id) {
    // filter() garde toutes les tâches sauf celle qu'on supprime
    taches = taches.filter(function (tache) {
        return tache.id !== id;
    });
    sauvegarder();
    afficher();
}

function effacerTerminees() {
    taches = taches.filter(function (tache) {
        return !tache.terminee;
    });
    sauvegarder();
    afficher();
}

// Enregistre le nouveau texte d'une tâche modifiée
function validerModification(id, nouveauTexte) {
    const texte = nouveauTexte.trim();
    if (texte !== "") { // un texte vide annule la modification
        for (let i = 0; i < taches.length; i++) {
            if (taches[i].id === id) {
                taches[i].texte = texte;
            }
        }
        sauvegarder();
    }
    idEnEdition = null;
    afficher();
}

function annulerModification() {
    idEnEdition = null;
    afficher();
}

/* ---------------------------------------------------------
   4. Affichage
   --------------------------------------------------------- */

// Retourne les tâches qui correspondent au filtre choisi
function tachesVisibles() {
    return taches.filter(function (tache) {
        if (filtreActif === "actives") {
            return !tache.terminee;
        }
        if (filtreActif === "terminees") {
            return tache.terminee;
        }
        return true;
    });
}

// Crée un bouton d'action (modifier / supprimer)
function creerBoutonAction(symbole, etiquette, classeSupplementaire, action) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "tache__action " + classeSupplementaire;
    bouton.textContent = symbole;
    bouton.setAttribute("aria-label", etiquette);
    bouton.addEventListener("click", action);
    return bouton;
}

// Crée le <li> d'une tâche
function creerElementTache(tache) {
    const li = document.createElement("li");
    li.className = "tache" + (tache.terminee ? " terminee" : "") + (tache.id === idNouvelle ? " nouvelle" : "");

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.className = "tache__case";
    caseACocher.checked = tache.terminee;
    caseACocher.setAttribute("aria-label", "Marquer « " + tache.texte + " » comme terminée");
    caseACocher.addEventListener("change", function () {
        basculerTache(tache.id);
    });
    li.appendChild(caseACocher);

    if (idEnEdition === tache.id) {
        // Mode modification : un champ texte remplace le libellé
        const champ = document.createElement("input");
        champ.type = "text";
        champ.className = "tache__champ";
        champ.value = tache.texte;
        champ.maxLength = 100;
        champ.setAttribute("aria-label", "Modifier la tâche");

        champ.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                validerModification(tache.id, champ.value);
            } else if (event.key === "Escape") {
                annulerModification();
            }
        });
        // Quitter le champ enregistre aussi (sauf si la modification est déjà terminée)
        champ.addEventListener("blur", function () {
            if (idEnEdition === tache.id) {
                validerModification(tache.id, champ.value);
            }
        });
        li.appendChild(champ);
        // Le focus est donné après l'insertion dans la page (voir afficher)
        li.dataset.focus = "oui";
    } else {
        const texte = document.createElement("span");
        texte.className = "tache__texte";
        texte.textContent = tache.texte; // textContent : le texte saisi ne peut pas injecter de HTML
        li.appendChild(texte);

        li.appendChild(creerBoutonAction("✎", "Modifier « " + tache.texte + " »", "tache__action--modifier", function () {
            idEnEdition = tache.id;
            afficher();
        }));
        li.appendChild(creerBoutonAction("✕", "Supprimer « " + tache.texte + " »", "tache__action--supprimer", function () {
            supprimerTache(tache.id);
        }));
    }
    return li;
}

// Met à jour le compteur : « 3 tâches restantes »
function mettreAJourCompteur() {
    let restantes = 0;
    for (let i = 0; i < taches.length; i++) {
        if (!taches[i].terminee) {
            restantes++;
        }
    }
    if (restantes === 0) {
        compteur.textContent = "Aucune tâche restante";
    } else if (restantes === 1) {
        compteur.textContent = "1 tâche restante";
    } else {
        compteur.textContent = restantes + " tâches restantes";
    }
}

// Fonction principale : reconstruit toute la liste à l'écran
function afficher() {
    listeTaches.innerHTML = "";
    const visibles = tachesVisibles();

    for (let i = 0; i < visibles.length; i++) {
        listeTaches.appendChild(creerElementTache(visibles[i]));
    }

    // Donne le focus au champ de modification, s'il y en a un
    const enEdition = listeTaches.querySelector("li[data-focus] .tache__champ");
    if (enEdition) {
        enEdition.focus();
        // Curseur placé à la fin du texte existant
        enEdition.setSelectionRange(enEdition.value.length, enEdition.value.length);
    }

    // Message quand il n'y a rien à montrer
    if (visibles.length === 0) {
        if (taches.length === 0) {
            messageVide.textContent = "Rien à faire pour l'instant. Ajoutez votre première tâche !";
        } else if (filtreActif === "actives") {
            messageVide.textContent = "Bravo, toutes vos tâches sont terminées.";
        } else {
            messageVide.textContent = "Aucune tâche terminée pour l'instant.";
        }
    } else {
        messageVide.textContent = "";
    }

    // Le bouton « Effacer les terminées » n'apparaît que s'il y en a
    boutonNettoyer.hidden = !taches.some(function (tache) {
        return tache.terminee;
    });

    idNouvelle = null; // l'animation ne se joue qu'une fois
    mettreAJourCompteur();
}

/* ---------------------------------------------------------
   5. Filtres
   --------------------------------------------------------- */
function choisirFiltre(nom) {
    filtreActif = nom;
    for (let i = 0; i < boutonsFiltres.length; i++) {
        const estActif = boutonsFiltres[i].dataset.filtre === nom;
        boutonsFiltres[i].classList.toggle("actif", estActif);
        boutonsFiltres[i].setAttribute("aria-pressed", estActif);
    }
    idEnEdition = null;
    afficher();
}

/* ---------------------------------------------------------
   6. Événements
   --------------------------------------------------------- */
formAjout.addEventListener("submit", ajouterTache); // couvre le bouton ET la touche Entrée
champTache.addEventListener("input", function () {
    afficherErreur(""); // l'erreur disparaît dès qu'on se remet à écrire
});
boutonNettoyer.addEventListener("click", effacerTerminees);

for (let i = 0; i < boutonsFiltres.length; i++) {
    boutonsFiltres[i].addEventListener("click", function () {
        choisirFiltre(boutonsFiltres[i].dataset.filtre);
    });
}

/* ---------------------------------------------------------
   7. Initialisation
   --------------------------------------------------------- */
zoneDate.textContent = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long"
});
charger();
afficher();
