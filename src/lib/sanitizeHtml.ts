import DOMPurify from "isomorphic-dompurify";

const allowedTags = [
	"p",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"ul",
	"ol",
	"li",
	"a",
	"strong",
	"em",
	"blockquote",
	"code",
	"pre",
	"img",
];

DOMPurify.addHook("uponSanitizeAttribute", (node, attribute) => {
	if (attribute.attrName !== "href" && attribute.attrName !== "src") return;

	const expectedTag = attribute.attrName === "href" ? "A" : "IMG";
	const value = attribute.attrValue;
	attribute.keepAttr =
		node.nodeName === expectedTag &&
		/^https?:\/\//i.test(value) &&
		URL.canParse(value);
});

export function sanitizeHtml(content: string): string {
	return DOMPurify.sanitize(content, {
		ALLOWED_TAGS: allowedTags,
		ALLOWED_ATTR: ["href", "src", "alt", "title"],
		ALLOW_DATA_ATTR: false,
		ALLOW_ARIA_ATTR: false,
	});
}
