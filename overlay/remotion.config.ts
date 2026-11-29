import {Config} from '@remotion/cli/config';

// Day 100 History overlay layer: rendered on GitHub Actions only (never on the user's PC).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(90);
Config.setCodec('h264');
Config.setCrf(18);
Config.setX264Preset('veryfast');
Config.setMuted(true); // the engine's mix.wav is muxed with ffmpeg afterwards
Config.setOverwriteOutput(true);
