import {Config} from '@remotion/cli/config';

// Reuse the installed browser; do not download a second copy into OneDrive.
Config.setBrowserExecutable('C:/Program Files/Google/Chrome/Application/chrome.exe');
Config.setConcurrency(1);
