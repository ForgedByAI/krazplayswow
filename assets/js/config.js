/* ==========================================================
   KrazPlaysWoW — SITE CONFIG
   Edit the values here; the whole site picks them up.
   ========================================================== */
window.KRAZ = {
  name: "Kraz",
  brand: "KrazPlaysWoW",
  tagline: "Horde Shaman · World of Warcraft: Forever",

  socials: {
    twitch:    "https://www.twitch.tv/krazplayswow",
    youtube:   "https://www.youtube.com/@KrazPlaysWoW",
    instagram: "https://www.instagram.com/krazplayswow/"
  },

  twitchChannel: "krazplayswow",

  // YouTube channel ID (starts with "UC..."). Find it on YouTube:
  // Settings → Advanced settings → Channel ID. Used by the auto-updater.
  youtubeChannelId: "UCcgTlqW4GUiNQT5rT5BPCTg",

  // Your main character. The auto-updater (scripts/update-data.mjs) reads the
  // public Armory page every hour and writes data/character.json; these values
  // are only a fallback if that fails.
  main: {
    name: "Kraz",
    realm: "Warforged",
    region: "eu",              // eu | us
    race: "Orc",
    className: "Shaman",
    spec: "Enhancement",
    level: 60,
    guild: "The Sanctuary",
    // The auto-updater reads live data from this page every hour:
    armoryUrl: "https://worldofwarcraft.blizzard.com/en-us/forever/eu/armory/character/kraz-warforged"
  },

  // Weekly stream schedule (local time), e.g. { day: "Mon", time: "20:00" }.
  // Leave empty to show the "no fixed schedule" message instead.
  schedule: [],
  noScheduleText: "No fixed schedule — I go live whenever I can. Follow on Twitch to get notified the moment the stream starts."
};
