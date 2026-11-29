
import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const [pokemon, setPokemon] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [playingId, setPlayingId] = useState(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicError, setMusicError] = useState('')

  // POKÉMON SELECCIONADO
  const [selectedPokemon, setSelectedPokemon] = useState(null)

  const audioRef = useRef(null)
  const musicRef = useRef(null)

  // CARGAR POKÉMON
  useEffect(() => {
    async function getPokemon() {
      try {
        setLoading(true)
        setError(false)

        const response = await fetch(
          'https://pokeapi.co/api/v2/pokemon?limit=72&offset=649'
        )

        if (!response.ok) {
          throw new Error('Error al consultar PokéAPI')
        }

        const data = await response.json()

        const results = await Promise.all(
          data.results.map(async (item) => {
            const res = await fetch(item.url)

            if (!res.ok) {
              throw new Error('Error al cargar Pokémon')
            }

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

    if (musicRef.current) {
      musicRef.current.volume = 0.35
    }

    return () => {
      audioRef.current?.pause()
      musicRef.current?.pause()
      window.speechSynthesis?.cancel()
    }
  }, [])

  // REPRODUCIR Y PAUSAR MÚSICA
  const toggleMusic = async () => {
    const music = musicRef.current

    if (!music) {
      setMusicError('No se encontró el reproductor de música.')
      return
    }

    if (!soundEnabled) {
      setMusicError('Activa el sonido para reproducir la música.')
      return
    }

    if (!music.paused) {
      music.pause()
      setMusicPlaying(false)
      return
    }

    try {
      setMusicError('')
      music.volume = 0.35

      if (music.ended) {
        music.currentTime = 0
      }

      await music.play()
      setMusicPlaying(true)
    } catch (err) {
      console.error('Error al reproducir música:', err)
      setMusicPlaying(false)

      if (err.name === 'NotAllowedError') {
        setMusicError(
          'El navegador bloqueó la reproducción. Pulsa el botón otra vez.'
        )
      } else {
        setMusicError(
          'No se pudo reproducir pokemon-xy.mp3. Comprueba que esté en public/Music.'
        )
      }
    }
  }

  // ACTIVAR Y DESACTIVAR SONIDO
  const toggleSound = () => {
    const nextEnabled = !soundEnabled

    setSoundEnabled(nextEnabled)

    if (!nextEnabled) {
      audioRef.current?.pause()
      audioRef.current = null

      window.speechSynthesis?.cancel()
      setPlayingId(null)

      musicRef.current?.pause()
      setMusicPlaying(false)
      setMusicError('')
    }
  }

  // REPRODUCIR SONIDO DEL POKÉMON
  const playCry = (poke) => {
    if (!soundEnabled || !poke.cries?.latest) return

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    window.speechSynthesis?.cancel()

    const audio = new Audio(poke.cries.latest)
    audioRef.current = audio

    setPlayingId(poke.id)

    audio.play().catch((err) => {
      console.error(err)
      setPlayingId(null)
    })

    audio.onended = () => setPlayingId(null)
    audio.onerror = () => setPlayingId(null)
  }

  // PRONUNCIAR NOMBRE DEL POKÉMON
  const speakPokemon = (poke) => {
    if (!soundEnabled) return

    audioRef.current?.pause()
    setPlayingId(null)

    window.speechSynthesis?.cancel()

    const name = poke.name.replaceAll('-', ' ')
    const speech = new SpeechSynthesisUtterance(name)

    speech.lang = 'es-ES'
    speech.rate = 0.85
    speech.pitch = 1
    speech.volume = 1

    window.speechSynthesis.speak(speech)
  }

  // SELECCIONAR POKÉMON
  const selectPokemon = (poke) => {
    setSelectedPokemon(poke)
    window.location.hash = 'home'
  }

  // BUSCADOR
  const filteredPokemon = pokemon.filter((poke) =>
    poke.name.toLowerCase().includes(search.toLowerCase()) ||
    String(poke.id).includes(search)
  )

  // IMAGEN DEL POKÉMON SELECCIONADO
  const selectedPokemonImage = selectedPokemon
    ? (
        selectedPokemon.sprites.other?.['official-artwork']?.front_default ||
        selectedPokemon.sprites.front_default
      )
    : null

  return (
    <main className="app">

      {/* REPRODUCTOR DE MÚSICA */}
      <audio
        ref={musicRef}
        src={`${import.meta.env.BASE_URL}Music/pokemon-xy.mp3`}
        loop
        preload="auto"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
        onEnded={() => setMusicPlaying(false)}
        onError={() => {
          setMusicError(
            'No se pudo cargar pokemon-xy.mp3. Revisa public/Music.'
          )
          setMusicPlaying(false)
        }}
      />

      {/* NAVEGACIÓN */}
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

        <button
          className={`sound-toggle ${soundEnabled ? 'active' : ''}`}
          onClick={toggleSound}
        >
          {soundEnabled ? '🔊 SOUND ON' : '🔇 SOUND OFF'}
        </button>
      </nav>

      {/* PORTADA */}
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

        {/* LOGO XY Y FICHA DEL POKÉMON */}
        <div className="hero-decoration">

          <div className="circle circle-one"></div>
          <div className="circle circle-two"></div>

          {/* LOGO ORIGINAL: X E Y SIEMPRE VISIBLES */}
          <span className="hero-symbol">X</span>
          <span className="hero-symbol-y">Y</span>

          {!selectedPokemon && (
            <div className="hero-caption">
              POKÉMON RESEARCH SYSTEM
              <br />
              MEGA EVOLUTION DATABASE
            </div>
          )}

          {/* FICHA DE INFORMACIÓN */}
          {selectedPokemon && (
            <div className="selected-pokemon-panel">

              <div className="selected-pokemon-image">
                <img
                  key={selectedPokemon.id}
                  src={selectedPokemonImage}
                  alt={selectedPokemon.name}
                />
              </div>

              <div className="selected-pokemon-info">

                <span className="selected-label">
                  SELECTED POKÉMON · #{String(selectedPokemon.id).padStart(3, '0')}
                </span>

                <h2>
                  {selectedPokemon.name.replaceAll('-', ' ')}
                </h2>

                {/* TIPOS */}
                <div className="selected-types">
                  {selectedPokemon.types.map((item) => (
                    <span
                      className={`type type-${item.type.name}`}
                      key={item.type.name}
                    >
                      {item.type.name.toUpperCase()}
                    </span>
                  ))}
                </div>

                {/* ALTURA Y PESO */}
                <div className="selected-details">

                  <div>
                    <span>HEIGHT</span>
                    <strong>{selectedPokemon.height / 10} m</strong>
                  </div>

                  <div>
                    <span>WEIGHT</span>
                    <strong>{selectedPokemon.weight / 10} kg</strong>
                  </div>

                </div>

                {/* HABILIDADES */}
                <div className="selected-abilities">
                  <span>ABILITIES</span>

                  <p>
                    {selectedPokemon.abilities
                      .map((item) =>
                        item.ability.name.replaceAll('-', ' ')
                      )
                      .join(' · ')}
                  </p>
                </div>

                {/* ESTADÍSTICAS */}
                <div className="selected-base-stats">

                  <span>BASE STATS</span>

                  {selectedPokemon.stats.map((item) => (
                    <div className="stat-row" key={item.stat.name}>

                      <span>
                        {item.stat.name.toUpperCase()}
                      </span>

                      <div className="stat-bar">
                        <div
                          style={{
                            width: `${Math.min(
                              item.base_stat / 255 * 100,
                              100
                            )}%`
                          }}
                        />
                      </div>

                      <strong>{item.base_stat}</strong>

                    </div>
                  ))}

                </div>

                {/* ESCUCHAR POKÉMON */}
                <button
                  className="selected-cry-button"
                  onClick={() => playCry(selectedPokemon)}
                  disabled={!soundEnabled || !selectedPokemon.cries?.latest}
                >
                  {playingId === selectedPokemon.id
                    ? '♫ PLAYING...'
                    : '🔊 HEAR CRY'}
                </button>

              </div>
            </div>
          )}

        </div>

      </section>

      {/* POKÉDEX */}
      <section className="section" id="pokemon">

        <span className="section-label">
          01 / POKÉDEX DATABASE
        </span>

        <h2>
          EXPLORE THE <span>KALOS REGION</span>
        </h2>

        <p>
          Discover the Pokémon that define the sixth generation.
        </p>

        {/* BUSCADOR */}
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

                const isSelected = selectedPokemon?.id === poke.id

                return (

                  <article
                    className={`pokemon-card ${
                      isSelected ? 'selected-card' : ''
                    }`}
                    key={poke.id}
                  >

                    <span className="pokemon-number">
                      #{String(poke.id).padStart(3, '0')}
                    </span>

                    <img
                      src={image}
                      alt={poke.name}
                      loading="lazy"
                    />

                    <h3>
                      {poke.name.replaceAll('-', ' ')}
                    </h3>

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

                    {/* ESCUCHAR SONIDO */}
                    <button
                      className={`cry-button ${
                        playingId === poke.id ? 'playing' : ''
                      }`}
                      onClick={() => playCry(poke)}
                      disabled={!soundEnabled || !poke.cries?.latest}
                    >
                      {playingId === poke.id
                        ? '♫ PLAYING...'
                        : '🔊 HEAR CRY'}
                    </button>

                    {/* PRONUNCIAR NOMBRE */}
                    <button
                      className="cry-button"
                      onClick={() => speakPokemon(poke)}
                      disabled={!soundEnabled}
                    >
                      🗣️ SAY NAME
                    </button>

                    {/* SELECCIONAR POKÉMON */}
                    <button
                      className="select-pokemon-button"
                      onClick={() => selectPokemon(poke)}
                    >
                      {isSelected
                        ? '✓ SELECTED'
                        : '⭐ SELECT POKÉMON'}
                    </button>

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

      {/* MEGA EVOLUTION */}
      <section className="mega-section" id="mega">

        <span className="section-label">
          02 / SPECIAL RESEARCH
        </span>

        <h2>
          MEGA <span>EVOLUTION</span>
        </h2>

        <p>
          Beyond evolution. Unlock a new level of power.
        </p>

      </section>

      {/* PIE DE PÁGINA */}
      <footer>
        <p>
          POKÉDEX XY © 2026 · KALOS RESEARCH DIVISION
        </p>
      </footer>

      {/* BOTÓN DE MÚSICA */}
      <button
        type="button"
        className="music-start-button"
        onClick={toggleMusic}
        disabled={!soundEnabled}
      >
        {!soundEnabled
          ? '🔇 SOUND OFF'
          : musicPlaying
            ? '⏸ PAUSE POKÉMON XY MUSIC'
            : '🎵 PLAY POKÉMON XY MUSIC'}
      </button>

      {musicError && (
        <p role="alert" className="status-message error">
          {musicError}
        </p>
      )}

    </main>
  )
}

export default App
