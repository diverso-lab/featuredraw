import { expect, it, vi } from "vitest";

vi.mock("../storage", () => ({ storage: { getItem: () => null, setItem() {}, removeItem() {} } }));
import { useFM } from "../store";

it("undoes and redoes a whole move", () => {
  const { nodes, onNodesChange, undo, redo } = useFM.getState();
  const { id, position } = nodes[0];
  const place = () => useFM.getState().nodes[0].position;
  for (const [x, dragging] of [[10, true], [20, true], [30, true], [30, false]] as const) {
    onNodesChange([{ id, type: "position", position: { x, y: 0 }, dragging }]);
  }
  expect(place()).toEqual({ x: 30, y: 0 });
  undo();
  expect(place()).toEqual(position);
  redo();
  expect(place()).toEqual({ x: 30, y: 0 });
});
