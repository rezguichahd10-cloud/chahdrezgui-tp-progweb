/* ==========================================================
   Pierre – Feuille – Ciseaux
   Tout le code JavaScript du projet
   ========================================================== */

// ---------- Constantes du jeu ----------
const NOMS = ["pierre", "feuille", "ciseaux"];   // indices 0, 1, 2
const ICONES = ["✊", "✋", "✌️"];                 // même ordre que NOMS
const SCORE_MAX = 5;                             // points pour gagner la partie

// ---------- Variables du jeu ----------
let scoreJoueur = 0;
let scoreOrdi = 0;
let numeroManche = 0;

// ---------- Accès aux éléments de la page (DOM) ----------
const boutonsChoix = document.getElementsByClassName("bouton-choix");
const btnRejouer = document.getElementById("btnRejouer");
const zoneScoreJoueur = document.getElementById("scoreJoueur");
const zoneScoreOrdi = document.getElementById("scoreOrdi");
const iconeJoueur = document.getElementById("iconeJoueur");
const iconeOrdi = document.getElementById("iconeOrdi");
const message = document.getElementById("message");
const listeHistorique = document.getElementById("listeHistorique");
const historiqueVide = document.getElementById("historiqueVide");


// ==========================================================
//  Fonctions du jeu
// ==========================================================

// Retourne le choix de l'ordinateur : un entier au hasard 0, 1 ou 2
function choixOrdinateur() {
    return Math.floor(Math.random() * 3);
}

// Compare les deux choix (indices) et retourne "gagne", "perdu" ou "egalite"
// 0 = pierre, 1 = feuille, 2 = ciseaux
function determinerResultat(choixJ, choixO) {
    if (choixJ === choixO) {
        return "egalite";
    } else if ((choixJ === 0 && choixO === 2) ||   // pierre bat ciseaux
               (choixJ === 1 && choixO === 0) ||   // feuille bat pierre
               (choixJ === 2 && choixO === 1)) {   // ciseaux battent feuille
        return "gagne";
    } else {
        return "perdu";
    }
}

// Joue une manche à partir du choix du joueur (indice 0, 1 ou 2)
function jouerManche(choixJ) {
    let choixO = choixOrdinateur();
    let resultat = determinerResultat(choixJ, choixO);
    let texte = "";

    numeroManche++;

    // Mise à jour des scores et du message selon le résultat
    switch (resultat) {
        case "gagne":
            scoreJoueur++;
            texte = "Gagné ! " + NOMS[choixJ] + " bat " + NOMS[choixO] + ".";
            break;
        case "perdu":
            scoreOrdi++;
            texte = "Perdu ! " + NOMS[choixO] + " bat " + NOMS[choixJ] + ".";
            break;
        default:
            texte = "Égalité : vous avez tous les deux choisi " + NOMS[choixJ] + ".";
    }

    // Affichage des choix et du résultat
    iconeJoueur.innerHTML = ICONES[choixJ];
    iconeOrdi.innerHTML = ICONES[choixO];
    message.innerHTML = texte;
    message.className = "message " + resultat;   // classe CSS : gagne, perdu ou egalite
    animer(message, "anime-apparition");

    mettreAJourScores(resultat);
    ajouterHistorique(choixJ, choixO, resultat);
    verifierFinPartie();
}

// Affiche les scores et fait "rebondir" celui qui vient de changer
function mettreAJourScores(resultat) {
    zoneScoreJoueur.innerHTML = scoreJoueur;
    zoneScoreOrdi.innerHTML = scoreOrdi;

    if (resultat === "gagne") {
        animer(zoneScoreJoueur, "anime-rebond");
    } else if (resultat === "perdu") {
        animer(zoneScoreOrdi, "anime-rebond");
    }
}

// Ajoute une ligne en haut de la liste de l'historique
function ajouterHistorique(choixJ, choixO, resultat) {
    let libelle = "";
    if (resultat === "gagne") {
        libelle = "gagnée";
    } else if (resultat === "perdu") {
        libelle = "perdue";
    } else {
        libelle = "égalité";
    }

    // Création du nœud <li> puis ajout dans la liste (chapitre 3)
    let ligne = document.createElement("li");
    let texte = document.createTextNode(
        "Manche " + numeroManche + " : vous " + ICONES[choixJ] + " / ordinateur " +
        ICONES[choixO] + " → " + libelle
    );
    ligne.appendChild(texte);
    ligne.className = resultat;

    // La manche la plus récente apparaît en premier
    listeHistorique.insertBefore(ligne, listeHistorique.firstChild);

    // On cache le texte "Aucune manche jouée"
    historiqueVide.style.display = "none";
}

// Vérifie si un des deux joueurs a atteint le score maximum
function verifierFinPartie() {
    if (scoreJoueur === SCORE_MAX) {
        message.innerHTML = "🏆 Bravo, vous avez gagné la partie " + scoreJoueur + " à " + scoreOrdi + " !";
        activerBoutons(false);
    } else if (scoreOrdi === SCORE_MAX) {
        message.innerHTML = "😞 L'ordinateur a gagné la partie " + scoreOrdi + " à " + scoreJoueur + ".";
        activerBoutons(false);
    }
}

// Active (true) ou désactive (false) les trois boutons de choix
function activerBoutons(etat) {
    for (let i = 0; i < boutonsChoix.length; i++) {
        boutonsChoix[i].disabled = !etat;
    }
}

// Remet le jeu à zéro
function reinitialiser() {
    scoreJoueur = 0;
    scoreOrdi = 0;
    numeroManche = 0;

    zoneScoreJoueur.innerHTML = scoreJoueur;
    zoneScoreOrdi.innerHTML = scoreOrdi;
    iconeJoueur.innerHTML = "❔";
    iconeOrdi.innerHTML = "❔";
    message.innerHTML = "À vous de jouer !";
    message.className = "message";

    // On supprime toutes les lignes de l'historique (removeChild, chapitre 3)
    while (listeHistorique.firstChild) {
        listeHistorique.removeChild(listeHistorique.firstChild);
    }
    historiqueVide.style.display = "block";

    activerBoutons(true);
}

// Relance une animation CSS : on ajoute la classe, puis on la retire
// quand l'animation est terminée (pour pouvoir la rejouer à la manche suivante)
function animer(element, nomClasse) {
    element.classList.add(nomClasse);
    element.addEventListener("animationend", function () {
        element.classList.remove(nomClasse);
    }, { once: true });
}


// ==========================================================
//  Événements (addEventListener : aucun onclick dans le HTML)
// ==========================================================

// Un clic sur chacun des trois boutons de choix
for (let i = 0; i < boutonsChoix.length; i++) {
    boutonsChoix[i].addEventListener("click", function () {
        // this.value vaut "pierre", "feuille" ou "ciseaux" : on retrouve son indice
        jouerManche(NOMS.indexOf(this.value));
    });
}

// Un clic sur le bouton Rejouer
btnRejouer.addEventListener("click", reinitialiser);
