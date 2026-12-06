// The staged screenshot scenes behind ?shot=dock|cottage|lamp|ending.
// Each one plays the real game state forward into a fixed moment — never a
// mock-up — so the screenshots are renders of the game's own code, and the
// same seed always gives the same frame. Every shot draws the play screen:
// the title panel never covers a screenshot.

/**
 * Put `game` into the named scene (dock, cottage, lamp or ending; any other
 * name is the dock) and return the screen to draw over it.
 */
export function stageShot(name, game) {
  game.stageShot(name);
  return { screen: 'play' };
}
