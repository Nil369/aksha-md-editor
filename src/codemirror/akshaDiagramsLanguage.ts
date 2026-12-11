import { StreamLanguage, LanguageDescription } from "@codemirror/language";
import type {
  Completion,
  CompletionContext,
  CompletionResult,
} from "@codemirror/autocomplete";
import type { Diagnostic as CmDiagnostic } from "@codemirror/lint";
import type { EditorView } from "@codemirror/view";
import {
  LANGUAGE_SPEC,
  DIRECTIVE_BY_NAME,
  PRIMITIVE_BY_NAME,
  getCompletions,
  validateDiagram,
} from "aksha-diagrams/language";

const DOMAIN_NAMES = new Set<string>(
  LANGUAGE_SPEC.domains.flatMap((d) => [d.id, ...d.aliases])
);

const BLOCK_KEYWORDS = new Set<string>(
  LANGUAGE_SPEC.blockKeywords.map((b) => b.name)
);

const LITERALS = new Set<string>([
  ...LANGUAGE_SPEC.literals.booleans,
  ...LANGUAGE_SPEC.literals.null,
  ...LANGUAGE_SPEC.literals.themes,
  ...LANGUAGE_SPEC.literals.directions,
  "left",
  "right",
  "center",
]);

interface AdParserState {
  inString: '"' | "'" | null;
}

/**
 * CodeMirror 6 StreamLanguage tokenizer for Aksha Diagrams (` ```ad `).
 * Tokenizes directives, domains, 146+ domain primitives, parameters, colors,
 * strings, numbers, and comments directly from `aksha-diagrams/language`.
 */
export const akshaDiagramsStreamLanguage = StreamLanguage.define<AdParserState>({
  name: "aksha-diagrams",
  startState: () => ({ inString: null }),
  token(stream, state) {
    if (state.inString) {
      const quote = state.inString;
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === "\\") {
          stream.next();
        } else if (ch === quote) {
          state.inString = null;
          break;
        }
      }
      return "string";
    }

    if (stream.eatSpace()) {
      return null;
    }

    // Comments (# or //)
    if (stream.match(/^#.*/) || stream.match(/^\/\/.*/)) {
      return "comment";
    }

    // Strings
    const peek = stream.peek();
    if (peek === '"' || peek === "'") {
      state.inString = stream.next() as '"' | "'";
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === "\\") {
          stream.next();
        } else if (ch === state.inString) {
          state.inString = null;
          break;
        }
      }
      return "string";
    }

    // Hex colors like #ef4444
    if (stream.match(/^#[0-9a-fA-F]{3,8}\b/)) {
      return "color";
    }

    // Numbers with optional % or unit
    if (stream.match(/^-?\d+(?:\.\d+)?%?\b/)) {
      return "number";
    }

    // Identifiers, directives, domains, primitives, property keys
    if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_-]*/)) {
      const word = stream.current();

      // Check if followed by '=' or ':' -> property key
      if (/^\s*(=|:)/.test(stream.string.slice(stream.pos))) {
        if (DIRECTIVE_BY_NAME.has(word)) {
          return "keyword";
        }
        return "propertyName";
      }

      if (BLOCK_KEYWORDS.has(word)) {
        return "controlKeyword";
      }
      if (DIRECTIVE_BY_NAME.has(word)) {
        return "keyword";
      }
      if (DOMAIN_NAMES.has(word)) {
        return "typeName";
      }
      if (LITERALS.has(word)) {
        return "atom";
      }
      if (PRIMITIVE_BY_NAME.has(word)) {
        return "variableName.function";
      }
      return "variableName";
    }

    // Operators & punctuation
    if (stream.match(/^[=:,()[\]{}]/)) {
      return "punctuation";
    }

    stream.next();
    return null;
  },
});

/**
 * LanguageDescription for Markdown fenced blocks (` ```ad `, ` ```aksha-diagram `, ` ```aksha-diagrams `).
 */
export const akshaDiagramsCodeLanguage = LanguageDescription.of({
  name: "Aksha Diagrams",
  alias: ["ad", "aksha-diagram", "aksha-diagrams"],
  support: undefined,
  load: async () => {
    const { LanguageSupport } = await import("@codemirror/language");
    return new LanguageSupport(akshaDiagramsStreamLanguage);
  },
});

/**
 * Finds the enclosing ```ad fenced code block around `pos` (if any) and returns
 * the inner script text plus the 0-based relative line and column.
 */
function findEnclosingAdBlock(
  docText: string,
  pos: number
): { source: string; line: number; col: number } | null {
  const before = docText.slice(0, pos);
  const linesBefore = before.split("\n");
  const currentLineIndex = linesBefore.length - 1;
  const allLines = docText.split("\n");

  let startLine = -1;
  for (let i = currentLineIndex; i >= 0; i--) {
    const trimmed = allLines[i].trim();
    if (/^(`{3,}|~{3,})/.test(trimmed)) {
      if (/^(`{3,}|~{3,})\s*(ad|aksha-diagram|aksha-diagrams)\b/i.test(trimmed)) {
        startLine = i + 1;
      }
      break;
    }
  }

  if (startLine === -1 || startLine > currentLineIndex) {
    return null;
  }

  let endLine = allLines.length;
  for (let i = startLine; i < allLines.length; i++) {
    if (/^(`{3,}|~{3,})\s*$/.test(allLines[i].trim())) {
      endLine = i;
      break;
    }
  }

  if (currentLineIndex >= endLine) {
    return null;
  }

  const blockLines = allLines.slice(startLine, endLine);
  return {
    source: blockLines.join("\n"),
    line: currentLineIndex - startLine,
    col: linesBefore[linesBefore.length - 1].length,
  };
}

/**
 * Context-aware autocomplete inside ```ad fenced blocks powered by `aksha-diagrams/language`.
 */
export function akshaDiagramsCompletionSource(
  context: CompletionContext
): CompletionResult | null {
  const docText = context.state.doc.toString();
  const block = findEnclosingAdBlock(docText, context.pos);
  if (!block) return null;

  const word = context.matchBefore(/[a-zA-Z_][a-zA-Z0-9_-]*/);
  if (!word && !context.explicit) return null;

  try {
    const items = getCompletions(block.source, block.line, block.col);
    if (!items || items.length === 0) return null;

    const options: Completion[] = items.slice(0, 40).map((item) => ({
      label: item.label,
      type:
        item.kind === "function"
          ? "function"
          : item.kind === "keyword"
          ? "keyword"
          : item.kind === "property"
          ? "property"
          : item.kind === "enum"
          ? "enum"
          : "text",
      detail: item.detail,
      info: item.documentation,
      apply: item.insertText || item.label,
    }));

    return {
      from: word ? word.from : context.pos,
      options,
      validFor: /^[a-zA-Z0-9_-]*$/,
    };
  } catch {
    return null;
  }
}

/**
 * Validates all ```ad fenced code blocks in a Markdown document using
 * `validateDiagram` from `aksha-diagrams/language` and maps issues to CodeMirror diagnostics.
 */
export function lintAkshaDiagramsInMarkdown(
  view: EditorView
): CmDiagnostic[] {
  const diagnostics: CmDiagnostic[] = [];
  const doc = view.state.doc;
  const totalLines = doc.lines;

  let inAdBlock = false;
  let blockStartLine = 0;
  let blockLines: string[] = [];
  let fenceChar = "";

  for (let lineNum = 1; lineNum <= totalLines; lineNum++) {
    const lineText = doc.line(lineNum).text;
    const trimmed = lineText.trim();

    if (!inAdBlock) {
      const openMatch = trimmed.match(
        /^(`{3,}|~{3,})\s*(ad|aksha-diagram|aksha-diagrams)\b/i
      );
      if (openMatch) {
        inAdBlock = true;
        fenceChar = openMatch[1][0];
        blockStartLine = lineNum + 1;
        blockLines = [];
      }
    } else {
      const isClose =
        fenceChar === "`"
          ? /^`{3,}\s*$/.test(trimmed)
          : /^~{3,}\s*$/.test(trimmed);
      if (isClose) {
        try {
          const issues = validateDiagram(blockLines.join("\n"));
          for (const issue of issues) {
            const targetLineNum = blockStartLine + issue.line;
            if (targetLineNum >= 1 && targetLineNum <= totalLines) {
              const docLine = doc.line(targetLineNum);
              const from = Math.min(
                docLine.to,
                docLine.from + Math.max(0, issue.startCol)
              );
              const to = Math.min(
                docLine.to,
                Math.max(from + 1, docLine.from + issue.endCol)
              );
              diagnostics.push({
                from,
                to: Math.min(doc.length, to),
                severity: issue.severity,
                message: issue.message,
              });
            }
          }
        } catch {
          // Ignore validation exceptions for partial/incomplete input
        }
        inAdBlock = false;
        blockLines = [];
      } else {
        blockLines.push(lineText);
      }
    }
  }

  return diagnostics;
}

export interface AkshaDiagramTemplate {
  id: string;
  domain: string;
  label: string;
  description: string;
  source: string;
  snippet: string;
}

function makeTemplate(
  id: string,
  domain: string,
  label: string,
  description: string,
  caption: string,
  source: string
): AkshaDiagramTemplate {
  return {
    id,
    domain,
    label,
    description,
    source,
    snippet: [
      `\`\`\`ad center caption="${caption}"`,
      source,
      "```",
    ].join("\n"),
  };
}

export const AD_DIAGRAM_TEMPLATES: AkshaDiagramTemplate[] = [
  // Physics (11)
  makeTemplate(
    "physics-spring",
    "Physics",
    "Mass-Spring Oscillator",
    "Harmonic oscillator with wall, spring, mass & force vector",
    "Figure: Mass-spring harmonic oscillator",
    `domain physics\nsize 520 220\n\nwall(40, 35, 150, orientation="vertical")\nspring(from=[40, 110], to=[210, 110], coils=9, label="$k$")\nmass(210, 76, 86, 68, label="$m$")\nvector([296, 110], [430, 110], label="$F = -kx$", color="#ef4444")`
  ),
  makeTemplate(
    "physics-freebody",
    "Physics",
    "Free-Body Diagram (Incline)",
    "Inclined plane forces with normal, gravity & friction",
    "Figure: Free-body diagram on an inclined plane",
    `domain physics\nfreeBody(type="incline", angle=30, friction=true)`
  ),
  makeTemplate(
    "physics-rayoptics",
    "Physics",
    "Ray Optics (Convex Lens)",
    "Principal rays, focal length & image formation",
    "Figure: Convex lens ray optics diagram",
    `domain physics\nrayOptics(element="convex-lens", focalLength=90)`
  ),
  makeTemplate(
    "physics-pendulum",
    "Physics",
    "Simple Pendulum",
    "Pivot, string length, angular displacement & bob",
    "Figure: Simple pendulum motion",
    `domain physics\nsize 480 240\npendulum(240, 40, length=165, angle=26, label="$m$")`
  ),
  makeTemplate(
    "physics-circuit",
    "Physics",
    "Series RC Circuit",
    "DC battery, resistor & capacitor loop",
    "Figure: Series RC circuit",
    `domain physics\nsize 500 220\nbattery([60, 70], [160, 70], voltage="5 V")\nresistor(from=[160, 70], to=[310, 70], label="$R = 10\\\\,\\\\Omega$")\ncapacitor(from=[310, 70], to=[440, 70], label="$C = 22\\\\,\\\\mu F$")`
  ),
  makeTemplate(
    "physics-logic",
    "Physics",
    "Half-Adder Logic Circuit",
    "XOR & AND digital gates with inputs/outputs",
    "Figure: Digital half-adder logic circuit",
    `domain physics\nlogicCircuit(preset="half-adder")`
  ),
  makeTemplate(
    "physics-cmos",
    "Physics",
    "CMOS Inverter",
    "PMOS/NMOS schematic & cross-section",
    "Figure: CMOS inverter gate",
    `domain physics\ncmosInverter(view="both", title="CMOS Inverter")`
  ),
  makeTemplate(
    "physics-quantum",
    "Physics",
    "Quantum Harmonic Well",
    "Energy eigenstates & probability density",
    "Figure: Quantum harmonic oscillator well",
    `domain physics\nquantumWell(type="harmonic", levels=4, probability=true)`
  ),
  makeTemplate(
    "physics-feynman",
    "Physics",
    "Feynman Diagram (Higgs)",
    "Particle interaction vertices & propagators",
    "Figure: Higgs boson Feynman diagram",
    `domain physics\nfeynman(type="higgs")`
  ),
  makeTemplate(
    "physics-spacetime",
    "Physics",
    "Minkowski Light Cone",
    "Special relativity spacetime diagram",
    "Figure: Minkowski spacetime light cone",
    `domain physics\nspacetime(beta=0.52, title="Minkowski Light Cone")`
  ),
  makeTemplate(
    "physics-fieldlines",
    "Physics",
    "Electric Dipole Field",
    "Positive/negative charges with field lines",
    "Figure: Electric dipole field lines",
    `domain physics\nfieldLines(type="dipole-electric", density=12)`
  ),
  makeTemplate(
    "physics-waveform",
    "Physics",
    "Damped Waveform",
    "Exponentially decaying sinusoidal oscillation",
    "Figure: Damped oscillatory waveform",
    `domain physics\nwaveform(type="damped", cycles=4, damping=0.35)`
  ),

  // Mathematics (8)
  makeTemplate(
    "math-wave",
    "Mathematics",
    "Function Plot & Axes",
    "Cartesian plot with damped sine wave and LaTeX labels",
    "Figure: Damped sine wave",
    `domain math\nsize 520 250\n\naxes(x=[-4, 4], y=[-2, 2], grid=true, xLabel="$x$", yLabel="$y$")\nplot("sin(x) * exp(-0.2*x)", label="$e^{-0.2x}\\\\sin x$", color="#7c3aed")`
  ),
  makeTemplate(
    "math-riemann",
    "Mathematics",
    "Riemann Sum Approximation",
    "Midpoint integration rectangles under curve",
    "Figure: Midpoint Riemann sum",
    `domain math\nsize 520 250\naxes(x=[0, 4.5], y=[0, 5], grid=true)\nriemannSum(fn="0.25*x^2 + 0.5", from=0, to=4, n=8, method="midpoint")`
  ),
  makeTemplate(
    "math-unitcircle",
    "Mathematics",
    "Trigonometric Unit Circle",
    "Angle projection with sin, cos & tan segments",
    "Figure: Unit circle at 60 degrees",
    `domain math\nunitCircle(angle=60, sinCos=true, tan=true)`
  ),
  makeTemplate(
    "math-venn",
    "Mathematics",
    "3-Set Venn Diagram",
    "Set intersections across three subjects",
    "Figure: Three-set Venn diagram",
    `domain math\nvenn(sets=3, labels=["Physics", "Chem", "Math"], intersection="PCM")`
  ),
  makeTemplate(
    "math-surface3d",
    "Mathematics",
    "3D Surface Plot",
    "Isometric 3D ripple surface mesh",
    "Figure: 3D radial sine surface",
    `domain math\nsurface3d("sin(sqrt(x^2 + y^2))", grid=18)`
  ),
  makeTemplate(
    "math-distribution",
    "Mathematics",
    "Normal Distribution",
    "Gaussian bell curve with shaded 1-sigma region",
    "Figure: Standard normal distribution",
    `domain math\ndistribution(type="normal", mu=0, sigma=1, shadeFrom=-1, shadeTo=1)`
  ),
  makeTemplate(
    "math-vecfield",
    "Mathematics",
    "2D Vector Field",
    "Phase portrait with streamlines",
    "Figure: Vector field streamlines",
    `domain math\nvectorField("-y", "x - 0.3*y", density=12, streamlines=true)`
  ),
  makeTemplate(
    "math-complex",
    "Mathematics",
    "Complex Plane Roots",
    "Roots of unity & contour circle",
    "Figure: Complex plane roots of unity",
    `domain math\ncomplexPlane(roots=6, contourRadius=1.2)`
  ),

  // Chemistry (5)
  makeTemplate(
    "chem-molecule",
    "Chemistry",
    "Organic Molecule (Aspirin)",
    "Vector chemical structure rendered via OpenChemLib",
    "Figure: Aspirin (Acetylsalicylic acid)",
    `domain chem\nsize 480 230\n\nmolecule("CC(=O)Oc1ccccc1C(=O)O", x=240, y=115, scale=0.9, label="Aspirin")`
  ),
  makeTemplate(
    "chem-energy",
    "Chemistry",
    "Reaction Energy Diagram",
    "Exothermic activation energy with & without catalyst",
    "Figure: Catalyzed exothermic reaction profile",
    `domain chem\nenergyDiagram(type="exothermic", catalyst=true, title="Reaction Profile")`
  ),
  makeTemplate(
    "chem-bohr",
    "Chemistry",
    "Bohr Atomic Model",
    "Electron shells for Carbon atom",
    "Figure: Carbon Bohr model",
    `domain chem\nbohr(element="C", title="Carbon Atom")`
  ),
  makeTemplate(
    "chem-orbital",
    "Chemistry",
    "sp3 Hybrid Orbital",
    "Tetrahedral atomic orbital geometry",
    "Figure: sp3 hybridized orbital",
    `domain chem\nsize 480 230\norbital(240, 115, type="sp3", label="sp^3")`
  ),
  makeTemplate(
    "chem-reaction",
    "Chemistry",
    "Reversible Reaction Arrow",
    "Equilibrium arrow with reagents & conditions",
    "Figure: Reversible reaction step",
    `domain chem\nsize 480 180\nreactionArrow([120, 90], [360, 90], top="EtOH, H+", bottom="reflux", reversible=true)`
  ),

  // Biology (6)
  makeTemplate(
    "bio-dna",
    "Biology",
    "DNA Double Helix",
    "Macromolecule diagram with base-pair ladder",
    "Figure: DNA Double Helix",
    `domain bio\nsize 500 220\n\ndna(x=250, y=25, length=170, turns=3)`
  ),
  makeTemplate(
    "bio-bilayer",
    "Biology",
    "Phospholipid Bilayer",
    "Cell membrane with embedded proteins",
    "Figure: Fluid mosaic lipid bilayer",
    `domain bio\nsize 500 220\nbilayer(from=[50, 110], to=[450, 110], spacing=15, wave=5, proteins=true)`
  ),
  makeTemplate(
    "bio-neuron",
    "Biology",
    "Motor Neuron & Synapse",
    "Soma, axon, myelin sheath & synaptic cleft",
    "Figure: Motor neuron and synapse",
    `domain bio\nneuron(synapse=true, title="Motor Neuron & Synapse")`
  ),
  makeTemplate(
    "bio-heart",
    "Biology",
    "Human Heart Chambers",
    "Labeled anatomical plate of the heart",
    "Figure: Human heart anatomy",
    `domain bio\nheart(chambers=true, title="Human Heart")`
  ),
  makeTemplate(
    "bio-plant",
    "Biology",
    "Chloroplast Photosynthesis",
    "Light reactions & Calvin cycle overview",
    "Figure: Photosynthesis schematic",
    `domain bio\nplant(type="photosynthesis", title="Photosynthesis")`
  ),
  makeTemplate(
    "bio-brain",
    "Biology",
    "Cortical Brain Lobes",
    "Anatomical view of cerebral lobes",
    "Figure: Cerebral cortical lobes",
    `domain bio\nbrain(view="lobes", title="Cortical Lobes")`
  ),

  // Software Architecture (4)
  makeTemplate(
    "arch-microservices",
    "Architecture",
    "Microservices Architecture",
    "Service nodes & directional flow using ELK layout",
    "Figure: API Gateway & Services",
    `domain arch\ndirection RIGHT\nsize 560 220\n\nnode("client", "Web Client", type="client")\nnode("gw", "API Gateway", type="gateway", sublabel="Auth & Rate Limit")\nnode("db", "PostgreSQL", type="database")\nedge("client", "gw", label="HTTPS")\nedge("gw", "db", label="SQL", style="dashed")`
  ),
  makeTemplate(
    "arch-sequence",
    "Architecture",
    "Sequence Diagram",
    "Lifelines & request/response messages",
    "Figure: Authentication sequence flow",
    `domain arch\nsequenceDiagram(participants=["Client", "API", "DB"], title="Auth Flow")`
  ),
  makeTemplate(
    "arch-automaton",
    "Architecture",
    "Finite State Machine (DFA)",
    "State transitions for binary string automaton",
    "Figure: Binary string DFA",
    `domain arch\nautomaton(title="Binary String DFA")`
  ),
  makeTemplate(
    "arch-neuralnet",
    "Architecture",
    "Neural Network (MLP)",
    "Multi-layer perceptron layer topology",
    "Figure: MLP classifier architecture",
    `domain arch\nneuralNet(type="mlp", layers=[4, 6, 6, 3], title="Classifier Network")`
  ),

  // Data Visualization (7)
  makeTemplate(
    "data-barchart",
    "Data Viz",
    "Quarterly Bar Chart",
    "Grouped bar chart for metrics and reporting",
    "Figure: Quarterly Growth",
    `domain data\nsize 520 250\n\nseries("Revenue", [42, 58, 65, 84])\nseries("Costs", [28, 34, 39, 45])\nbarChart(categories=["Q1", "Q2", "Q3", "Q4"], title="Quarterly Growth", yLabel="Index")`
  ),
  makeTemplate(
    "data-linechart",
    "Data Viz",
    "Smooth Line Chart",
    "Time-series latency trend curve",
    "Figure: Performance Trend",
    `domain data\nsize 520 250\nseries("Latency (ms)", [120, 98, 86, 64])\nlineChart(x=[1, 2, 3, 4], title="Performance Trend", smooth=true)`
  ),
  makeTemplate(
    "data-histogram",
    "Data Viz",
    "Histogram with KDE",
    "Frequency distribution & density curve",
    "Figure: Score distribution histogram",
    `domain data\nhistogram(counts=[4, 9, 15, 12, 6], labels=["0-20", "20-40", "40-60", "60-80", "80-100"], kde=true)`
  ),
  makeTemplate(
    "data-heatmap",
    "Data Viz",
    "Correlation Heatmap",
    "2D matrix with Viridis color scale",
    "Figure: Feature correlation matrix",
    `domain data\nheatmap(matrix=[[1.0, 0.6, 0.2], [0.6, 1.0, 0.5], [0.2, 0.5, 1.0]], rows=["A", "B", "C"], cols=["A", "B", "C"], palette="viridis")`
  ),
  makeTemplate(
    "data-pie",
    "Data Viz",
    "Donut Resource Chart",
    "Proportional breakdown with slices",
    "Figure: Resource allocation",
    `domain data\nslice("Compute", 45, "#7c3aed")\nslice("Storage", 30, "#2563eb")\nslice("Network", 25, "#10b981")\npieChart(title="Resource Allocation", donut=true)`
  ),
  makeTemplate(
    "data-radar",
    "Data Viz",
    "Radar Benchmark Chart",
    "Multi-axis capability comparison",
    "Figure: Multi-axis benchmark",
    `domain data\nseries("v2", [95, 88, 92, 96, 90])\nradarChart(axes=["Speed", "Memory", "Safety", "DX", "Ecosystem"], title="Benchmark")`
  ),
  makeTemplate(
    "data-plot3d",
    "Data Viz",
    "3D Volumetric Bars",
    "Isometric 3D bar visualization",
    "Figure: 3D volumetric bar chart",
    `domain data\nplot3D(mode="bar3d", title="3D Volumetric Bars")`
  ),

  // Geology (5)
  makeTemplate(
    "geo-strata",
    "Geology",
    "Folded Rock Strata",
    "Cross-sectional sedimentary rock layers",
    "Figure: Folded Sedimentary Strata",
    `domain geo\nsize 520 240\n\nlayer("Topsoil", lithology="soil", thickness=0.9)\nlayer("Sandstone", lithology="sandstone", thickness=1.3)\nlayer("Limestone", lithology="limestone", thickness=1.5)\nstrata(foldAmplitude=14, foldFrequency=1.6, title="Folded Anticline")`
  ),
  makeTemplate(
    "geo-fault",
    "Geology",
    "Normal Fault Cross-Section",
    "Hanging wall & footwall displacement",
    "Figure: Normal faulting cross-section",
    `domain geo\nfault(type="normal", throw=28, label="Normal Faulting")`
  ),
  makeTemplate(
    "geo-earth",
    "Geology",
    "Earth Interior Layers",
    "Crust, mantle, outer & inner core",
    "Figure: Earth cross-section",
    `domain geo\nearthLayers(title="Earth Cross-Section")`
  ),
  makeTemplate(
    "geo-block",
    "Geology",
    "3D Geological Block",
    "Isometric block diagram with igneous intrusion",
    "Figure: 3D geological block",
    `domain geo\ngeoBlock(intrusion=true, title="3D Geological Block")`
  ),
  makeTemplate(
    "geo-contour",
    "Geology",
    "Topographic Contour Map",
    "Elevation isolines & terrain relief",
    "Figure: Topographic contour map",
    `domain geo\ncontourMap(rings=6, interval=50, baseElevation=100, title="Topographic Contours")`
  ),
];
