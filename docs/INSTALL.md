# Install Pink & Purple Math Blocks on iPhone

You can play this app in Safari, or add it to your Home Screen for a more app-like experience. No App Store download, separate login, or subscription is needed.

**App link:** [https://thompsta.github.io/pink-purple-math-blocks/](https://thompsta.github.io/pink-purple-math-blocks/)

## Step-by-step walkthrough

![Illustration of the four iPhone installation steps: open the URL in Safari, tap Share, Add to Home Screen, enable Open as Web App if available, and Add.](images/iphone-install-guide.png)

The diagram illustrates the actions rather than reproducing an actual iPhone screen. The layout and labels can vary by iOS version.

### 1. Open the app in Safari

- Tap the [app link](https://thompsta.github.io/pink-purple-math-blocks/) on your iPhone.
- If you opened it in an in-app browser (for example, in a messaging app), choose **Open in Safari** or copy the link into Safari.
- Wait for the game to load.

### 2. Open the Share menu

- Depending on your Safari toolbar layout, tap the share icon (a square with an upward arrow) directly, or open the **Page Menu** and choose **Share**.

### 3. Select Add to Home Screen

- Scroll through the share actions until you find **Add to Home Screen**.
- If the action is hidden, scroll to the bottom, choose **Edit Actions**, and add **Add to Home Screen**.

### 4. Add it as an app

- Keep the suggested name or rename it if you prefer.
- Turn on **Open as Web App** if Safari offers this switch. Older iOS versions may not display it.
- Tap **Add**.

### 5. Launch and play

<img src="../icons/icon-192.png" alt="Pink & Purple Math Blocks app icon" width="96" height="96">

Look for the new Math Blocks icon on your Home Screen. Tap it and open the app while online at least once so the service worker can cache its files.

Tap the settings icon to choose tens and ones colors, or select a learning level. Start with the eight core questions and use bonus questions only if desired.

### 6. Optional: check offline play

1. Close the app, turn on Airplane Mode and ensure Wi-Fi is off.
2. Open the Home Screen icon.
3. Start or resume an activity. If the app doesn't load, reconnect to the internet, reopen it, wait for it to load and try again.

The app's shell and number-generation rules are designed to work offline after caching.

## Update an installed app

1. Launch the Home Screen app while online.
2. Tap the settings icon, scroll to **App information**, and check the displayed version.
3. Tap **Check for updates**. Wait for the new version to download, if available.
4. Tap **Update now** in parent settings or on the end-of-round notice. Finish or cancel any unsaved edits first.
5. After the app reloads, check the displayed version. Confirm your saved progress and preferences are still present.

If you installed the app before the update controls existed, open it online and close all app instances/tabs before reopening; it may take another launch. If a check fails, keep using the cached version and try again online. Do not clear website data just to refresh the app; that may erase your local progress.

## Troubleshooting

| Problem | Try this |
|---|---|
| Web page is missing or shows 404 | Confirm the repository owner enabled GitHub Pages and the deployment completed. Recheck the URL, including the repository path. |
| No Add to Home Screen action | Open the URL directly in Safari. Check Edit Actions. |
| App opens in Safari rather than standalone | When offered, select Open as Web App before tapping Add; the exact experience varies by iOS version. |
| App still shows an earlier version after an update | Use **App information → Check for updates → Update now** when available. For older installations, close all app tabs and reopen online. |
| Can't open offline | Reopen online first, wait for the app to load, then test again. |
| Progress is missing across browsers or phones | Progress is stored on the local browser/installation. It is not synchronized across devices. Clearing site data may erase saved progress. |

## Repository owner: publish or update the app

You only need to configure GitHub Pages once for the repository. Merging updates into the publishing branch triggers subsequent deployment.

1. Open the [repository](https://github.com/thompsta/pink-purple-math-blocks) and choose **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait for the Pages deployment to complete. The site address appears in Pages settings once published.
5. Open the public app URL above and test it on your phone. Do not change or disable your branch protections merely to configure deployment.

The repository uses static files and a service worker; there's no npm build or separate hosting account needed. The public URL is the expected Pages URL, not a confirmation that your deployment has completed.

## Official references

- [Apple: Turn a website into an app in Safari on iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27)
- [GitHub: Configure a publishing source for a Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

[Back to README](../README.md)

## Restart or reset without clearing browser history

Open **Parent settings → Reset progress**, choose **Restart current game**, **Reset learning progress** or **Reset to defaults**, and confirm. Progress-only resets keep your settings. A defaults reset restores original settings. Tap **Back to game** to play a fresh round. Browser history, other apps and the offline cache are unaffected. If saving fails, the app reports that the reset did not change current progress.
