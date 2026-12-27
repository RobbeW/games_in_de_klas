// Ruimteredding met een teller die alleen in de browser werkt
player.gravity = 350;
let sprongen = 0;

game.onPress("A", () => {
  if (player.onGround()) {
    player.vy = -150;
    sprongen = sprongen + 1;
    document.title = "Sprongen: " + sprongen;
  }
});
