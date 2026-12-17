
const folder = "sounds/";

// Background sound
const wind = new Audio(folder + "noise.wav");

// Random atmosphere sounds
const tracks = [
    new Audio(folder + "amo1.wav"),
    new Audio(folder + "amo2.wav"),
    new Audio(folder + "amo3.wav")
];

// Hover sounds
const objectSound = new Audio(folder + "glow.wav");
const menuSound = new Audio(folder + "menu click.wav");

// Settings
const fadeTime = 3;
const ambientVolume = 0.5;
wind.loop = true;
wind.volume = 0.03;
objectSound.volume = 0.03;
menuSound.volume = 0.03;

let started = false;
let currentTrack = 0;
let isFading = false;

// Prepare atmosphere sounds
tracks.forEach(function(sound) {
    sound.volume = 0;
    sound.preload = "auto";
});

// Play audio
function playSound(sound) {
    return sound.play().catch(function(error) {
        console.log("Sound error:", error);
        throw error;
    });
}

// Fade in and fade out
function fade(sound, targetVolume, duration, onEnd) {
    const startVolume = sound.volume;
    const startTime = performance.now();

    function update() {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        sound.volume = startVolume +
            (targetVolume - startVolume) * progress;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else if (onEnd) {
            onEnd();
        }
    }

    update();
}

// Random crossfade
async function nextAtmosphere() {
    if (isFading) return;

    isFading = true;

    let nextTrack = Math.floor(
        Math.random() * tracks.length
    );

    while (nextTrack === currentTrack) {
        nextTrack = Math.floor(
            Math.random() * tracks.length
        );
    }

    const oldSound = tracks[currentTrack];
    const newSound = tracks[nextTrack];

    newSound.currentTime = 0;
    newSound.volume = 0;

    try {
        await playSound(newSound);
    } catch (error) {
        isFading = false;
        return;
    }

    currentTrack = nextTrack;

    fade(newSound, ambientVolume * masterVolume, fadeTime * 1000);

    fade(oldSound, 0, fadeTime * 1000, function() {
        oldSound.pause();
        oldSound.currentTime = 0;
        isFading = false;
    });
}

// Check remaining time
setInterval(function() {
    if (!started || isFading) return;

    const sound = tracks[currentTrack];
    const remaining = sound.duration - sound.currentTime;

    if (remaining <= fadeTime) {
        nextAtmosphere();
    }
}, 100);

// Start audio after first click
function startAudio() {
    if (started) return;

    started = true;

    currentTrack = Math.floor(
        Math.random() * tracks.length
    );

    const sound = tracks[currentTrack];

    playSound(wind).catch(function() {});

    playSound(sound).then(function() {
        fade(sound, ambientVolume * masterVolume, fadeTime * 1000);
    }).catch(function() {
        started = false;
    });
}

document.addEventListener("pointerdown", startAudio);

// Hover sound for spheres and TV
window.playObjectSound = function() {
    if (!started) return;

    objectSound.currentTime = 0;
    playSound(objectSound).catch(function() {});
};

// Hover sound for menu
const menuItems = document.querySelectorAll(
    "#menu a, #menu button, #menuToggle"
);

menuItems.forEach(function(item) {
    item.addEventListener("mouseenter", function() {
        if (!started) return;

        menuSound.currentTime = 0;
        playSound(menuSound).catch(function() {});
    });
});

// Master volume
const volumeSlider = document.getElementById("volumeSlider");
const muteButton = document.getElementById("muteButton");
const soundWaves = document.getElementById("soundWaves");

let masterVolume = Number(
    localStorage.getItem("roomVolume") ?? 100
) / 100;

let previousVolume = masterVolume || 1;

const allSounds = [
    wind,
    ...tracks,
    objectSound,
    menuSound
];

// Update master volume
function updateVolume() {
    allSounds.forEach(function(sound) {
        sound.muted = masterVolume === 0;
    });

    wind.volume = 0.35 * masterVolume;
    objectSound.volume = 0.4 * masterVolume;
    menuSound.volume = 0.5 * masterVolume;

    if (!isFading) {
        tracks[currentTrack].volume =
            ambientVolume * masterVolume;
    }

    volumeSlider.value = masterVolume * 100;

    soundWaves.style.opacity =
        masterVolume === 0 ? "0" : "1";

    localStorage.setItem(
        "roomVolume",
        masterVolume * 100
    );
}

// Volume slider
volumeSlider.addEventListener("input", function() {
    masterVolume = Number(volumeSlider.value) / 100;
    updateVolume();
});

// Mute and unmute
muteButton.addEventListener("click", function() {
    if (masterVolume > 0) {
        previousVolume = masterVolume;
        masterVolume = 0;
    } else {
        masterVolume = previousVolume;
    }

    updateVolume();
});

updateVolume();

// Resume audio when returning to the room
window.addEventListener("pageshow", function() {
    if (started) {
        playSound(wind).catch(function() {});
        playSound(tracks[currentTrack]).catch(function() {});
    } else {
        startAudio();
    }
});
