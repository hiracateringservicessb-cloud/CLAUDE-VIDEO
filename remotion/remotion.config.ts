import { Config } from "@remotion/cli/config";

// WebGL needs a GL backend when rendering headless. swangle = software
// (works everywhere, incl. CI/cloud); switch to "angle" for GPU speed.
Config.setChromiumOpenGlRenderer("swangle"); // use "angle" on a machine with a GPU
Config.setVideoImageFormat("png");
