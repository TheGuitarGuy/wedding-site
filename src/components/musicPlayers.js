import { useEffect, useRef, useState } from 'react'
import needleDropUrl from '../assets/needle-drop.mp3'

// Two interchangeable music sources for the record player. Both return
// { playing, title, play, pause, toggle, next }, with `playing` driven by the player's own events so the
// record and tonearm always match what's actually coming out of the speakers.

/* ── SoundCloud: a hidden embed widget ─────────────────────────────────── */

const WIDGET_API = 'https://w.soundcloud.com/player/api.js'
export const soundCloudSrc = (url) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=false&visual=false&show_artwork=false&show_teaser=false`

// Where the widget's own play button sits inside its frame (px, with the options above and a 300×166 frame).
// Phones only let the music start from a tap inside SoundCloud's frame, so there the record is covered by
// this button, invisible and scaled up to the record's size (see SoundCloudFrame in PlaylistRecord.jsx).
export const WIDGET_BUTTON = { x: 8, y: 11, size: 43 }

let soundCloudPromise
function loadSoundCloudApi() {
  if (window.SC?.Widget) return Promise.resolve(window.SC)
  soundCloudPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = WIDGET_API
    script.async = true
    script.onload = () => resolve(window.SC)
    script.onerror = reject
    document.head.appendChild(script)
  })
  return soundCloudPromise
}

// `iframeRef` points at the widget iframe; pass null when this source isn't in use
export function useSoundCloud(iframeRef) {
  const widgetRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [title, setTitle] = useState(null)

  useEffect(() => {
    if (!iframeRef) return
    let cancelled = false
    loadSoundCloudApi()
      .then((SC) => {
        if (cancelled || !iframeRef.current) return
        const widget = SC.Widget(iframeRef.current)
        const { PLAY, PAUSE, FINISH } = SC.Widget.Events
        widget.bind(PLAY, () => {
          setPlaying(true)
          widget.getCurrentSound((sound) => sound && setTitle(sound.title))
        })
        widget.bind(PAUSE, () => setPlaying(false))
        // the set auto-advances between tracks; only stop the record once it's really over
        widget.bind(FINISH, () => setTimeout(() => widget.isPaused((paused) => paused && setPlaying(false)), 600))
        widgetRef.current = widget
      })
      .catch(() => {}) // widget blocked or offline: the "Open on SoundCloud" link still works

    return () => {
      cancelled = true
      widgetRef.current?.pause()
    }
  }, [iframeRef])

  const play = () => widgetRef.current?.play()
  const pause = () => widgetRef.current?.pause()
  const toggle = () => (playing ? pause() : play())

  // skip ahead in the set; play() makes sure it keeps going if the widget paused between tracks
  const next = () => {
    const widget = widgetRef.current
    if (!widget) return
    widget.next()
    widget.play()
  }

  return { playing, title, play, pause, toggle, next }
}


/* ── YouTube: a visible player (YouTube requires it on screen, at least 200×200) ── */

const YOUTUBE_API = 'https://www.youtube.com/iframe_api'

let youTubePromise
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  youTubePromise ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      resolve(window.YT)
    }
    const script = document.createElement('script')
    script.src = YOUTUBE_API
    script.async = true
    document.head.appendChild(script)
  })
  return youTubePromise
}

// "https://www.youtube.com/playlist?list=PL…" (or any link with ?list=) → "PL…"
export function youTubePlaylistId(url) {
  try {
    return new URL(url).searchParams.get('list')
  } catch {
    return null
  }
}

// `mountRef` is an empty element the player is built inside; `listId` null disables this source
export function useYouTube(mountRef, listId) {
  const playerRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [title, setTitle] = useState(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!listId || !mount) return
    let cancelled = false

    loadYouTubeApi().then((YT) => {
      if (cancelled) return
      // YouTube replaces the element it's given, so hand it a child React doesn't manage
      const target = document.createElement('div')
      mount.appendChild(target)
      playerRef.current = new YT.Player(target, {
        width: '100%',
        height: '100%',
        playerVars: { listType: 'playlist', list: listId, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3 },
        events: {
          onStateChange: ({ data, target: player }) => {
            const { PLAYING, PAUSED, ENDED } = YT.PlayerState
            if (data === PLAYING) {
              setPlaying(true)
              setTitle(player.getVideoData()?.title || null)
            } else if (data === PAUSED) {
              setPlaying(false)
            } else if (data === ENDED) {
              // the playlist moves on by itself; only stop the record once it's really over
              setTimeout(() => player.getPlayerState?.() === ENDED && setPlaying(false), 800)
            }
          },
          // label-blocked or removed videos can't play here: skip straight to the next one
          onError: ({ target: player }) => player.nextVideo(),
        },
      })
    })

    return () => {
      cancelled = true
      playerRef.current?.destroy?.()
      playerRef.current = null
      mount.replaceChildren()
    }
  }, [mountRef, listId])

  const play = () => playerRef.current?.playVideo?.()
  const pause = () => playerRef.current?.pauseVideo?.()
  const toggle = () => (playing ? pause() : play())

  const next = () => playerRef.current?.nextVideo?.()

  return { playing, title, play, pause, toggle, next }
}


/* ── Needle drop: the sound of the stylus landing before the music starts ── */

// In the clip, the needle hits ~0.25s in and the scratchy settle ends ~1.45s, then it's soft crackle.
// It starts NEEDLE_DELAY after the tap so the hit lands about when the tonearm reaches the record,
// and the music comes in once the needle has settled (NEEDLE_LEAD after the tap).
const NEEDLE_DELAY = 0.25
export const NEEDLE_LEAD = NEEDLE_DELAY + 1.45
// 0–1; how loud the needle drop plays relative to the original clip
const NEEDLE_VOLUME = 0.5

// Web Audio rather than an <audio> element: iOS ignores volume on media elements, and the crackle
// needs to fade out under the music
export function useNeedleDrop() {
  const ref = useRef({})

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    // play even with the iPhone's silent switch on, like the music itself does
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
    const ctx = new AudioContext()
    ref.current.ctx = ctx
    fetch(needleDropUrl)
      .then((res) => res.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => { ref.current.buffer = buffer })
      .catch(() => {}) // no sound effect; the music still plays
    return () => ctx.close()
  }, [])

  // fade out whatever is playing over `seconds`
  const fadeOut = (seconds) => {
    const { ctx, sound } = ref.current
    if (!ctx || !sound) return
    const now = ctx.currentTime
    sound.gain.gain.cancelScheduledValues(now)
    sound.gain.gain.setValueAtTime(sound.gain.gain.value, now)
    sound.gain.gain.linearRampToValueAtTime(0, now + seconds)
    sound.source.stop(now + seconds)
    ref.current.sound = null
  }

  // call from the tap itself: browsers only let audio start from a user gesture
  const drop = () => {
    const { ctx, buffer } = ref.current
    if (!ctx || !buffer) return
    ctx.resume()
    fadeOut(0.05)
    const gain = ctx.createGain()
    gain.gain.value = NEEDLE_VOLUME
    gain.connect(ctx.destination)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(gain)
    source.start(ctx.currentTime + NEEDLE_DELAY)
    ref.current.sound = { source, gain }
  }

  return { drop, fadeOut }
}
