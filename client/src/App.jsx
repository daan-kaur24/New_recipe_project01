import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bookmark, ChefHat, ChevronDown, Clock3, Flame, Globe2, Heart, Home, Search, Soup, Utensils } from "lucide-react";
import "./App.css";
import "./Explore.css";

const flag = { India: "🇮🇳", Sudan: "🇸🇩", Philippines: "🇵🇭" };
const countryCopy = { India: "A land of rich flavors and vibrant spices.", Sudan: "Warm hospitality, bold flavors and comforting dishes.", Philippines: "Island flavors and beloved family recipes." };
const countryNames = ["India", "Sudan", "Philippines"];
const countryImage = { India: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=700&q=85", Sudan: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85", Philippines: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85" };

function formatQuantity(value, unit = "") {
  if (!Number.isFinite(value)) return String(value);
  if (["g", "kg", "ml", "l"].includes(unit.toLowerCase())) return Number(value.toFixed(1)).toString();
  const whole = Math.floor(value);
  const remainder = value - whole;
  if (remainder < 0.002) return String(whole);
  const denominators = [2, 3, 4, 6, 8, 12, 16];
  let best = null;
  for (const denominator of denominators) {
    const numerator = Math.round(remainder * denominator);
    const error = Math.abs(remainder - numerator / denominator);
    if (!best || error < best.error) best = { numerator, denominator, error };
  }
  if (best && best.error < 0.018) {
    let { numerator, denominator } = best;
    if (numerator === denominator) return String(whole + 1);
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const divisor = gcd(numerator, denominator);
    numerator /= divisor;
    denominator /= divisor;
    return `${whole ? `${whole} ` : ""}${numerator}/${denominator}`;
  }
  return Number(value.toFixed(2)).toString();
}

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [countries, setCountries] = useState(countryNames.map(name => ({ name, dishCount: 0 })));
  const [saved, setSaved] = useState([]);
  const [page, setPage] = useState("home");
  const [country, setCountry] = useState("All");
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [meal, setMeal] = useState("All");
  const [servings, setServings] = useState(1);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    Promise.allSettled([fetch("/api/recipes").then(r => r.ok ? r.json() : []), fetch("/api/countries").then(r => r.ok ? r.json() : []), fetch("/api/saved").then(r => r.ok ? r.json() : [])])
      .then(([items, places, favorites]) => {
        if (items.status === "fulfilled") setRecipes(items.value);
        if (places.status === "fulfilled" && places.value.length) setCountries(places.value);
        if (favorites.status === "fulfilled") setSaved(favorites.value.map(item => item.recipeId));
      }).finally(() => setBusy(false));
  }, []);

  const shown = useMemo(() => recipes.filter(r => (page === "country" ? r.country === country : country === "All" || r.country === country) && (meal === "All" || r.meal === meal) && `${r.name} ${r.country}`.toLowerCase().includes(query.toLowerCase())), [recipes, page, country, meal, query]);
  const openCountry = name => { setCountry(name); setMeal("All"); setQuery(""); setPage("country"); };
  const openAllRecipes = () => { setCountry("All"); setMeal("All"); setQuery(""); setPage("recipes"); };
  const openRecipe = recipe => { setSelected(recipe); setServings(recipe.baseServings || 1); setPage("recipe"); };
  async function toggleSaved(recipe) {
    const isSaved = saved.includes(recipe.id);
    setSaved(current => isSaved ? current.filter(id => id !== recipe.id) : [...current, recipe.id]);
    try { await fetch(`/api/saved/${recipe.id}`, { method: isSaved ? "DELETE" : "PUT" }); }
    catch { setSaved(current => isSaved ? [...current, recipe.id] : current.filter(id => id !== recipe.id)); }
  }
  const savedRecipes = recipes.filter(r => saved.includes(r.id));
  const countryRecipes = recipes.filter(r => r.country === country && `${r.name} ${r.country}`.toLowerCase().includes(query.toLowerCase()));

  function recipeCard(r) {
    return <article className="recipe-card" key={r.id}><button className="heart-button" onClick={()=>toggleSaved(r)} aria-label="Save recipe"><Heart size={17} fill={saved.includes(r.id)?"#f28b12":"none"} color={saved.includes(r.id)?"#f28b12":"#fff"}/></button><img src={r.image} alt={r.name} onClick={()=>openRecipe(r)}/><div className="recipe-info"><h3>{r.name}</h3><small>{flag[r.country]} {r.country}</small><div className="recipe-stats"><span><Clock3 size={14}/> {r.prep||"30 min"}</span><span>⭐ Easy</span><button onClick={()=>openRecipe(r)}>View recipe <ArrowRight size={13}/></button></div></div></article>;
  }

  return <div className="app-shell">
    <div className="app-main"><header className="topbar"><button className="wordmark" onClick={() => setPage("home")}><span className="brand-pot"><Soup size={34}/><i>♥</i></span><span>Around<br/>the Table</span></button><nav className="main-nav"><button className={page==="home"?"nav-active":""} onClick={()=>setPage("home")}><Home size={18}/>Home</button><button className={page==="recipes"||page==="recipe"?"nav-active":""} onClick={openAllRecipes}><ChefHat size={19}/>Explore Recipes <ChevronDown size={14}/></button><button className={page==="explore"||page==="country"?"nav-active":""} onClick={()=>setPage("explore")}><Globe2 size={19}/>Countries <ChevronDown size={14}/></button><button className={page==="about"?"nav-active":""} onClick={()=>setPage("about")}><Soup size={17}/>About</button></nav><label className="top-search"><Search size={21}/><input value={query} onChange={e=>{setQuery(e.target.value);if(page==="home")setPage("recipes")}} placeholder="Search recipes..."/></label><button className="start-button" onClick={openAllRecipes}><ChefHat size={18}/>Start Cooking</button><button className="saved-shortcut" onClick={()=>setPage("saved")} aria-label="Saved recipes"><Bookmark size={19}/></button></header>
      {page === "home" && <main className="content home-content"><section className="hero"><div className="hero-copy"><h1>Discover Recipes.<br/>Learn to Cook.<br/>Explore the World.</h1><p>Explore traditional dishes and daily favourites. Follow simple steps to cook flavours from around the world at home.</p><div className="hero-buttons"><button className="gold-button" onClick={()=>setPage("explore")}>Explore countries <ArrowRight size={16}/></button><button className="outline-button" onClick={openAllRecipes}>Browse recipes</button></div></div></section>
        <section className="section-block countries-block"><div className="ornament-heading"><span/><div><Globe2 size={22}/><h2>Where shall we cook today?</h2></div><span/></div><div className="country-cards">{countries.map(c=><button className="country-card" key={c.name} onClick={()=>openCountry(c.name)}><img src={countryImage[c.name]} alt=""/><span className="country-info"><span>{flag[c.name]}</span><strong>{c.name}</strong><small>{c.name==="India"?"Comforting spices & classics":c.name==="Sudan"?"Rich traditions & home cooking":"Bright, hearty favourites"}</small><b>Explore <ArrowRight size={14}/></b></span></button>)}</div></section>
        <section className="section-block meal-block"><div className="ornament-heading meal-heading"><span/><div><Utensils size={22}/><h2>Pick a meal</h2></div><span/></div><div className="meal-cards">{[{name:"Breakfast",emoji:"☀️",image:"photo-1528207776546-365bb710ee93",caption:"Start your day deliciously"},{name:"Lunch",emoji:"🍴",image:"photo-1547592180-85f173990554",caption:"Eat well, feel great"},{name:"Dinner",emoji:"🌙",image:"photo-1565299624946-b28f40a0ae38",caption:"End the day with flavour"}].map(m=><button className="meal-card" key={m.name} onClick={()=>{setMeal(m.name);setPage("recipes")}}><img src={`https://images.unsplash.com/${m.image}?auto=format&fit=crop&w=800&q=85`} alt=""/><span><b>{m.emoji} {m.name}</b><small>{m.caption}</small></span><i><ArrowRight size={18}/></i></button>)}</div></section></main>}
      {page === "explore" && <main className="content explore-page"><div className="page-title"><span className="eyebrow">Around the table</span><h1>Explore countries</h1></div><section className="explore-country-section"><div className="explore-country-cards">{countries.map(c=><button key={c.name} className="explore-country-card" onClick={()=>openCountry(c.name)}><img src={countryImage[c.name]} alt=""/><span className="explore-country-copy"><span className="country-card-flag">{flag[c.name]}</span><strong>{c.name}</strong><small>{countryCopy[c.name]}</small><span className="country-meal-tags">Breakfast <i>·</i> Lunch <i>·</i> Dinner</span><b>Explore {c.dishCount || recipes.filter(r=>r.country===c.name).length} dishes <ArrowRight size={15}/></b></span></button>)}</div></section></main>}
      {page === "country" && <main className="content country-page"><button className="back-link" onClick={()=>setPage("explore")}>← All countries</button><div className="page-title country-page-title"><span className="eyebrow">{flag[country]} A taste of {country}</span><h1>{country} favourites</h1><p>{countryCopy[country]} Explore the dishes locals love, from breakfast through dinner.</p></div><div className="meal-filters country-meal-filters">{["All","Breakfast","Lunch","Dinner"].map(m=><button key={m} onClick={()=>setMeal(m)} className={meal===m?"selected-filter":""}>{m}</button>)}</div>{(meal==="All"?["All"]:[meal]).map(mealName=>{const dishes=mealName==="All"?countryRecipes:countryRecipes.filter(r=>r.meal===mealName);return <section className="country-meal-section" key={mealName}><div className="section-heading"><div><span className="eyebrow">{mealName==="All"?"From every meal":mealName==="Breakfast"?"Good morning":mealName==="Lunch"?"Around midday":"Gather around"}</span><h2>{mealName==="All"?"All dishes":mealName}</h2><p>{dishes.length?mealName==="All"?`Famous dishes from ${country}`:`Famous ${mealName.toLowerCase()} dishes from ${country}`:`More local favourites coming soon`}</p></div><span className="result-count">{dishes.length} dishes</span></div>{dishes.length?<div className="recipe-grid">{dishes.map(recipeCard)}</div>:<div className="empty-state">We are adding more {country} {mealName.toLowerCase()} recipes soon.</div>}</section>})}</main>}
      {(page === "recipes" || page === "saved") && <main className="content"><div className="page-title row-title"><div><span className="eyebrow">{page==="saved"?"Your collection":"Fresh from the kitchen"}</span><h1>{page==="saved"?"Saved recipes":"Recipes"}</h1><p>Delicious recipes from around the world.</p></div><span className="result-count">{(page==="saved"?savedRecipes:shown).length} dishes</span></div><div className="filters"><div className="meal-filters">{["All","Breakfast","Lunch","Dinner"].map(m=><button key={m} onClick={()=>setMeal(m)} className={meal===m?"selected-filter":""}>{m}</button>)}</div>{page!=="saved"&&<select value={country} onChange={e=>setCountry(e.target.value)}><option value="All">All countries</option>{countries.map(c=><option key={c.name} value={c.name}>{c.name}</option>)}</select>}</div><div className="recipe-grid">{(page==="saved"?savedRecipes:shown).map(recipeCard)}</div>{!busy&&!(page==="saved"?savedRecipes:shown).length&&<div className="empty-state">{page==="saved"?"Save a recipe with the heart button to see it here.":"No recipes found. Try another search."}</div>}</main>}
      {page === "recipe" && selected && <main className="content detail-view"><button className="back-link" onClick={()=>setPage("recipes")}>← Back to recipes</button><div className="detail-layout"><img className="detail-photo" src={selected.image} alt={selected.name}/><section className="detail-panel"><span className="eyebrow">{flag[selected.country]} {selected.country} · {selected.meal}</span><h1>{selected.name}</h1><p>{selected.descriptions?.en||selected.description}</p><div className="detail-metrics"><span>⭐ 4.8 <small>(12k reviews)</small></span><span><Clock3 size={16}/> {selected.prep||"45 min"}</span><span><Flame size={16}/> Medium</span></div><button className="save-button" onClick={()=>toggleSaved(selected)}><Bookmark size={16} fill={saved.includes(selected.id)?"currentColor":"none"}/>{saved.includes(selected.id)?"Saved":"Save recipe"}</button><hr/><div className="servings-control"><div className="servings-copy"><strong>Cooking for</strong><span>Choose how many people you are serving.</span></div><div className="servings-stepper"><button type="button" aria-label="One fewer serving" disabled={servings <= 1} onClick={()=>setServings(value=>Math.max(1,value-1))}>−</button><output>{servings} {servings===1?"person":"people"}</output><button type="button" aria-label="One more serving" disabled={servings >= 20} onClick={()=>setServings(value=>Math.min(20,value+1))}>+</button></div></div><h2>Ingredients for {servings} {servings===1?"person":"people"}</h2><ul>{(selected.ingredients||[]).map((i,index)=>{if(typeof i==="string")return <li key={index}>{i}</li>;const unit=i.units?.en||"";const scaled=Number(i.amount)*servings/(selected.baseServings||1);return <li key={index}>{formatQuantity(scaled,unit)} {unit} {i.name?.en||""}</li>})}</ul><p className="scaling-note">Ingredient amounts adjust to the number of people. Cooking time can vary with your pan and batch size, so check the dish as it cooks.</p><h2>Instructions</h2><ol>{(selected.steps?.en||selected.steps||[]).map((s,i)=><li key={i}>{s}</li>)}</ol></section></div></main>}
      {page === "about" && <main className="content about-page"><section className="about-hero"><span className="about-pot"><Soup size={46}/></span><span className="eyebrow">A little about us</span><h1>Good food brings<br/><em>the world</em> closer.</h1><p>Around the Table is a home for curious cooks and anyone who loves discovering a place through its food.</p></section><section className="about-story"><div><span className="eyebrow">Our purpose</span><h2>Recipes with a story to tell.</h2><p>We created this app to celebrate the dishes families make every day and the cultures that shape them. Browse recipes from India, Sudan and the Philippines, learn how to make them, and bring a little something new to your own table.</p></div><div className="about-stats"><article><strong>{recipes.length}</strong><span>recipes to explore</span></article><article><strong>{countries.length}</strong><span>food cultures</span></article><article><strong>3</strong><span>meals to discover</span></article></div></section><section className="about-values"><article><span>🌍</span><h3>Explore cultures</h3><p>Travel through food and discover beloved dishes from around the world.</p></article><article><span>🍲</span><h3>Learn by cooking</h3><p>Clear ingredients and simple steps help bring every recipe to life.</p></article><article><span>♥</span><h3>Share the table</h3><p>Save favourites and make space for new traditions in your kitchen.</p></article></section><button className="gold-button about-cta" onClick={()=>setPage("recipes")}><ChefHat size={18}/>Find your next recipe <ArrowRight size={16}/></button></main>}
      <footer className="footer"><button onClick={()=>setPage("about")}>About Around the Table</button><span>Good food. A happier world. ♥</span></footer>
    </div>
  </div>;
}
