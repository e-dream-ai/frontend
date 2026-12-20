import { json } from "@codemirror/lang-json";
import { linter } from "@codemirror/lint";
import { materialDark } from "@uiw/codemirror-theme-material";
import { EditorState, EditorView } from "@uiw/react-codemirror";
import { expect, it } from "vitest";

// CodeMirror throws "Unrecognized extension value" when its packages resolve
// to different copies of @codemirror/state, which crashes every page that has
// the prompt editor. A lockfile update can cause that without a type error.
it("builds the prompt editor's extensions with one copy of @codemirror/state", () => {
  const extensions = [
    json(),
    linter(() => []),
    materialDark,
    EditorView.lineWrapping,
  ];

  expect(() => EditorState.create({ doc: "{}", extensions })).not.toThrow();
});
