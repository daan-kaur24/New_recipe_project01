import express from 'express'
import dotenv from 'dotenv'
import ViteExpress from 'vite-express'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recipes } from './data/recipes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const favoritesPath = resolve(dirname(fileURLToPath(import.meta.url)), 'data', 'saved-recipes.json')
app.use(express.json())

async function readFavorites() {
  try { return JSON.parse(await readFile(favoritesPath, 'utf8')) }
  catch (error) { if (error.code === 'ENOENT') return []; throw error }
}
async function writeFavorites(favorites) {
  await mkdir(dirname(favoritesPath), { recursive: true })
  await writeFile(favoritesPath, JSON.stringify(favorites, null, 2))
}

app.get('/api/recipes', (req, res) => {
  const { country, meal, search } = req.query
  let result = recipes
  if (country) result = result.filter(recipe => recipe.country.toLowerCase() === String(country).toLowerCase())
  if (meal && meal.toLowerCase() !== 'all') result = result.filter(recipe => recipe.meal.toLowerCase() === String(meal).toLowerCase())
  if (search) result = result.filter(recipe => `${recipe.name} ${recipe.country} ${recipe.description}`.toLowerCase().includes(String(search).toLowerCase()))
  res.json(result)
})

app.get('/api/recipes/:id', (req, res) => {
  const recipe = recipes.find(item => item.id === Number(req.params.id))
  if (!recipe) return res.status(404).json({ error: 'Recipe not found' })
  res.json(recipe)
})

app.get('/api/countries', (req, res) => {
  const specialties = { India: 'Biryani, Dosa', Sudan: 'Kisra, Ful', Philippines: 'Adobo, Sinigang' }
  const countries = [...new Set(recipes.map(recipe => recipe.country))].map(name => ({
    name,
    dishCount: recipes.filter(recipe => recipe.country === name).length,
    specialty: specialties[name] || 'Local favorites'
  }))
  res.json(countries)
})

app.get('/api/saved', async (req, res, next) => {
  try {
    const favorites = await readFavorites()
    res.json(favorites.map(item => ({ ...item, recipe: recipes.find(recipe => recipe.id === item.recipeId) })).filter(item => item.recipe))
  } catch (error) { next(error) }
})

app.put('/api/saved/:id', async (req, res, next) => {
  try {
    const recipeId = Number(req.params.id)
    if (!recipes.some(recipe => recipe.id === recipeId)) return res.status(404).json({ error: 'Recipe not found' })
    const favorites = await readFavorites()
    if (!favorites.some(item => item.recipeId === recipeId)) favorites.push({ recipeId, savedAt: new Date().toISOString() })
    await writeFavorites(favorites)
    res.status(201).json({ recipeId, saved: true })
  } catch (error) { next(error) }
})

app.delete('/api/saved/:id', async (req, res, next) => {
  try {
    const recipeId = Number(req.params.id)
    await writeFavorites((await readFavorites()).filter(item => item.recipeId !== recipeId))
    res.json({ recipeId, saved: false })
  } catch (error) { next(error) }
})

app.get('/api/health', (req, res) => res.json({ status: 'ok', recipes: recipes.length }))
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

ViteExpress.listen(app, PORT, () => console.log(`Server running on http://localhost:${PORT}`))
