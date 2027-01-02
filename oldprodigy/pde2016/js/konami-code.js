// Konami Code Easter Egg (Up, Up, Down, Down, Left, Right, Left, Right, B, A, Enter)
    const konamiSequence = [
      'ArrowUp', 'ArrowUp',
      'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight',
      'ArrowLeft', 'ArrowRight',
      'KeyB', 'KeyA',
      'Enter'
    ];
    let konamiIndex = 0;

    // Two-track jukebox so people don't have to fight over the easter egg music
    const konamiTracks = [
      {
        id: 'track1',
        label: 'Track 1',
        title: 'Konami Egg (Original)',
        src: 'assets/audio/music/konamiegg.mp3'
      },
      {
        id: 'track2',
        label: 'Track 2',
        title: 'Konami Egg (Alt Mix)',
        src: 'assets/audio/music/konamiegg2.mp3' // Replace with your second song path
      }
    ];

    const konamiAudioPlayers = konamiTracks.map((track) => {
      const audio = new Audio(track.src);
      audio.preload = 'auto';
      return audio;
    });
    let activeKonamiTrackIndex = 0;

    function stopAllKonamiAudio() {
      konamiAudioPlayers.forEach((audio) => {
        audio.pause();
        audio.currentTime = 0;
      });
    }

    function playKonamiTrack(index) {
      const safeIndex = (index >= 0 && index < konamiTracks.length) ? index : 0;
      activeKonamiTrackIndex = safeIndex;

      stopAllKonamiAudio();
      const chosenAudio = konamiAudioPlayers[safeIndex];
      chosenAudio.play().catch(() => {});

      const toast = document.getElementById('launchToast');
      const label = toast ? toast.querySelector('p.text-xs') : null;
      const title = document.getElementById('toastVersionName');
      if (label && title && toast) {
        label.textContent = 'Easter Egg Unlocked!';
        title.textContent = `Playing ${konamiTracks[safeIndex].title}`;
        toast.classList.remove('translate-y-24', 'opacity-0');
      }

      const picker = document.getElementById('konamiSongPicker');
      if (picker) {
        picker.querySelectorAll('[data-konami-track]').forEach((btn) => {
          const isSelected = Number(btn.dataset.konamiTrack) === safeIndex;
          btn.classList.toggle('bg-amber-400', isSelected);
          btn.classList.toggle('text-slate-900', isSelected);
          btn.classList.toggle('bg-slate-800', !isSelected);
          btn.classList.toggle('text-slate-200', !isSelected);
        });
      }
    }

    function closeKonamiPicker() {
      stopAllKonamiAudio();
      const picker = document.getElementById('konamiSongPicker');
      if (picker) {
        picker.remove();
      }
      const toast = document.getElementById('launchToast');
      if (toast) {
        toast.classList.add('translate-y-24', 'opacity-0');
      }
    }

    function openKonamiSongPicker() {
      let picker = document.getElementById('konamiSongPicker');
      if (!picker) {
        picker = document.createElement('div');
        picker.id = 'konamiSongPicker';
        picker.className = 'fixed bottom-24 right-5 z-50 w-72 rounded-2xl bg-slate-900 text-white p-4 shadow-2xl border border-slate-700';
        picker.innerHTML = `
          <div class="flex items-center justify-between gap-2 mb-3">
            <div>
              <p class="text-[11px] uppercase tracking-wider text-amber-400 font-bold">Konami Jukebox</p>
              <p class="text-xs text-slate-300">Pick a track (no fighting):</p>
            </div>
            <button type="button" id="konamiCloseBtn" class="px-2 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer">
              Stop
            </button>
          </div>
          <div class="grid grid-cols-2 gap-2">
            ${konamiTracks.map((track, idx) => `
              <button
                type="button"
                data-konami-track="${idx}"
                class="px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer truncate"
                title="${track.title}"
              >
                ${track.label}
              </button>
            `).join('')}
          </div>
        `;

        picker.querySelectorAll('[data-konami-track]').forEach((btn) => {
          btn.addEventListener('click', () => {
            playKonamiTrack(Number(btn.dataset.konamiTrack));
          });
        });

        picker.querySelector('#konamiCloseBtn').addEventListener('click', closeKonamiPicker);
        document.body.appendChild(picker);
      }

      playKonamiTrack(activeKonamiTrackIndex);
    }

    function triggerKonamiEasterEgg() {
      openKonamiSongPicker();
    }

    document.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement && document.activeElement.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
        return;
      }

      const expected = konamiSequence[konamiIndex];
      const matches = e.code === expected || (expected === 'Enter' && e.key === 'Enter');

      if (matches) {
        konamiIndex += 1;
        if (konamiIndex === konamiSequence.length) {
          konamiIndex = 0;
          triggerKonamiEasterEgg();
        }
      } else {
        konamiIndex = (e.code === konamiSequence[0]) ? 1 : 0;
      }
    });
