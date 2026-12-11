import { render, screen } from "@testing-library/react";
import { Preview } from "../src/components/Preview";

// Mock unified pipeline to avoid ESM transform in jsdom Jest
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
    domains: [],
    directives: [],
    blockKeywords: [],
    literals: { booleans: [], null: [], themes: [], directions: [] },
  },
  DIRECTIVE_BY_NAME: new Map(),
  PRIMITIVE_BY_NAME: new Map(),
  getCompletions: jest.fn(() => []),
  validateDiagram: jest.fn(() => []),
  renderDiagram: jest.fn(async () => ({
    svg: '<svg class="ad-svg"></svg>',
    html: '<figure class="ad-figure"><svg class="ad-svg"></svg></figure>',
  })),
}));

describe("Preview", () => {
  test("renders markdown headings", async () => {
    render(<Preview content="# Title" />);
    const heading = await screen.findByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("Title");
  });

  test("renders empty state when content is blank", () => {
    render(<Preview content="   " />);
    expect(screen.getByText("No content to preview")).toBeInTheDocument();
  });

  test("normalizes single-line $$...$$ display math into multi-line centered display blocks", async () => {
    render(<Preview content={"$$\\frac{P}{Q} = \\frac{R}{T}$$"} />);
    await screen.findByRole("heading", { level: 1 });
    expect(mockProcessor.process).toHaveBeenCalledWith(
      "$$\n\\frac{P}{Q} = \\frac{R}{T}\n$$"
    );
  });
});
