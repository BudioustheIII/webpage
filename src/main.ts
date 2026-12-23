import "@fontsource-variable/familjen-grotesk/wght.css";
import { initEntrance } from "./entrance.ts";
import { initMusic } from "./music.ts";
import { initNav } from "./nav.ts";
import { initVideo } from "./video.ts";

initNav();
const video = initVideo();
const music = initMusic();

const { gated } = initEntrance((withMusic) => {
  video.restart();
  if (withMusic) music.play();
  else music.pause();
});

if (!gated) music.resume();
