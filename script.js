const createGameButton = document.getElementById("createGame");

createGameButton.addEventListener("click", () => {
    document.getElementById("home").hidden = true;
    document.getElementById("game").hidden = false;
});
