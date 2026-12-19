# HanziPath

Learn 100 common simplified Chinese characters in 20 five-character lessons. Each character has tone-marked pinyin, an English meaning, a usage example with a translation, and Mandarin audio for both the character and the example.

## Open the app

1. **[Download HanziPath as a ZIP](https://github.com/jtang244/chinese/archive/refs/heads/main.zip)** or choose **Code → Download ZIP** on GitHub.
2. Extract the entire ZIP. On Windows, right-click it and choose **Extract All**. On macOS, double-click it.
3. Open the extracted `chinese-main` folder and double-click **`index.html`**. If asked, choose a browser such as Chrome or Edge.

The app works offline. No installation, account, or local server is required. Keep the extracted files together so the page can find the audio, fonts, and lesson data. If you see source code on GitHub, open the extracted copy of `index.html` on your computer instead.

![HanziPath lesson dashboard with the first five characters, daily quiz and progress tracker](desktop.png)

## Try your first lesson

1. Under **Learn**, choose **Start lesson**. You can also select any topic in **Lesson path**.
2. Select the speaker beside the pinyin to hear the character. The speaker in **Example** plays the full phrase or sentence. Use the gear in the top right to slow down playback.
3. Select **Got it** to mark the character as learned. Finish all five cards to complete the lesson, then choose **Quiz me on this lesson** for extra practice.
4. Open **Daily quiz** to review up to ten learned characters. Questions cover meanings, pinyin, and listening. You can leave midway and resume the same day.

A fresh review is available each local calendar day. New characters get priority, followed by those due earliest. Correct answers increase the review interval. Extra practice leaves your daily score unchanged.

## Find a character

Open **Characters** and search by Chinese character, English meaning, or pinyin. For example, try `好`, `good`, `hǎo`, `hao`, or `hao3`. Select a card to see the example or mark a character you already know as learned. Marking a character as new clears the current quiz.

The course groups common characters by topic. Each card focuses on one reading and meaning.

## Keep your progress

Your progress, streak, and settings stay in this browser profile on this device. Reopen the same file in the same location. Bookmark it for easy access. Moving the folder, switching browsers, using private browsing, or clearing browser data can make saved progress unavailable.

## Assets

- Mandarin syllables from @hanzikite/pinyin-mp3. Full examples and the isolated neutral syllables 们 and 么 use speech synthesized locally with sherpa-onnx and vits-zh-hf-fanchen-C. Natural sentence pronunciations can differ from isolated tones.
- DM Sans and Ma Shan Zheng via Fontsource, Lucide icons. License files are in assets.
- Original landscape drawn with art.js and saved as scene.webp.

## Development

With Node.js and Chrome installed, run `npm ci` and then `node test.cjs`. The test uses a temporary browser profile.
