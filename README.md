# Real World AI Battle — mobile prototype v2

## Play on a phone
1. Extract this ZIP.
2. Upload the folder to an HTTPS static host (GitHub Pages, Netlify, or another static host).
3. Open the hosted URL in Chrome on Android or Safari on iPhone.
4. Allow camera access and press **Enable Camera & Start**.
5. You can also choose **Try Without Camera** to test the virtual battle.

Camera access requires HTTPS (or localhost). Three.js is loaded from jsDelivr, so internet access is needed.

## Added in v2
- Enemy count selector from 1 to 50.
- 500 HP for player and every enemy.
- Knife and pistol quick-select buttons.
- Ten selectable primary weapon types.
- Primary ammo reserve set to 250; each primary gun has its own magazine.
- Five grenades and five sticky charges for the player.
- Enemy bots have their own limited grenades and can occasionally attack with them.
- Mobile movement joystick, drag-to-look, run, crouch, and prone controls.
- Bots spread around the player, approach, strafe, aim, and fire.
- Responsive HUD and touch controls.

## Important limitations
This is a lightweight browser game prototype. The camera is a live background layer; the game does not yet reconstruct the real room into a 3D collision mesh. Bot navigation is virtual and does not understand actual furniture or walls. The bots' crouch/strafe/advance behavior is a simple game AI approximation, not full human-like animation. Grenades and sticky charges are game effects only.
