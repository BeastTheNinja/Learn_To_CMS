import { useEffect, useState } from "react";
// Prevent background scroll when lightbox is open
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
import "./App.css";
import { createClient } from "contentful";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";

function App() {
  const [data, setData] = useState();
  const [lightbox, setLightbox] = useState(null);
  useLockBodyScroll(!!lightbox);

  // Keyboard close (Escape)
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox]);

  const contentfulClient = createClient({
    space: import.meta.env.VITE_PUBLIC_SPACE_ID,
    accessToken: import.meta.env.VITE_PUBLIC_ACCESS_TOKEN,
  });

  useEffect(() => {
    contentfulClient.getEntries().then((response) => {
      console.log(response);

      setData(response.items[0]);
    });
  }, []);

  if (!data || !data.fields) {
    return <div>Loading...</div>;
  }

  return (
    <div className="App">
      {/* Header med billede */}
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

      <div className="container">
        {/* Kort beskrivelse */}
        <section className="description">
          {data.fields.paragraph &&
            documentToReactComponents(data.fields.paragraph)}
        </section>

        {/* Galleri */}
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
              <div className="meta">{image.fields.description}</div>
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

export default App;
