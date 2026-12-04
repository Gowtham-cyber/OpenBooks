import { useEffect, useState } from "react";
import {
  Search,
  BookOpen,
  Bookmark,
  User,
  Menu,
  ArrowRight,
  Library,
  Sparkles,
  X,
} from "lucide-react";
import "./App.css";

function App() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch books from FastAPI whenever the search term changes.
  useEffect(() => {
    const controller = new AbortController();

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/books?search=${encodeURIComponent(search)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        setBooks(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load books. Please try again.");
          console.error("Book API error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    return () => controller.abort();
  }, [search]);

  const toggleBookmark = (bookId) => {
    setBookmarks((previous) =>
      previous.includes(bookId)
        ? previous.filter((id) => id !== bookId)
        : [...previous, bookId]
    );
  };

  const scrollToBooks = () => {
    document
      .getElementById("books")
      ?.scrollIntoView({ behavior: "smooth" });

    setMenuOpen(false);
  };

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <BookOpen size={28} />
          <span>OpenBooks</span>
        </a>

        <nav className={menuOpen ? "nav-links active" : "nav-links"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>
          <a href="#books" onClick={() => setMenuOpen(false)}>
            Explore Books
          </a>
          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
        </nav>

        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Show bookmarked books"
            onClick={() => {
              setSearch("");
              scrollToBooks();
            }}
          >
            <Bookmark size={20} />
            {bookmarks.length > 0 && (
              <span className="bookmark-count">{bookmarks.length}</span>
            )}
          </button>

          <button className="login-button" type="button">
            <User size={17} />
            Sign In
          </button>

          <button
            className="mobile-menu-button"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              <Sparkles size={15} />
              YOUR DIGITAL LIBRARY
            </span>

            <h1>
              Discover stories.
              <br />
              <span>Read without limits.</span>
            </h1>

            <p>
              Explore timeless classics and discover your next
              favourite book in our digital library.
            </p>

            <div className="search-box">
              <Search size={21} />

              <input
                type="text"
                placeholder="Search books, authors..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    scrollToBooks();
                  }
                }}
              />

              <button onClick={scrollToBooks} type="button">
                Search
              </button>
            </div>

            <div className="hero-note">
              <Library size={17} />
              Discover books available to read legally for free.
            </div>
          </div>

          <div className="hero-decoration">
            <div className="book-stack">
              <BookOpen size={100} strokeWidth={1} />
            </div>
          </div>
        </section>

        <section className="books-section" id="books">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE COLLECTION</span>
              <h2>Explore Books</h2>
              <p>Find something wonderful to read today.</p>
            </div>

            <span className="book-count">
              {books.length} books
            </span>
          </div>

          <div className="book-grid">
            {loading && (
              <p className="empty-message">Loading books...</p>
            )}

            {error && (
              <p className="empty-message">{error}</p>
            )}

            {!loading &&
              !error &&
              books.map((book) => (
                <article className="book-card" key={book.id}>
                  <div className="cover-wrapper">
                    {book.cover && (
                      <img
                        src={book.cover}
                        alt={book.title}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    )}

                    <span className="free-label">FREE</span>
                  </div>

                  <div className="book-info">
                    <span className="category">{book.category}</span>

                    <h3>{book.title}</h3>

                    <p>{book.author}</p>

                    <div className="book-actions">
                      <button
                        className="read-button"
                        onClick={() => setSelectedBook(book)}
                        type="button"
                      >
                        Explore book <ArrowRight size={16} />
                      </button>

                      <button
                        className={
                          bookmarks.includes(book.id)
                            ? "bookmark-button saved"
                            : "bookmark-button"
                        }
                        aria-label="Bookmark book"
                        onClick={() => toggleBookmark(book.id)}
                        type="button"
                      >
                        <Bookmark size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}

            {!loading && !error && books.length === 0 && (
              <p className="empty-message">
                No books found. Try another search.
              </p>
            )}
          </div>
        </section>
      </main>

      {selectedBook && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="book-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              aria-label="Close details"
              onClick={() => setSelectedBook(null)}
              type="button"
            >
              <X size={22} />
            </button>

            <span className="eyebrow">BOOK DETAILS</span>

            <h2 id="book-modal-title">{selectedBook.title}</h2>

            <p className="modal-author">
              By {selectedBook.author}
            </p>

            <p>{selectedBook.description}</p>

            <a
              className="read-button modal-read-button"
              href={selectedBook.read_url}
              target="_blank"
              rel="noreferrer"
            >
              Read book for free <ArrowRight size={16} />
            </a>

            <p className="modal-note">
              Reading source: Project Gutenberg
            </p>
          </div>
        </div>
      )}

      <footer id="about">
        <div className="brand">
          <BookOpen size={23} />
          <span>OpenBooks</span>
        </div>

        <p>Discover knowledge. Explore stories. Read freely.</p>

        <span className="footer-copy">
          © {new Date().getFullYear()} OpenBooks
        </span>
      </footer>
    </div>
  );
}

export default App;
