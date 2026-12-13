const home = document.getElementById("home");
const game = document.getElementById("game");
const distribution = document.getElementById("distribution");

const playerCount = document.getElementById("playerCount");
const rolesList = document.getElementById("rolesList");
const roleTotal = document.getElementById("roleTotal");
const errorMessage = document.getElementById("errorMessage");

const availableRoles = [
    "Loup-Garou",
    "Villageois",
    "Voyante",
    "Sorcière",
    "Chasseur",
    "Cupidon",
    "Petite Fille",
    "Voleur"
];

let distributedRoles = [];
// Adresse de la page qui affichera les rôles
const ROLE_PAGE_URL =
    "https://damienp22.github.io/LG_mod/role.html";

function showSection(section) {
    home.hidden = true;
    game.hidden = true;
    distribution.hidden = true;

    section.hidden = false;
}

function addRole(role = "Villageois", quantity = 1) {
    const row = document.createElement("div");
    row.className = "role-row";

    const select = document.createElement("select");

    availableRoles.forEach(name => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });

    select.value = role;

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "30";
    input.value = quantity;
    input.setAttribute("aria-label", "Quantité de " + role);

    const remove = document.createElement("button");
    remove.className = "remove-role";
    remove.textContent = "✕";
    remove.type = "button";
    remove.setAttribute("aria-label", "Supprimer ce rôle");

    select.addEventListener("change", updateTotal);
    input.addEventListener("input", updateTotal);

    remove.addEventListener("click", () => {
        row.remove();
        updateTotal();
    });

    row.append(select, input, remove);
    rolesList.appendChild(row);

    updateTotal();
}

function updateTotal() {
    let total = 0;

    document.querySelectorAll(".role-row input").forEach(input => {
        const quantity = Number(input.value);

        if (Number.isInteger(quantity) && quantity > 0) {
            total += quantity;
        }
    });

    const players = Number(playerCount.value);

    roleTotal.textContent = `${total} / ${players}`;

    roleTotal.style.color =
        total === players ? "#4caf50" : "#ff7777";
}

function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

document.getElementById("createGame").addEventListener("click", () => {
    showSection(game);
});

document.getElementById("addRole").addEventListener("click", () => {
    addRole();
});

document.getElementById("backHome").addEventListener("click", () => {
    showSection(home);
});

document.getElementById("backToGame").addEventListener("click", () => {
    showSection(game);
});

playerCount.addEventListener("input", updateTotal);

document.getElementById("distributeRoles").addEventListener("click", () => {
    errorMessage.hidden = true;

    const players = Number(playerCount.value);

    if (!Number.isInteger(players) || players < 1 || players > 30) {
        errorMessage.textContent = "Le nombre de joueurs doit être compris entre 1 et 30.";
        errorMessage.hidden = false;
        return;
    }

    const roles = [];
    const selectedRoles = [];

    for (const row of document.querySelectorAll(".role-row")) {
        const name = row.querySelector("select").value;
        const quantity = Number(row.querySelector("input").value);

        if (!Number.isInteger(quantity) || quantity < 0 || quantity > 30) {
            errorMessage.textContent = "Les quantités doivent être des nombres entiers entre 0 et 30.";
            errorMessage.hidden = false;
            return;
        }

        if (quantity > 0 && selectedRoles.includes(name)) {
            errorMessage.textContent = "Chaque rôle ne peut apparaître qu'une seule fois dans la composition. Augmente sa quantité sur sa ligne.";
            errorMessage.hidden = false;
            return;
        }

        if (quantity > 0) {
            selectedRoles.push(name);
        }

        for (let i = 0; i < quantity; i++) {
            roles.push(name);
        }
    }

    if (roles.length !== players) {
        errorMessage.textContent =
            `Il faut exactement ${players} rôles. Tu en as sélectionné ${roles.length}.`;

        errorMessage.hidden = false;
        return;
    }

    distributedRoles = shuffle(roles);

    const list = document.getElementById("distributionList");
    list.replaceChildren();

    
distributedRoles.forEach((role, index) => {
    const item = document.createElement("div");
    item.className = "distribution-item";

    const title = document.createElement("h3");
    title.textContent = `Joueur ${index + 1}`;

    const qrContainer = document.createElement("div");
    qrContainer.className = "qr-code";

    // Chaque joueur reçoit une adresse différente
    const params = new URLSearchParams({
        player: String(index + 1),
        role: role,
        id: crypto.randomUUID()
    });

    const roleUrl = `${ROLE_PAGE_URL}#${params.toString()}`;

    // Création du QR code
    new QRCode(qrContainer, {
        text: roleUrl,
        width: 180,
        height: 180,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    item.append(title, qrContainer);
    list.appendChild(item);
});

    showSection(distribution);
});

// Composition proposée par défaut
addRole("Loup-Garou", 2);
addRole("Voyante", 1);
addRole("Sorcière", 1);
addRole("Villageois", 4);
