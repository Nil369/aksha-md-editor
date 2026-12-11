import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MarkdownEditor } from "../src/components/MarkdownEditor";

// Mock ESM pipeline libs so Jest doesn't need to transpile them
const mockProcessor = {
  use: jest.fn().mockReturnThis(),
  process: jest.fn().mockResolvedValue("<h1>Title</h1>"),
};
jest.mock("unified", () => ({
  unified: () => mockProcessor,
}));
jest.mock("remark-parse", () => () => undefined);
jest.mock("remark-gfm", () => () => undefined);
jest.mock("remark-math", () => () => undefined);
jest.mock("remark-rehype", () => () => undefined);
jest.mock("rehype-katex", () => () => undefined);
jest.mock("rehype-highlight", () => () => undefined);
jest.mock("rehype-stringify", () => () => undefined);
jest.mock("aksha-diagrams/language", () => ({
  LANGUAGE_SPEC: {
    domains: [{ id: "physics", aliases: [] }],
    directives: [{ name: "domain" }, { name: "size" }],
    blockKeywords: [{ name: "group" }, { name: "end" }],
    literals: {
      booleans: ["true", "false"],
      null: ["null"],
      themes: ["light", "dark", "blueprint", "paper"],
      directions: ["RIGHT", "DOWN"],
    },
  },
  DIRECTIVE_BY_NAME: new Map([
    ["domain", { name: "domain" }],
    ["size", { name: "size" }],
  ]),
  PRIMITIVE_BY_NAME: new Map([["wall", { name: "wall" }]]),
  getCompletions: jest.fn(() => []),
  validateDiagram: jest.fn(() => []),
  renderDiagram: jest.fn(async () => ({
    svg: '<svg class="ad-svg"></svg>',
    html: '<figure class="ad-figure"><svg class="ad-svg"></svg></figure>',
  })),
}));

const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

describe("MarkdownEditor (CodeMirror 6 + shadcn/ui)", () => {
  afterAll(() => {
    consoleError.mockRestore();
  });

  test("renders CodeMirror editor and preserves cursor position during fast typing", () => {
    let latestInstance: any = null;
    const handleChange = jest.fn();

    function ControlledWrapper() {
      const [val, setVal] = useState("Hello World");
      return (
        <MarkdownEditor
          value={val}
          onChange={(next) => {
            setVal(next);
            handleChange(next);
          }}
          onEditorReady={(inst) => {
            latestInstance = inst;
          }}
        />
      );
    }

    render(<ControlledWrapper />);
    expect(screen.getByTestId("codemirror-editor")).toBeInTheDocument();
    expect(latestInstance).not.toBeNull();

    const view = latestInstance.view;
    // Place cursor in the middle (after "Hello", pos 5) and simulate fast rapid insertions
    view.dispatch({ selection: { anchor: 5, head: 5 } });
    view.dispatch({
      changes: { from: 5, to: 5, insert: " Fast" },
      selection: { anchor: 10, head: 10 },
    });
    view.dispatch({
      changes: { from: 10, to: 10, insert: " Typing" },
      selection: { anchor: 17, head: 17 },
    });

    expect(view.state.doc.toString()).toBe("Hello Fast Typing World");
    // Cursor must stay at 17, NOT jump to end (23)!
    expect(view.state.selection.main.head).toBe(17);
    expect(handleChange).toHaveBeenLastCalledWith("Hello Fast Typing World");
  });

  test("switches view modes via tabs", () => {
    render(<MarkdownEditor defaultValue="hello" />);
    fireEvent.click(screen.getByLabelText("Switch to Preview mode"));
    expect(screen.getByLabelText("Switch to Preview mode")).toHaveAttribute(
      "data-state",
      "active"
    );
    fireEvent.click(screen.getByLabelText("Switch to Edit mode"));
    expect(screen.getByLabelText("Switch to Edit mode")).toHaveAttribute(
      "data-state",
      "active"
    );
  });

  test("does NOT wrap selected text on mouseup unless active selection mode is checked", () => {
    let latestInstance: any = null;
    const handleChange = jest.fn();

    render(
      <MarkdownEditor
        defaultValue="Select me please"
        onChange={handleChange}
        onEditorReady={(inst) => {
          latestInstance = inst;
        }}
      />
    );

    const view = latestInstance.view;
    // Select "Select me"
    view.dispatch({ selection: { anchor: 0, head: 9 } });
    fireEvent.mouseUp(view.contentDOM);

    // Without active selection mode checked, text must remain untouched!
    expect(view.state.doc.toString()).toBe("Select me please");
    expect(handleChange).not.toHaveBeenCalled();
  });

  test("wraps selected text ONLY when active selection mode checkbox is checked", () => {
    let latestInstance: any = null;

    render(
      <MarkdownEditor
        defaultValue="Highlight this word"
        onEditorReady={(inst) => {
          latestInstance = inst;
        }}
      />
    );

    // Open Highlight popover and check Active selection mode
    fireEvent.click(screen.getByLabelText("Highlight Text"));
    const checkbox = screen.getByLabelText("Active highlight selection mode");
    fireEvent.click(checkbox);

    const view = latestInstance.view;
    view.dispatch({ selection: { anchor: 0, head: 9 } });
    fireEvent.mouseUp(view.contentDOM);

    expect(view.state.doc.toString()).toContain(
      '<mark style="background-color: #fef08a">Highlight</mark>'
    );
  });

  test("opens right-click floating selection toolbar and applies formatting", () => {
    let latestInstance: any = null;

    render(
      <MarkdownEditor
        defaultValue="Format this phrase"
        onEditorReady={(inst) => {
          latestInstance = inst;
        }}
      />
    );

    const view = latestInstance.view;
    view.dispatch({ selection: { anchor: 0, head: 6 } });
    fireEvent.contextMenu(view.contentDOM, { clientX: 120, clientY: 140 });

    const boldBtn = screen.getByLabelText("Context Bold");
    expect(boldBtn).toBeInTheDocument();
    fireEvent.click(boldBtn);

    expect(view.state.doc.toString()).toBe("**Format** this phrase");
  });

  test("saves custom color locally in Highlight popover", () => {
    render(<MarkdownEditor defaultValue="Custom color test" />);

    fireEvent.click(screen.getByLabelText("Highlight Text"));
    const hexInput = screen.getByLabelText("Custom highlight hex color");
    fireEvent.change(hexInput, { target: { value: "ff00aa" } });

    const saveBtn = screen.getByTitle("Save custom highlight locally");
    fireEvent.click(saveBtn);

    expect(
      screen.getByLabelText("Remove saved highlight #ff00aa")
    ).toBeInTheDocument();
  });
});
