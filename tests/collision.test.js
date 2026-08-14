// Dependency-free tests using Node's built-in test runner:
//   node --test tests
const { test } = require("node:test");
const assert = require("node:assert");
const { isColliding } = require("../src/collision.js");

const BASKET_WIDTH = 70;
const BASKET_HEIGHT = 18;
const basket = { x: 100, y: 300 };

test("overlapping item is caught", () => {
  const item = { x: 110, y: 290, size: 28 };
  assert.strictEqual(isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT), true);
});

test("item overlapping on the basket edge boundary is caught", () => {
  const item = { x: 100 + BASKET_WIDTH - 1, y: 300 + BASKET_HEIGHT - 1, size: 28 };
  assert.strictEqual(isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT), true);
});

test("item far to the side is not caught", () => {
  const item = { x: 300, y: 290, size: 28 };
  assert.strictEqual(isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT), false);
});

test("item above the basket is not caught", () => {
  const item = { x: 110, y: 100, size: 28 };
  assert.strictEqual(isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT), false);
});

test("item that has fallen past the basket is not caught", () => {
  const item = { x: 110, y: 340, size: 28 };
  assert.strictEqual(isColliding(basket, item, BASKET_WIDTH, BASKET_HEIGHT), false);
});
