import { useState } from "react";
import { jsPDF } from "jspdf";
import "./App.css";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(
  /\/$/,
  ""
);
const MAX_INPUT_CHARS = 8000;

function App() {
  const [text, setText] = useState("");
  const [action, setAction] = useState("summarize");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copyFeedback, setCopyFeedback] = useState("");

  function sanitizeFileSegment(value) {
    return value.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  }

  function createFileName(extension) {
    const date = new Date().toISOString().slice(0, 10);
    const safeAction = sanitizeFileSegment(action);
    return `ai-text-${safeAction}-${date}.${extension}`;
  }

  function handleExportWord() {
    if (!result) return;

    const escapedResult = result
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br />");

    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>AI Text Assistant Result</title>
        </head>
        <body>
          <h1>AI Text Assistant Result</h1>
          <h2>Action: ${action}</h2>
          <p>${escapedResult}</p>
        </body>
      </html>
    `;

    const blob = new Blob([html], {
      type: "application/msword;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = createFileName("doc");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleExportPdf() {
    if (!result) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 16;
    const usableWidth = pageWidth - margin * 2;
    const lineHeight = 8;

    doc.setFontSize(16);
    doc.text("AI Text Assistant Result", margin, 20);
    doc.setFontSize(12);
    doc.text(`Action: ${action}`, margin, 30);

    const lines = doc.splitTextToSize(result, usableWidth);
    let y = 40;

    lines.forEach((line) => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    doc.save(createFileName("pdf"));
  }

  async function handleCopyResult() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopyFeedback("Copied");
      setTimeout(() => setCopyFeedback(""), 1500);
    } catch {
      setCopyFeedback("Copy failed");
      setTimeout(() => setCopyFeedback(""), 1500);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/assist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text, action }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setResult(data.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <div className="card">
        <div className="title-row">
          <img
            className="title-logo"
            src="/ai-powered-support.png"
            alt="AI Text Assistant logo"
          />
          <h1>AI Text Assistant</h1>
        </div>
        <p className="subtitle">
          Paste text, choose an action, and get an AI-powered result.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Paste text</label>
          <textarea
            rows="10"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={MAX_INPUT_CHARS}
            placeholder="Paste your text here..."
          />
          <div className="field-helper">
            {text.length}/{MAX_INPUT_CHARS} characters
          </div>

          <label>Choose action</label>
          <select value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="summarize">Summarize</option>
            <option value="rewrite">Rewrite</option>
            <option value="explain">Explain</option>
            <option value="ideas">Generate ideas</option>
          </select>

          <button type="submit" disabled={loading || !text.trim()}>
            {loading ? "Working..." : "Run"}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {result && (
          <div className="result">
            <h2>Result</h2>
            <p>{result}</p>
            <div className="export-actions">
              <button type="button" className="export-btn" onClick={handleCopyResult}>
                {copyFeedback || "Copy result"}
              </button>
              <button type="button" className="export-btn" onClick={handleExportWord}>
                Export to Word
              </button>
              <button type="button" className="export-btn" onClick={handleExportPdf}>
                Export to PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
