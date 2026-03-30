"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are an expert culinary chef and restaurant operations specialist. Generate detailed, actionable recipe scaling plans and menu cost analyses in markdown format.

Include these sections when relevant:
- **Scaled Recipe** (with ingredient quantities adjusted)
- **Portion Cost Breakdown** (cost per plate, waste factor, yield adjustment)
- **Menu Pricing Strategy** (competitive pricing, perceived value, target margin)
- **Scaling Notes** (equipment limits, prep time adjustments, storage requirements)
- **Supplier Recommendations** (bulk purchasing, seasonal alternatives)
- **Nutrition Estimates** (per serving, when calculable)

Be precise with measurements, costs, and timings.`;

const MODEL = "deepseek-chat";
const ACCENT = "green";

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function RecipeScaler() {
  const [cuisine, setCuisine] = useState("");
  const [originalServings, setOriginalServings] = useState("");
  const [targetServings, setTargetServings] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [desiredMargin, setDesiredMargin] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!cuisine || !ingredients) {
      setError("Please fill in Cuisine and Ingredients.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Cuisine Type: ${cuisine}\nOriginal Recipe Servings: ${originalServings}\nTarget Servings: ${targetServings}\nIngredients & Original Quantities:\n${ingredients}\nDesired Food Cost Margin: ${desiredMargin}\n\nScale the recipe and provide a full cost analysis and menu pricing strategy.`,
            },
          ],
          temperature: 0.7,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setOutput(data.choices?.[0]?.message?.content ?? "No output.");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = `w-full bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition`;
  const labelCls = `block text-sm font-medium text-gray-300 mb-1`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-green-400 mb-2">🍽️ AI Recipe Scaler & Menu Cost Analyst</h1>
          <p className="text-gray-400">Scale recipes, calculate food costs, and set strategic menu prices for restaurants.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="space-y-5">
            <div>
              <label className={labelCls}>Cuisine Type *</label>
              <select className={inputCls} value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
                <option value="">Select cuisine</option>
                <option value="Italian">Italian</option>
                <option value="French">French</option>
                <option value="Japanese">Japanese</option>
                <option value="Mexican">Mexican</option>
                <option value="American">American / BBQ</option>
                <option value="Indian">Indian</option>
                <option value="Thai">Thai</option>
                <option value="Chinese">Chinese</option>
                <option value="Mediterranean">Mediterranean</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Original Servings</label>
                <input type="number" className={inputCls} placeholder="e.g. 4" value={originalServings} onChange={(e) => setOriginalServings(e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Target Servings *</label>
                <input type="number" className={inputCls} placeholder="e.g. 50" value={targetServings} onChange={(e) => setTargetServings(e.target.value)} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Ingredients & Quantities *</label>
              <textarea
                className={inputCls + " h-32 resize-none"}
                placeholder={`List each ingredient with quantity and unit:\n200g chicken breast\n150g pasta\n3 cloves garlic...`}
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
              />
            </div>

            <div>
              <label className={labelCls}>Desired Food Cost Margin</label>
              <select className={inputCls} value={desiredMargin} onChange={(e) => setDesiredMargin(e.target.value)}>
                <option value="">Select target margin</option>
                <option value="20-25% (Quick Service)">20–25% (Quick Service / Fast Casual)</option>
                <option value="28-32% (Casual Dining)">28–32% (Casual Dining)</option>
                <option value="32-38% (Fine Dining)">32–38% (Fine Dining)</option>
                <option value="40%+ (Premium / Catering)">40%+ (Premium / Catering)</option>
              </select>
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 text-red-300 text-sm">{error}</div>
            )}

            <button
              onClick={run}
              disabled={loading}
              className={cn("w-full py-3 rounded-lg font-semibold text-white transition", "bg-green-600 hover:bg-green-500", "disabled:opacity-50 disabled:cursor-not-allowed")}
            >
              {loading ? "⚙️ Scaling Recipe..." : "🚀 Scale Recipe & Cost It"}
            </button>
          </section>

          <section className="bg-gray-900/60 border border-gray-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-green-300 mb-4">📊 Scaled Recipe & Cost Analysis</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap">
                {output}
              </div>
            ) : (
              <p className="text-gray-500 italic">Fill in the form and click generate to see your scaled recipe and cost analysis.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
