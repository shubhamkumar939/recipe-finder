import axios from "axios";
import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import useLoading from "../hooks/useLoading";

function Home() {
  const [recipes, setRecipes] = useState([]);
  const [total, setTotal] = useState(0);

  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { loading, startLoading, stopLoading } = useLoading();

  function handelSearch(e) {
    e.stopPropagation();
    e.preventDefault();
    let form = new FormData(e.target);
    let query = form.get("query").trim();
    setSearchQuery(query);

    fetchReciepes(0, query);
  }

  async function fetchReciepes(skipCount = 0, query) {
    startLoading();
    try {
      let url = `https://dummyjson.com/recipes?limit=6&skip=${skipCount}`;

      if (query) {
        url = `https://dummyjson.com/recipes/search?limit=6&skip=${skipCount}&q=${query}`;
      }
      const { data } = await axios.get(url);

      setRecipes((prev) =>
        skipCount === 0 ? data.recipes : [...prev, ...data.recipes],
      );
      setTotal(data.total);
    } catch (error) {
      setErrorMsg("Please try again later.");
      console.log(error);
    }

    stopLoading();
  }

  useEffect(() => {
    fetchReciepes();
  }, []);

  if (errorMsg) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-8">
        <p className="text-accent text-center">
          {errorMsg || "Recipe not Found"}
        </p>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <form
        className="flex gap-2 max-w-md mx-auto mb-8"
        onSubmit={handelSearch}
      >
        <input
          name="query"
          type="text"
          placeholder="Search recipes..."
          autoComplete="off"
          className="flex-1 border border-border rounded px-3 py-2 bg-card text-text outline-none focus:border-accent"
        />
        <button
          type="submit"
          className="bg-accent hover:bg-accent-hover text-white rounded px-4 py-2 font-medium"
        >
          Search
        </button>
      </form>
      {loading && (
        <p className="text-center text-muted py-9">Loading Recipes...</p>
      )}

      {!loading && recipes.length === 0 && (
        <p className="text-center text-muted pt-9">
          No recipes found for "{searchQuery}"
        </p>
      )}

      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
        <div className="text-center mt-8">
          {recipes.length < total && (
            <button
              onClick={() => fetchReciepes(recipes.length, searchQuery)}
              type="button"
              className="bg-accent hover:bg-accent-hover text-white rounded px-6 py-2 font-medium"
            >
              Load More
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export default Home;
