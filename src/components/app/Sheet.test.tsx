// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { handleBack } from "@/lib/back";

import { Sheet } from "./ui";

const touch = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y }] });

function swipe(el: Element, dy: number, dx = 0, steps = 4) {
  fireEvent.touchStart(el, touch(100, 100));
  for (let i = 1; i <= steps; i++) fireEvent.touchMove(el, touch(100 + (dx * i) / steps, 100 + (dy * i) / steps));
  fireEvent.touchEnd(el, { touches: [] });
}

describe("Sheet", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("closes on the phone's back button instead of leaving the screen, and stops catching back once closed", () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <Sheet open onClose={onClose} title="Back squat">
        <p>Body</p>
      </Sheet>,
    );
    expect(handleBack({ history: 1, atRoot: false })).toBe("closed");
    expect(onClose).toHaveBeenCalledTimes(1);
    unmount();
    expect(handleBack({ history: 1, atRoot: false })).toBe("back");
  });

  it("has a visible close button", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Back squat">
        <p>Body</p>
      </Sheet>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when swiped down far enough, and springs back from a short pull", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Back squat">
        <p>Body</p>
      </Sheet>,
    );
    const sheet = screen.getByRole("dialog");
    swipe(screen.getByText("Body"), 30);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(sheet.style.transform).toBe("");
    swipe(screen.getByText("Body"), 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ignores sideways drags, upward drags and drags on a 3D figure", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Back squat">
        <p>Body</p>
        <canvas data-testid="figure" />
      </Sheet>,
    );
    swipe(screen.getByText("Body"), 30, 200);
    swipe(screen.getByText("Body"), -200);
    swipe(screen.getByTestId("figure"), 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("doesn't close from a pull while its content is scrolled down, except from the handle", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Back squat">
        <p>Body</p>
      </Sheet>,
    );
    const sheet = screen.getByRole("dialog");
    sheet.scrollTop = 120;
    Object.defineProperty(sheet, "scrollTop", { value: 120, configurable: true });
    swipe(screen.getByText("Body"), 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).not.toHaveBeenCalled();
    swipe(sheet.querySelector("[data-sheet-handle]")!, 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves with the finger while dragged, over its rise-in animation", () => {
    render(
      <Sheet open onClose={vi.fn()} title="Back squat">
        <p>Body</p>
      </Sheet>,
    );
    const sheet = screen.getByRole("dialog");
    const handle = sheet.querySelector("[data-sheet-handle]")!;
    fireEvent.touchStart(handle, touch(100, 100));
    fireEvent.touchMove(handle, touch(100, 130));
    fireEvent.touchMove(handle, touch(100, 160));
    // A filling CSS animation overrides an inline transform, so the drag only shows once it's cleared.
    expect(sheet.style.animation).toBe("none");
    expect(sheet.style.transform).toBe("translateY(60px)");
    expect(sheet.parentElement!.style.animation).toBe("none");
    fireEvent.touchEnd(handle, { touches: [] });
  });

  it("drags down with a mouse from the handle or the title row, but not from the content", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Cycle-aware readiness">
        <p>Body</p>
      </Sheet>,
    );
    const sheet = screen.getByRole("dialog");
    const mouse = (el: Element, dy: number) => {
      const at = (y: number) => ({ pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: y });
      fireEvent.pointerDown(el, at(100));
      fireEvent.pointerMove(el, at(100 + dy / 2));
      fireEvent.pointerMove(el, at(100 + dy));
      fireEvent.pointerUp(el, at(100 + dy));
    };
    // From the content, a mouse selects text: no drag.
    mouse(screen.getByText("Body"), 200);
    // A short pull from the handle follows the mouse, then springs back.
    const handle = sheet.querySelector("[data-sheet-handle]")!;
    fireEvent.pointerDown(handle, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(handle, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: 130 });
    expect(sheet.style.transform).toBe("translateY(30px)");
    fireEvent.pointerUp(handle, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: 130 });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(sheet.style.transform).toBe("");
    // Pressing the close button isn't a drag; dragging the title row far enough closes.
    mouse(screen.getByRole("button", { name: "Close" }), 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).not.toHaveBeenCalled();
    mouse(screen.getByText("Cycle-aware readiness"), 200);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps a pinned sheet from scrolling as a whole, with room for the phone's nav bar", () => {
    render(
      <Sheet open onClose={() => {}} title="Liftsmith Coach" pin>
        <p>Chat</p>
      </Sheet>,
    );
    const sheet = screen.getByTestId("sheet");
    expect(sheet.className).toMatch(/overflow-hidden/);
    expect(sheet.className).not.toMatch(/overflow-y-auto/);
    expect(sheet.className).toMatch(/safe-area-inset-bottom/);
    expect(sheet.className).toMatch(/flex-col/);
  });

  it("still scrolls tall sheets when they are not pinned", () => {
    render(
      <Sheet open onClose={() => {}} title="Notes">
        <p>Body</p>
      </Sheet>,
    );
    const sheet = screen.getByTestId("sheet");
    expect(sheet.className).toMatch(/overflow-y-auto/);
    expect(sheet.className).toMatch(/safe-area-inset-bottom/);
  });
});
