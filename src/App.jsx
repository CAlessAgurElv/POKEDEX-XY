
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [pokemon, setPokemon] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    async function getPokemon() {
      try {
        setLoading(true)
        setError(false)

        // Pokémon de la sexta generación: Kalos
        const response = await fetch(
          'https://pokeapi.co/api/v2/pokemon?limit=72&offset=649'
        )

        if (!response.ok) throw new Error('Error al consultar PokéAPI')

        const data = await response.json()

        const results = await Promise.all(
          data.results.map(async (item) => {
            const res = await fetch(item.url)
            if (!res.ok) throw new Error('Error al cargar Pokémon')
            return res.json()
          })
        )

        setPokemon(results)
      } catch (err) {
        console.error(err)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    getPokemon()
  }, [])

  const filteredPokemon = pokemon.filter((poke) =>
    poke.name.toLowerCase().includes(search.toLowerCase()) ||
    String(poke.id).includes(search)
  )

  return (
    <main className="app">

      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">◈</span>
          <span>POKÉDEX <strong>XY</strong></span>
        </div>

        <div className="nav-links">
          <a href="#home">HOME</a>
          <a href="#pokemon">POKÉMON</a>
          <a href="#mega">MEGA EVOLUTION</a>
        </div>

        <button className="nav-button">TRAINER ACCESS</button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            KALOS REGION · GENERATION VI
          </span>

          <h1>
            DISCOVER THE
            <br />
            <span>POWER</span> OF
            <br />
            MEGA EVOLUTION
          </h1>

          <p>
            Explore the Kalos region, discover powerful Pokémon
            and unlock the ultimate Mega Evolution experience.
          </p>

          <div className="hero-buttons">
            <a href="#pokemon" className="primary-button">
              EXPLORE POKÉMON ↗
            </a>

            <a href="#mega" className="secondary-button">
              MEGA EVOLUTION
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>XY</strong>
              <span>GENERATION</span>
            </div>
            <div>
              <strong>06</strong>
              <span>REGION KALOS</span>
            </div>
            <div>
              <strong>72</strong>
              <span>POKÉMON</span>
            </div>
          </div>
        </div>

        <div className="hero-decoration">
          <div className="circle circle-one"></div>
          <div className="circle circle-two"></div>
          <span className="hero-symbol">X</span>
          <span className="hero-symbol-y">Y</span>
          <div className="hero-caption">
            POKÉMON RESEARCH SYSTEM
            <br />
            MEGA EVOLUTION DATABASE
          </div>
        </div>
      </section>

      <section className="section" id="pokemon">
        <span className="section-label">01 / POKÉDEX DATABASE</span>

        <h2>EXPLORE THE <span>KALOS REGION</span></h2>

        <p>
          Discover the Pokémon that define the sixth generation.
        </p>

        <div className="search-container">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search Pokémon by name or number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading && (
          <p className="status-message">
            CONNECTING TO POKÉAPI...
          </p>
        )}

        {error && (
          <p className="status-message error">
            Could not load Pokémon. Please try again.
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="results-count">
              {filteredPokemon.length} POKÉMON FOUND
            </div>

            <div className="pokemon-grid">
              {filteredPokemon.map((poke) => {
                const image =
                  poke.sprites.other?.['official-artwork']?.front_default ||
                  poke.sprites.front_default

                return (
                  <article className="pokemon-card" key={poke.id}>
                    <span className="pokemon-number">
                      #{String(poke.id).padStart(3, '0')}
                    </span>

                    <img
                      src={image}
                      alt={poke.name}
                      loading="lazy"
                    />

                    <h3>{poke.name.replace('-', ' ')}</h3>

                    <div className="pokemon-types">
                      {poke.types.map((item) => (
                        <span
                          className={`type type-${item.type.name}`}
                          key={item.type.name}
                        >
                          {item.type.name}
                        </span>
                      ))}
                    </div>

                    <div className="pokemon-stats">
                      <span>HEIGHT</span>
                      <strong>{poke.height / 10} m</strong>
                      <span>WEIGHT</span>
                      <strong>{poke.weight / 10} kg</strong>
                    </div>
                  </article>
                )
              })}
            </div>

            {filteredPokemon.length === 0 && (
              <p className="status-message">
                NO POKÉMON FOUND
              </p>
            )}
          </>
        )}
      </section>

      <section className="mega-section" id="mega">
        <span className="section-label">02 / SPECIAL RESEARCH</span>
        <h2>MEGA <span>EVOLUTION</span></h2>
        <p>
          Beyond evolution. Unlock a new level of power.
        </p>
      </section>

      <footer>
        <p>POKÉDEX XY © 2026 · KALOS RESEARCH DIVISION</p>
      </footer>

    </main>
  )
}

export default App
