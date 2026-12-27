// Ruimteredding: spring alleen vanaf de grond
player.gravity = 350;
const sprong = -150;

game.onPress("A", () => {
  if (player.onGround()) {
    player.vy = sprong;
  }
});
