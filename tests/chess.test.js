import { test } from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
test("opening, illegal moves, undo and PGN restoration", () => {
  const c = new Chess();
  assert.throws(() => c.move({ from: "e2", to: "e5" }));
  c.move("e4");
  c.move("e5");
  c.move("Nf3");
  const saved = new Chess();
  saved.loadPgn(c.pgn());
  assert.equal(saved.fen(), c.fen());
  c.undo();
  assert.equal(c.turn(), "w");
});
test("castling moves king and rook", () => {
  const c = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
  c.move("O-O");
  assert.equal(c.get("f1").type, "r");
  assert.equal(c.get("g1").type, "k");
});
test("en passant and underpromotion", () => {
  const c = new Chess();
  ["e4", "a6", "e5", "d5", "exd6"].forEach((m) => c.move(m));
  assert.equal(c.get("d5"), undefined);
  const p = new Chess("7k/P7/8/8/8/8/8/7K w - - 0 1");
  p.move({ from: "a7", to: "a8", promotion: "n" });
  assert.equal(p.get("a8").type, "n");
});
test("checkmate and stalemate", () => {
  const c = new Chess();
  ["f3", "e5", "g4", "Qh4#"].forEach((m) => c.move(m));
  assert.equal(c.isCheckmate(), true);
  assert.equal(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1").isStalemate(), true);
});

import { lessons } from "../src/lessons.js";
test("all ten scripted continuations are legal and use correct notation", () => {
  assert.equal(lessons.length, 10);
  for (const [fen, first, reply, solution] of lessons) {
    const game = new Chess(fen);
    for (const san of [first, reply, solution])
      assert.equal(game.move(san).san, san);
  }
});
