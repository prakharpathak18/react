import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // 🔥 Lazy initialization for persistence
  const [likedQuotes, setLikedQuotes] = useState(() => {
    const stored = localStorage.getItem("likedQuotes");
    return stored ? JSON.parse(stored) : [];
  });

  const [quote, setQuote] = useState("");
  const [author, setAuthor] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // 🔥 Fetch Random Quote
  const fetchQuote = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://dummyjson.com/quotes/random"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch quote");
      }

      const data = await response.json();

      setQuote(data.quote);
      setAuthor(data.author);
    } catch (error) {
      console.error(error);
      setQuote("Error fetching quote.");
      setAuthor("");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Sync to localStorage
  useEffect(() => {
    localStorage.setItem("likedQuotes", JSON.stringify(likedQuotes));
  }, [likedQuotes]);

  // 🔥 Fetch first quote
  useEffect(() => {
    fetchQuote();
  }, []);

  // 🔥 Toggle Like for current quote
  const toggleLike = () => {
    const exists = likedQuotes.find(
      (q) => q.content === quote && q.author === author
    );

    if (exists) {
      setLikedQuotes(
        likedQuotes.filter(
          (q) => !(q.content === quote && q.author === author)
        )
      );
    } else {
      setLikedQuotes([...likedQuotes, { content: quote, author }]);
    }
  };

  // 🔥 Remove individual liked quote
  const removeLikedQuote = (content, author) => {
    setLikedQuotes(
      likedQuotes.filter(
        (q) => !(q.content === content && q.author === author)
      )
    );
  };

  const isLiked = likedQuotes.some(
    (q) => q.content === quote && q.author === author
  );

  // 🔥 Search filter
  const filteredQuotes = likedQuotes.filter((q) =>
    q.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <h1>🌞 Daily Motivation Dashboard</h1>

      <div className="quote-box">
        {loading ? (
          <p className="loading">Loading new inspiration...</p>
        ) : (
          <>
            <p className="quote">“{quote}”</p>
            <p className="author">— {author}</p>
          </>
        )}
      </div>

      <div className="buttons">
        <button onClick={fetchQuote} disabled={loading}>
          {loading ? "Fetching..." : "New Quote"}
        </button>

        <button
          onClick={toggleLike}
          disabled={loading || !quote}
          className={isLiked ? "liked" : ""}
        >
          {isLiked ? "Unlike 💔" : "Like ❤️"}
        </button>
      </div>

      <div className="stats">
        ❤️ Total Liked: {likedQuotes.length}
      </div>

      {likedQuotes.length > 0 && (
        <>
          <input
            type="text"
            placeholder="Search liked quotes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <div className="liked-list">
            <h2>❤️ Your Liked Quotes</h2>

            {filteredQuotes.length > 0 ? (
              filteredQuotes.map((q, index) => (
                <div
                  key={`${q.content}-${index}`}
                  className="liked-item"
                >
                  <p>“{q.content}”</p>
                  <small>— {q.author}</small>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      removeLikedQuote(q.content, q.author)
                    }
                  >
                    ❌ Unlike
                  </button>
                </div>
              ))
            ) : (
              <p>No matching quotes found.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;