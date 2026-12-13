import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { describe, expect, it } from "vitest";

describe("sanitizeHtml", () => {
	it("preserves allowed formatting, links and images", () => {
		const content = [
			"<h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>",
			"<p><strong>Negrito</strong> e <em>itálico</em></p>",
			"<ul><li>Dados</li></ul><ol><li>Fichas</li></ol>",
			"<blockquote>Citação</blockquote><pre><code>1d20</code></pre>",
			'<a href="HTTP://example.com/guide" title="Guia">Guia</a>',
			'<img src="https://example.com/dice.png" alt="Dados">',
		].join("");

		expect(sanitizeHtml(content)).toBe(content);
	});

	it("removes scripts, iframes and event handlers", () => {
		const content = [
			"<script>scriptContent()</script>",
			'<iframe src="https://example.com/frame">iframe content</iframe>',
			'<p onclick="clickHandler()"><strong>Texto</strong></p>',
			'<img src="https://example.com/image.png" ONERROR="errorHandler()">',
		].join("");

		expect(sanitizeHtml(content)).toBe(
			'<p><strong>Texto</strong></p><img src="https://example.com/image.png">',
		);
	});

	it.each([
		"javascript&#58;void(0)",
		"data:image/png;base64,AA==",
		"mailto:guide@example.com",
		"//example.com/guide",
		"/guide",
		"#guide",
		"https://",
	])("removes non-HTTP(S) or invalid URLs (%s)", (url) => {
		expect(sanitizeHtml(`<a href="${url}">Guia</a><img src="${url}">`)).toBe(
			"<a>Guia</a><img>",
		);
	});
});
