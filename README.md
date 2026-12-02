# Yogita Poetry – updated personal iPhone app

## Updates in this version
- Permanent handwritten signature: **✎ Yogita Goswami**.
- The first non-empty line in the poem box is treated as the decorated heading. The remaining lines are the poem; a blank line after the heading is recommended.
- Automatic background matching based on common Hindi and English words, plus manual background choices.
- Six locally stored illustrated backgrounds: floral, nature, moonlit night, rainy day, sunrise, and parchment.
- PNG export is generated directly on a canvas. It wraps long lines, reduces the font size for long poems, and increases the image height when needed so poem lines are not clipped.
- On iPhone, the Save button uses the native share sheet when supported. Choose **Save Image** to save it to Photos.
- Poems remain in browser local storage on the device.

## Publish updated version
1. Extract the ZIP.
2. Open your existing GitHub repository (`StudentRepo`).
3. Choose **Add file → Upload files**.
4. Upload and overwrite the updated root files and the complete `backgrounds` folder.
5. Commit the changes to `main`.
6. Wait for GitHub Pages deployment to finish, then refresh the app on iPhone.

Keep `index.html` at the repository root. Do not upload the whole `yogita-poetry` parent folder as a nested directory.

## Heading format
Example:
```
खामोशी की आवाज़

कभी कभी खामोशी भी बहुत कुछ कह जाती है...
कुछ बातें लफ़्ज़ों की मोहताज नहीं होतीं।
```

The first line becomes the decorative heading. The lines after the blank line become the poem body.

## Notes
- Automatic background matching is a lightweight keyword-based local feature, not an AI service. Users can override it with the background selector.
- Export image height grows for longer poems instead of cutting text off. Extremely long poems can create very tall images; the app prioritises retaining all lines.
- No account, backend, analytics, or poem upload endpoint is included.
