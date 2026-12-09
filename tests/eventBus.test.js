import { test } from "node:test";
import assert from "node:assert/strict";
import { EventBus } from "../src/events/EventBus.js";

// a spy observer that remembers what it received
function createSpy() {
  const received = [];
  return { received, update: (eventName, data) => received.push({ eventName, data }) };
}

test("only the observers of an event receive it", () => {
  const bus = new EventBus();
  const spyA = createSpy();
  const spyB = createSpy();
  bus.subscribe("item.borrowed", spyA);
  bus.subscribe("item.returned", spyB);

  bus.publish("item.borrowed", { id: 1 });

  assert.equal(spyA.received.length, 1);
  assert.deepEqual(spyA.received[0].data, { id: 1 });
  assert.equal(spyB.received.length, 0);
});

test("unsubscribe stops the notifications", () => {
  const bus = new EventBus();
  const spy = createSpy();
  const unsubscribe = bus.subscribe("loan.overdue", spy);
  unsubscribe();
  bus.publish("loan.overdue", {});
  assert.equal(spy.received.length, 0);
});

test("an object without update() can't subscribe", () => {
  assert.throws(() => new EventBus().subscribe("x", { notify() {} }), /missing update/);
});
