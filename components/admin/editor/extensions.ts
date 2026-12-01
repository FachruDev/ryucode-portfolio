import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";

/** Links the journal accepts: https, mailto, and paths on this site (/jurnal/...). */
export function isAllowedLink(url: string) {
  return /^https:\/\/[^\s]+$/i.test(url) || /^mailto:[^\s@]+@[^\s@]+$/i.test(url) || /^\/(?!\/)[^\s]*$/.test(url);
}

/**
 * Only what the journal page styles: section headings (h2), bold, italic, links, quotes, lists,
 * separators and uploaded images. Everything else is left out so a paste from another site
 * cannot bring in formatting the page would show badly. The document is stored as Markdown.
 *
 * `imageBase` is the public URL of our own bucket. Pasted images from anywhere else are dropped:
 * the site's Content Security Policy would block them anyway.
 */
export function editorExtensions(imageBase: string) {
  return [
    StarterKit.configure({
      heading: { levels: [2] },
      code: false,
      codeBlock: false,
      strike: false,
      underline: false,
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        protocols: ["mailto"],
        isAllowedUri: (url) => isAllowedLink(url),
        HTMLAttributes: { rel: "noopener noreferrer", target: null },
      },
    }),
    Image.extend({
      parseHTML() {
        return [{ tag: "img[src]", getAttrs: (el) => (imageBase && el.getAttribute("src")?.startsWith(`${imageBase}/`) ? null : false) }];
      },
    }).configure({ inline: false, allowBase64: false }),
    Placeholder.configure({ placeholder: "Mulai menulis. Pilih teks untuk menebalkan, memiringkan, atau menautkannya." }),
    Markdown,
  ];
}
