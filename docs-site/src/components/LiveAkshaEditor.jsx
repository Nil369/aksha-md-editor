import { useEffect, useState } from "react";
import { useColorMode } from "@docusaurus/theme-common";
import { MarkdownEditor } from "aksha-md-editor";
import "aksha-md-editor/styles.css";
import { Download, Moon, Sun, Sparkles, Atom, Calculator } from "lucide-react";

const MODULE_GUIDE_MARKDOWN = `<div style="background:#0a6df7; color:white; padding:12px 18px; border-radius:8px; font-size:22px; text-align:center;">
<b>AKSHA DOCS</b><br/>
<span style="font-size:14px;">COMPLETE FEATURE GUIDE | MARKDOWN + ADVANCED STYLING </span>
</div>

<div style="background:#F0F9FF; border-left:5px solid #38BDF8; padding:8px 14px; margin-top:12px;">
<b>CORE IDEA:</b> Aksha Doc lets you write notes, tutorials and handbooks in plain Markdown, add HTML styling when you want boxes and colours, and export everything as a PDF. This document is written in Aksha Doc, so everything you see on this page is a live example of a feature.
</div>

Welcome! This guide moves from the simplest features to the most advanced ones. Read it top to bottom, or jump to the module you need. Every example is real content, so you can copy any part into your own document and replace the text.

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE I</b> &nbsp;|&nbsp; Markdown Basics
</div>

## Headings

Headings are made with \`#\` symbols at the start of a line. One \`#\` is the biggest, six \`#\` the smallest. The headings in this guide (like the one above) are real Markdown headings. They give your document structure and make long PDFs easy to scan.

## Text Formatting

Plain text is just typed. To stress a point, use **bold text** for key terms, *italic text* for emphasis, and ***bold and italic*** for the most important words. Use ~~strikethrough~~ for things that are no longer true, and \`inline code\` for commands, file names and variables like \`$config['key']\` or \`npm install\`.

## Lists

Bullet points are perfect for related ideas that have no order:

- Frontend
  - HTML
  - CSS
  - JavaScript
    - React
    - Next.js
- Backend
  - Node.js
  - PHP

Numbered lists are for steps that must happen in sequence:

1. Open Aksha Doc
2. Write your notes in Markdown
3. Check the live preview
   1. Fix any broken formatting
   2. Add tables, code and diagrams
4. Export to PDF

Task lists work like a checklist or revision tracker:

- [x] Write the introduction
- [x] Add code examples
- [ ] Add diagrams
- [ ] Proofread and export

## Blockquotes

A blockquote sets a passage apart. It is useful for definitions, quotations or a teacher's remark.

> Programs must be written for people to read, and only incidentally for machines to execute.
> This quote can span as many lines as you like.

## Links and Images

Links are written as text plus a URL, like this: [Visit GitHub](https://github.com) or [Aksha Doc on GitHub](https://github.com/Nil369/aksha-md-editor).

Images can be inserted with an HTML \`img\` tag when you need to control the size:

<img src="https://cdn.pixabay.com/photo/2022/01/30/13/33/github-6980894_960_720.png" style="width:150px; height:150px;"/>

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE II</b> &nbsp;|&nbsp; Tables
</div>

## Markdown Tables

The quickest way to build a table. Use \`|\` between columns and a row of dashes under the header.

| Feature | Description |
| ------- | ----------- |
| Live Preview | Real-time rendered output |
| KaTeX Support | Render math expressions |
| Mermaid Diagrams | Draw flowcharts from text |
| PDF Export | Download your document as PDF |
| Merge PDF | Merge PDFs using Aksha Merger |
| Mobile Responsive | Mobile-friendly design for all devices |
| Security | Files are processed securely and automatically deleted after 45 minutes |

Colons in the separator row control alignment:

| Language | Typing | Runs by | Difficulty |
| :------- | :----: | :-----: | ---------: |
| C | Static | Compiler | Hard |
| C++ | Static | Compiler | Hard |
| Java | Static | JVM | Medium |
| Python | Dynamic | Interpreter | Easy |
| JavaScript | Dynamic | Engine / Browser | Easy |
| PHP | Dynamic | Server interpreter | Easy |

## Styled Tables with HTML

When you want a coloured header and alternating rows, write the table in HTML. Here is an example of the SMART goals table:

<table style="width:100%; border-collapse:collapse;">
<tr style="background:#0a6df7; color:white;">
<th style="padding:8px; text-align:left;">Letter</th>
<th style="padding:8px; text-align:left;">Meaning</th>
<th style="padding:8px; text-align:left;">Explanation</th>
</tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;"><b>S</b></td><td style="padding:8px;">Specific</td><td style="padding:8px;">Clearly defines what is to be achieved.</td></tr>
<tr><td style="padding:8px;"><b>M</b></td><td style="padding:8px;">Measurable</td><td style="padding:8px;">Progress can be tracked.</td></tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;"><b>A</b></td><td style="padding:8px;">Achievable</td><td style="padding:8px;">Realistic with available resources.</td></tr>
<tr><td style="padding:8px;"><b>R</b></td><td style="padding:8px;">Relevant</td><td style="padding:8px;">Supports broader objectives.</td></tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;"><b>T</b></td><td style="padding:8px;">Time-bound</td><td style="padding:8px;">Has a definite deadline.</td></tr>
</table>

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE III</b> &nbsp;|&nbsp; Code Snippets in Six Languages
</div>

Code goes inside a fenced block: three backticks, then the language name, then your code. The language name turns on syntax highlighting. To show that the same idea works everywhere, every snippet below solves the same problem, calculating the **factorial** of a number using recursion.

<div style="background:#F5F3FF; border-left:5px solid #8B5CF6; padding:8px 14px; margin-top:8px;">
<b>DEFINITION:</b> The factorial of a number n, written n!, is the product of all positive whole numbers up to n. For example, 5! = 5 × 4 × 3 × 2 × 1 = 120.
</div>

## C

\`\`\`c
#include <stdio.h>

int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main(void) {
    int n = 5;
    printf("Factorial of %d is %d\\n", n, factorial(n));
    return 0;
}
\`\`\`

## C++

\`\`\`cpp
#include <iostream>
using namespace std;

int factorial(int n) {
    return (n <= 1) ? 1 : n * factorial(n - 1);
}

int main() {
    int n = 5;
    cout << "Factorial of " << n << " is " << factorial(n) << endl;
    return 0;
}
\`\`\`

## Java

\`\`\`java
public class Factorial {
    static int factorial(int n) {
        return (n <= 1) ? 1 : n * factorial(n - 1);
    }

    public static void main(String[] args) {
        int n = 5;
        System.out.println("Factorial of " + n + " is " + factorial(n));
    }
}
\`\`\`

## Python

\`\`\`python
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

n = 5
print(f"Factorial of {n} is {factorial(n)}")
\`\`\`

## JavaScript

\`\`\`javascript
function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

const n = 5;
console.log(\`Factorial of \${n} is \${factorial(n)}\`);
\`\`\`

## PHP

\`\`\`php
<?php
function factorial($n) {
    return ($n <= 1) ? 1 : $n * factorial($n - 1);
}

$n = 5;
echo "Factorial of $n is " . factorial($n) . "\\n";
?>
\`\`\`

<div style="background:#F0FDF4; border-left:5px solid #22C55E; padding:8px 14px; margin-top:8px;">
<b>KEY POINTS</b>
<ul>
<li>Every language needs a <b>base case</b> (<code>n &lt;= 1</code>) so the recursion stops</li>
<li>C, C++ and Java are statically typed, so types are written (<code>int n</code>)</li>
<li>Python, JavaScript and PHP are dynamically typed, so no type is needed</li>
<li>PHP variables always begin with <code>$</code>, and special characters inside code blocks are safe</li>
</ul>
</div>

<div style="background:#FFFBEB; border-left:5px solid #F59E0B; padding:8px 14px; margin-top:8px;">
<b>⭐ EXAM TIP:</b> Examiners often ask for the base case and the recursive case separately. Write them on two different lines.
</div>

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE IV</b> &nbsp;|&nbsp; Math with KaTeX
</div>

Mathematical expressions are written between dollar signs. Use **single dollar signs** for a short expression inside a sentence, and **double dollar signs** for a centred equation on its own line. Two rules keep your notes clean: write plain variable names as \`inline code\`, and **never put mathematical expressions inside tables**.

<div style="background:#FEF2F2; border-left:5px solid #EF4444; padding:8px 14px; margin-top:8px;">
<b>⚠️ COMMON MISTAKES</b>
<ol>
<li><b>Maths inside tables.</b> A table cannot render a mathematical expression. Keep table cells to plain text or inline code, and write the expression on its own line, outside the table, with double dollar signs.</li>
<li><b>Dollar signs around a single variable.</b> A lone letter between dollar signs, or two of them close together in one sentence, may not render. The dollar signs then stay on the page as plain text. Write the variable as inline code instead.</li>
<li><b>Dollar amounts.</b> A normal price such as "5 and 10 dollars" written with <code>$</code> signs can be mistaken for maths. If it renders strangely, escape the sign with a backslash.</li>
</ol>
</div>

## Inline Math (Expressions in a Sentence)

Use single dollar signs when the sentence contains a real expression:

- **Einstein's equation**: $E = mc^2$
- **Pythagorean theorem**: $c = \\pm\\sqrt{a^2 + b^2}$
- **Quadratic formula**: $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$
- **Factorial**: $n! = n \\times (n-1)!$
- **Area of a circle**: $A = \\pi r^2$
- **Ohm's law**: $V = IR$

## Single Variables in a Sentence

When you only need to name a variable, such as \`x\`, \`y\` or \`n\`, write it as inline code with backticks. Put the dollar signs around the **expression** that uses them.

- Let \`x\` and \`y\` be two numbers. Their sum is $(x + y)$.
- Let \`a\`, \`b\` and \`c\` be the sides of a triangle, where \`c\` is the longest.
- If \`P\`, \`Q\`, \`R\` and \`T\` are in proportion, then $P/Q = R/T$.
- The value of \`n\` must be positive, so $n \\geq 1$.

Avoid the left form and write the right form instead:

- Avoid \`$x$ and $y$\`, write \`x\` and \`y\`
- Avoid \`Let $n$ be a number\`, write Let \`n\` be a number

## Display Math (Centred Equations)

Use double dollar signs when an equation deserves its own line. It is centred and larger, which makes it easy to spot. Put a blank line before and after it.

If \`P\`, \`Q\`, \`R\` and \`T\` are in proportion, the ratio of \`P\` to \`Q\` equals the ratio of \`R\` to \`T\`:

$$\\frac{P}{Q} = \\frac{R}{T}$$

Cross-multiplying gives:

$$P \\times T = Q \\times R$$

More examples:

$$\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}$$

$$\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}$$

$$n! = \\prod_{k=1}^{n} k$$

$$\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i$$

$$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$$

$$A = P\\left(1 + \\frac{r}{n}\\right)^{nt}$$

<div style="background:#FDF2F8; border-left:5px solid #EC4899; padding:8px 14px; margin-top:8px;">
<b>🧠 REMEMBER:</b> Names in <code>backticks</code>, short expressions in single dollar signs, big equations in double dollar signs, and never any maths inside a table.
</div>


---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE V</b> &nbsp;|&nbsp; Diagrams with Mermaid &amp; Aksha Diagrams
</div>

A diagram is written as text inside a code block marked \`mermaid\` or \`ad\`, and Aksha Doc draws it for you. Here is a decision flowchart:

<br/>

\`\`\`mermaid
flowchart TD
  A[Start] --> B{Decision}
  B -- Yes --> C[Do]
  B -- No  --> D[Skip]
\`\`\`

<br/>

And here is a publication-quality vector SVG using \`aksha-diagrams\`:

\`\`\`ad center caption="Figure 1: Mass-spring harmonic oscillator"
domain physics
size 520 220

wall(40, 35, 150, orientation="vertical")
spring(from=[40, 110], to=[210, 110], coils=9, label="$k$")
mass(210, 76, 86, 68, label="$m$")
vector([296, 110], [430, 110], label="$F = -kx$", color="#ef4444")
\`\`\`

<div style="background:#F0FDFA; border-left:5px solid #14B8A6; padding:8px 14px; margin-top:8px;">
<b>EXAMPLE:</b> Use <code>flowchart TD</code> for top-to-bottom and <code>flowchart LR</code> for left-to-right. Use <code>\`\`\`ad</code> blocks for Physics, Chemistry, Math, Biology, Architecture, Data Viz, and Geology!
</div>

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE VI</b> &nbsp;|&nbsp; Advanced Styling with HTML
</div>

Markdown on its own has no colours or boxes. But Aksha Doc also understands HTML with inline styles, so you can build banners, section headers and callout boxes. You have already seen them throughout this guide. Here is the complete toolkit.

## Header Hierarchy

The page title banner at the top of this guide, the module banners, and the headers below are all styled blocks. Together they make a four-level hierarchy:

<div style="background:#0a6df7; color:white; padding:12px 18px; border-radius:8px; font-size:22px; text-align:center;">
<b>LEVEL 1: SUBJECT BANNER</b><br/>
<span style="font-size:14px;">Used once at the top of a document</span>
</div>

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE</b> &nbsp;|&nbsp; Level 2: Module or Chapter
</div>

<div style="background:#E0F2FE; color:#0C4A6E; padding:8px 14px; border-radius:6px; border-bottom:3px solid #0284C7; font-size:16px; margin-top:18px;">
<b>1. Level 3: Topic Name</b>
</div>

<div style="border-left:4px solid #0284C7; padding:4px 12px; margin-top:12px; font-size:15px; color:#0C4A6E;">
<b>1.1 Level 4: Sub-topic Name</b>
</div>

## Callout Boxes

Each callout has one job, and its colour tells you which one at a glance.

<div style="background:#F0F9FF; border-left:5px solid #38BDF8; padding:8px 14px; margin-top:8px;">
<b>CORE IDEA:</b> The one-line summary of a topic. Blue means structure and big ideas.
</div>

<div style="background:#F5F3FF; border-left:5px solid #8B5CF6; padding:8px 14px; margin-top:8px;">
<b>DEFINITION:</b> The precise meaning of a term. Purple means definitions.
</div>

<div style="background:#F0FDF4; border-left:5px solid #22C55E; padding:8px 14px; margin-top:8px;">
<b>KEY POINTS</b>
<ul>
<li>The main content of a topic</li>
<li>Green means facts worth remembering</li>
<li>Lists inside a box use HTML tags</li>
</ul>
</div>

<div style="background:#F0FDFA; border-left:5px solid #14B8A6; padding:8px 14px; margin-top:8px;">
<b>EXAMPLE:</b> A real-life scenario that makes the idea stick. Teal means examples.
</div>

<div style="background:#FFFBEB; border-left:5px solid #F59E0B; padding:8px 14px; margin-top:8px;">
<b>⭐ EXAM TIP:</b> Something examiners ask often. Amber means important.
</div>

<div style="background:#FEF2F2; border-left:5px solid #EF4444; padding:8px 14px; margin-top:8px;">
<b>⚠️ COMMON MISTAKE:</b> What people often get wrong. Red means warning.
</div>

<div style="background:#FDF2F8; border-left:5px solid #EC4899; padding:8px 14px; margin-top:8px;">
<b>🧠 REMEMBER:</b> A mnemonic or memory trick. Pink means recall.
</div>

<div style="background:#1E293B; color:#E2E8F0; border-left:5px solid #64748B; padding:8px 14px; margin-top:8px; font-family:monospace;">
<b>NOTE:</b> A technical detail, command or syntax. Dark means technical.
</div>

## Colour Legend

<table style="width:100%; border-collapse:collapse; margin-top:10px;">
<tr style="background:#0a6df7; color:white;">
<th style="padding:8px; text-align:left;">Colour</th>
<th style="padding:8px; text-align:left;">Meaning</th>
</tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;">🔵 Blue</td><td style="padding:8px;">Structure and core ideas</td></tr>
<tr><td style="padding:8px;">🟣 Purple</td><td style="padding:8px;">Definitions</td></tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;">🟢 Green</td><td style="padding:8px;">Key points</td></tr>
<tr style="background:#F0F9FF;"><td style="padding:8px;">🟡 Amber</td><td style="padding:8px;">Exam tips</td></tr>
<tr><td style="padding:8px;">🔴 Red</td><td style="padding:8px;">Mistakes and warnings</td></tr>
<tr><td style="padding:8px;">⚫ Dark</td><td style="padding:8px;">Technical notes</td></tr>
</table>

## Coloured Headings and Centred Text

You can colour any Markdown heading with a \`span\`:

### <span style="color: red">A red heading for warnings</span>

### <span style="color: green">A green heading for do's</span>

### <span style="color: #0284C7">A blue heading for notes</span>

<div align="center">
<h3>Centred content works with a simple <code>align</code> attribute</h3>
<p>Useful for titles, quotes, and footers.</p>
</div>

<div style="background:#FEF2F2; border-left:5px solid #EF4444; padding:8px 14px; margin-top:8px;">
<b>⚠️ THREE RULES FOR STYLED BLOCKS</b>
<ol>
<li>Leave a blank line before and after every HTML block.</li>
<li>Inside an HTML block use HTML tags (<code>&lt;b&gt;</code>, <code>&lt;ul&gt;</code>), because Markdown symbols are usually not processed there.</li>
<li>Close every tag. One missing <code>&lt;/div&gt;</code> can break everything below it.</li>
</ol>
</div>

<div style="background:#FDF2F8; border-left:5px solid #EC4899; padding:8px 14px; margin-top:8px;">
<b>🧠 REMEMBER:</b> Blank line, HTML block, blank line. HTML tags inside, Markdown outside.
</div>

---

<div style="background:#1E3A8A; color:white; padding:10px 16px; border-radius:6px; font-size:18px; margin-top:24px;">
<b>MODULE VII</b> &nbsp;|&nbsp; Export, Merge and Security
</div>

## PDF Export

When your document looks right in the live preview, export it as a PDF. Before exporting, check that:

- [ ] Every heading, list and table looks correct in the preview
- [ ] No styled block is broken (a missing closing tag shows as odd spacing)
- [ ] Images load
- [ ] Code blocks and diagrams are complete

To start a new page at a specific point, such as the start of a module, add a page-break block. If your exporter ignores it, simply remove it.

Like this:

\`\`\`html
<div style="page-break-after:always;"></div>
\`\`\`


## Merge PDF with Aksha Merger

Aksha Merger combines several PDFs into one file. Typical uses:

- Exported notes for several modules merged into one revision PDF
- A cover page, a report and an appendix merged into one submission
- Multiple assignment parts merged into a single upload

Name your files in order (\`01-intro.pdf\`, \`02-module-1.pdf\`, \`03-module-2.pdf\`) so the sequence is easy to choose.


<br/>

## Editable Templates & One-Click PDF Themes

Open the **Templates** bar at the top of the editor to load ready-made, fully editable handbooks across subjects and languages:

- **PCMB & Coding:** Physics, Chemistry, Mathematics, Biology, Python, and Web Development
- **Commerce & Humanities:** Business Studies, Cost & Tax, and History
- **Multi-Language Support:** English, Bengali (বাংলা), Hindi (हिन्दी), Japanese (日本語), Chinese (中文), Korean (한국어), and Russian (Русский)
- **One-Click Themes:** Switch between Solid, Gradient, or Custom Editable color themes across all banners, borders, and callouts from the **Theme** menu

## Edit Word Documents with Aksha Docx

Need to work with \`.docx\` files instead of Markdown? Switch to **Docx** from the top navigation bar:

- Create a rich Word document from scratch right in your browser
- Open existing \`.docx\` files, edit formatting and layout visually, and export back as \`.docx\`

---


<div style="text-align:center; margin-top:32px; padding:18px 14px; border-top:2px solid #38BDF8; background:#F0F9FF; border-radius:8px;">
<h3 style="margin:0; color:#0A6DF7;">
<strong>Enjoy Writing with Aksha Doc! ✨</strong>
</h3>

<p style="margin:8px 0 14px; color:#475569;">
Made with ❤️ by <b style="color:#9516FF;">Akash Halder</b>
</p>

<div style="display:flex; justify-content:center; align-items:center; flex-wrap:wrap; gap:12px;">
<a href="https://github.com/Nil369/aksha-md-editor" style="display:inline-block; padding:8px 14px; background:#0A6DF7; color:white; text-decoration:none; border-radius:6px;">⭐ Star us on GitHub</a>
<a href="https://aksha-md-editor-docs.akashhalder.in/" style="display:inline-block; padding:8px 14px; background:#1E293B; color:white; text-decoration:none; border-radius:6px;">📜 Visit the Docs</a>
</div>

</div>
`;

const PRESETS = {
  showcase: {
    label: "Complete Feature Guide",
    icon: Sparkles,
    content: MODULE_GUIDE_MARKDOWN,
  },
  diagrams: {
    label: "Aksha Diagrams",
    icon: Atom,
    content: `# Aksha Diagrams Showcase

Click **Diagrams** in the toolbar to browse 47+ vector diagrams with live mini SVG previews across 7 domains!

## 1. Software Architecture

\`\`\`ad center caption="Microservices Request Flow"
domain arch
direction RIGHT
size 560 220

node("client", "Web Client", type="client")
node("gw", "API Gateway", type="gateway", sublabel="Rate Limit & JWT")
node("db", "PostgreSQL", type="database")
edge("client", "gw", label="HTTPS")
edge("gw", "db", label="SQL", style="dashed")
\`\`\`

## 2. Organic Chemistry

\`\`\`ad left width="48%" caption="Aspirin Structure"
domain chem
size 420 220

molecule("CC(=O)Oc1ccccc1C(=O)O", x=210, y=110, scale=0.9, label="Aspirin")
\`\`\`

Newspaper-style text wrapping works right inside Markdown! On mobile screens, floated figures automatically stack cleanly for comfortable reading.

## 3. Data Visualization

\`\`\`ad center caption="Quarterly Metrics"
domain data
size 520 240

series("Revenue", [42, 58, 65, 84])
series("Costs", [28, 34, 39, 45])
barChart(categories=["Q1", "Q2", "Q3", "Q4"], title="Quarterly Growth", yLabel="Index")
\`\`\`
`,
  },
  math: {
    label: "Math & Tables",
    icon: Calculator,
    content: `# Technical Notes & Mathematics

## Calculus & Physics

The wave equation in one spatial dimension:

$$\\frac{\\partial^2 u}{\\partial t^2} = c^2 \\frac{\\partial^2 u}{\\partial x^2}$$

$$\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}$$

\`\`\`ad center caption="Damped Sine Wave"
domain math
size 520 250

axes(x=[-4, 4], y=[-2, 2], grid=true, xLabel="$x$", yLabel="$y$")
plot("sin(x) * exp(-0.2*x)", label="$e^{-0.2x}\\\\sin x$", color="#4f46e5")
\`\`\`
`,
  },
};

export default function LiveAkshaEditor() {
  const { colorMode, setColorMode } = useColorMode();
  const [activePreset, setActivePreset] = useState("showcase");
  const [markdown, setMarkdown] = useState(PRESETS.showcase.content);
  const [isMobile, setIsMobile] = useState(false);

  const theme = colorMode === "dark" ? "dark" : "light";

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleSelectPreset = (key) => {
    setActivePreset(key);
    setMarkdown(PRESETS[key].content);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aksha-${activePreset}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          marginBottom: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            alignItems: "center",
          }}
        >
          {Object.entries(PRESETS).map(([key, item]) => {
            const Icon = item.icon;
            const active = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectPreset(key)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 13px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  border: active
                    ? "1px solid #4f46e5"
                    : "1px solid rgba(148, 163, 184, 0.35)",
                  background: active
                    ? "linear-gradient(135deg, #4f46e5, #6366f1)"
                    : "rgba(148, 163, 184, 0.08)",
                  color: active ? "#ffffff" : "inherit",
                  transition: "all 0.15s ease",
                }}
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={() =>
              setColorMode(colorMode === "dark" ? "light" : "dark")
            }
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 13px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              border: "1px solid rgba(148, 163, 184, 0.35)",
              background: theme === "dark" ? "#0f1523" : "#f8fafc",
              color: theme === "dark" ? "#f1f5f9" : "#0f172a",
            }}
          >
            {theme === "light" ? <Moon size={14} /> : <Sun size={14} />}
            <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              border: "none",
              background: "#4f46e5",
              color: "#ffffff",
            }}
          >
            <Download size={14} />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      <div
        style={{
          height: isMobile ? "520px" : "680px",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 20px 50px -12px rgba(0, 0, 0, 0.25)",
        }}
      >
        <MarkdownEditor
          value={markdown}
          onChange={setMarkdown}
          theme={theme}
          height={isMobile ? "520px" : "680px"}
          defaultViewMode={isMobile ? "edit" : "split"}
        />
      </div>
    </div>
  );
}
