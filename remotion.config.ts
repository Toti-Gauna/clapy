import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Software GL: renders the same on laptops, CI and cloud containers without a GPU.
Config.setChromiumOpenGlRenderer("swangle");

// Optional: point Remotion at a Chrome Headless Shell that is already installed.
const chrome = process.env.REMOTION_CHROME;
if (chrome) {
  Config.setBrowserExecutable(chrome);
}
