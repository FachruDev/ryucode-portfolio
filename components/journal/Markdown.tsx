import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Uploaded images carry their size in the URL fragment (`#1200x800`, added by the CMS),
// so the page reserves the right space before the image loads.
function parseSize(src: string) {
  const match = src.match(/#(\d{1,5})x(\d{1,5})$/);
  return match ? { width: Number(match[1]), height: Number(match[2]), url: src.slice(0, match.index) } : { url: src };
}

const components: Components = {
  img: ({ src, alt }) => {
    if (typeof src !== "string") return null;
    const { url, width, height } = parseSize(src);
    return (
      <span className="md-figure">
        {/* eslint-disable-next-line @next/next/no-img-element -- object storage images with known size */}
        <img src={url} alt={alt ?? ""} width={width} height={height} loading="lazy" decoding="async" />
        {alt ? <span className="md-caption mono muted">{alt}</span> : null}
      </span>
    );
  },
  a: ({ href, children }) => {
    const external = typeof href === "string" && /^https?:\/\//.test(href);
    return (
      <a href={href} {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}>
        {children}
      </a>
    );
  },
};

/** Journal body. Raw HTML in the text is dropped, never rendered. */
export function Markdown({ source }: { source: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
      {source}
    </ReactMarkdown>
  );
}
