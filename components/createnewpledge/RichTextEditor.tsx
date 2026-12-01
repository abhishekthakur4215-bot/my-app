"use client";

import { useEffect, useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  useEffect(() => {
    if (
      editorRef.current &&
      editorRef.current.innerHTML !== value
    ) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const saveSelection = () => {
    const selection = window.getSelection();

    if (
      selection &&
      selection.rangeCount > 0 &&
      editorRef.current?.contains(selection.anchorNode)
    ) {
      savedRangeRef.current =
        selection.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const selection = window.getSelection();

    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  };

  const handleFormat = (command: string) => {
    editorRef.current?.focus();
    restoreSelection();

    if (command === "createLink") {
      const url = window.prompt("Enter URL:");

      if (!url) return;

      let validUrl = url.trim();

      if (!/^https?:\/\//i.test(validUrl)) {
        validUrl = `https://${validUrl}`;
      }

      try {
        new URL(validUrl);

        restoreSelection();

        document.execCommand(
          "createLink",
          false,
          validUrl
        );
      } catch {
        alert("Please enter a valid URL");
        return;
      }
    } else {
      document.execCommand(command, false);
    }

    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      saveSelection();
    }
  };

  return (
    <div className="new-pledge-editor">
      <div className="new-pledge-editor-toolbar">
        <button
          type="button"
          onMouseDown={(e) => {
            saveSelection();
            e.preventDefault();
          }}
          onClick={() => handleFormat("bold")}
          title="Bold"
        >
          <b>Bold</b>
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            saveSelection();
            e.preventDefault();
          }}
          onClick={() => handleFormat("italic")}
          title="Italic"
        >
          <i>Italic</i>
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            saveSelection();
            e.preventDefault();
          }}
          onClick={() => handleFormat("createLink")}
          title="Insert Link"
        >
          Link
        </button>
      </div>

      <div
        ref={editorRef}
        className="new-pledge-rich-editor"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={(e) => {
          onChange(e.currentTarget.innerHTML);
          saveSelection();
        }}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
      />
    </div>
  );
}