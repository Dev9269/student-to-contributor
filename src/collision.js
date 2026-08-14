// Explicitly exported so tests can load it via require(); the browser loads
// it through a plain <script> tag, where `module` is undefined and this block
// is skipped.
function isColliding(basketBox, item, basketWidth, basketHeight) {
  return (
    item.x < basketBox.x + basketWidth &&
    item.x + item.size > basketBox.x &&
    item.y + item.size > basketBox.y &&
    item.y < basketBox.y + basketHeight
  );
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { isColliding };
}