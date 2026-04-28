import { useEffect, useState } from "react";
import "./App.css";
import { createClient } from "contentful";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";

// App.jsx
// - Fetches a single Contentful entry and renders a landing page
// - Renders header image, rich-text description, a 10-item gallery and a footer
// - Includes a small safe HTML-to-React parser for image credits
// - Implements a lightbox overlay for viewing images

// Safely parse a small subset of HTML into React elements.
// Allows text, <a>, <strong>, <b>, <em>, <i>, <br>. Strips or
// neutralizes other tags to avoid XSS and to avoid using
// dangerouslySetInnerHTML.
function renderHtmlSafe(html) {
  if (!html) return null;
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");

    const mapNode = (node, idx) => {
      const nodeType = node.nodeType;
      if (nodeType === Node.TEXT_NODE) return node.textContent;
      if (nodeType !== Node.ELEMENT_NODE) return null;

      const tag = node.tagName.toLowerCase();
      const children = Array.from(node.childNodes).map((n, i) => mapNode(n, i));

      if (tag === "a") {
        const href = node.getAttribute("href") || "";
        // Only allow http(s) and mailto links
        const safeHref = /^(https?:|mailto:)/i.test(href) ? href : null;
        return (
          <a
            key={idx}
            href={safeHref || undefined}
            target="_blank"
            rel="noopener noreferrer">
            {children}
          </a>
        );
      }

      if (tag === "br") return <br key={idx} />;
      if (tag === "strong" || tag === "b")
        return <strong key={idx}>{children}</strong>;
      if (tag === "em" || tag === "i") return <em key={idx}>{children}</em>;

      // For p/div/span we render children only inside a span to avoid
      // introducing unexpected block structure inside our small meta area.
      if (tag === "p" || tag === "div" || tag === "span")
        return <span key={idx}>{children}</span>;

      // Unknown tags -> strip but keep children
      return <span key={idx}>{children}</span>;
    };

    return Array.from(doc.body.childNodes).map((n, i) => mapNode(n, i));
  } catch (e) {
    // If parsing fails, fall back to raw text
    console.error("Error parsing HTML:", e);
    return html;
  }
}

// Custom hook: lock body scroll when `active` is true.
// Used to prevent background scrolling while the lightbox is open.
function useLockBodyScroll(active) {
  useEffect(() => {
    if (!active) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [active]);
}

export default function App() {
  // `data` stores the Contentful entry. `lightbox` stores the selected image.
  const [data, setData] = useState();
  const [lightbox, setLightbox] = useState(null);

  // Prevent background scroll when lightbox open
  useLockBodyScroll(!!lightbox);

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox]);

  // Create Contentful client with environment variables
  const contentfulClient = createClient({
    space: import.meta.env.VITE_PUBLIC_SPACE_ID,
    accessToken: import.meta.env.VITE_PUBLIC_ACCESS_TOKEN,
  });

  // Fetch entries once on mount and pick the first item as our page data.
  useEffect(() => {
    contentfulClient
      .getEntries()
      .then((response) => {
        // Keep the console log for debugging during development
        console.log(response);
        setData(response.items[0]);
      })
      .catch((err) => {
        console.error("Contentful fetch error", err);
      });
  }, []);

  // Loading guard
  if (!data || !data.fields) return <div>Loading...</div>;

  return (
    <div className="App">
      {/* Header: optional hero image and title */}
      {data.fields.imageHeader && (
        <header className="header">
          <img
            src={`https:${data.fields.imageHeader.fields.file.url}`}
            alt={data.fields.imageHeader.fields.title}
            className="header-image"
          />
          <h1>{data.fields.title}</h1>
        </header>
      )}

      {/* Centered container for the page content */}
      <div className="container">
        {/* Description: render Contentful Rich Text using the official renderer */}
        <section className="description">
          {data.fields.paragraph &&
            documentToReactComponents(data.fields.paragraph)}
        </section>

        {/* Gallery: map images to items with square thumbnails */}
        <section className="galleri">
          {data.fields.images.map((image) => (
            <div className="gallery-item" key={image.sys.id}>
              <img
                src={`https:${image.fields.file.url}`}
                alt={image.fields.title}
                onClick={() =>
                  setLightbox({
                    url: `https:${image.fields.file.url}`,
                    alt: image.fields.title,
                  })
                }
                style={{ cursor: "pointer" }}
              />
              <h3>{image.fields.title}</h3>
              <div className="meta">
                {renderHtmlSafe(image.fields.description)}
              </div>
            </div>
          ))}
        </section>

        {/* Lightbox overlay */}
        {lightbox && (
          <div
            className="lightbox"
            onClick={() => setLightbox(null)}
            tabIndex={-1}>
            <button
              className="lightbox-close"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(null);
              }}
              aria-label="Luk billede"
              autoFocus>
              ×
            </button>
            <img src={lightbox.url} alt={lightbox.alt} />
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>Lavet af Sebastian(BeastTheNinja)</p>
        </footer>
      </div>
    </div>
  );
}
