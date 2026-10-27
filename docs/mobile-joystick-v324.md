# v324: mobile floating joystick

On mobile, the joystick is hidden at rest and appears only during an actual touch drag on the arena after the existing movement threshold. Its origin is the finger-down position even for saves that selected a fixed joystick. Render two translucent circles with no texture requests, gradients, shadows or idle draw calls. Preserve the existing movement radius, dead zone, pointer capture, skill cancellation and UI/minimap handling.

Release, cancellation, lost capture and window blur use the existing input reset, so the joystick disappears as soon as the gesture ends. Other fingers and UI buttons do not move its anchor. Desktop mouse, keyboard, gamepad and the desktop joystick retain their behavior. No save migration is required.

Build after v323: `node tools/build-mobile-joystick-v324.cjs`.
Verify: `node tools/test-mobile-joystick-v324-browser.cjs` (`--live` for production).
