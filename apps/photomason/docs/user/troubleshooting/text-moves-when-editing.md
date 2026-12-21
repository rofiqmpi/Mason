---
title: Text moves when I start editing a PSD text layer
description: In PhotoMason 0.7.0, a text layer from a Photoshop file can jump when you click it with the Type tool. PhotoMason 0.8.2 fixes the known causes; update.
order: 20
verified: 0.8.2
---

Update PhotoMason. In version 0.7.0, a text layer from a Photoshop file could jump or disappear when you started editing it. PhotoMason 0.8.2 reads the text's styles and position the way Photoshop saved them, so the text stays where it was.

## Symptoms

- You open a PSD that was made in Photoshop and click one of its text layers with the **Horizontal Type Tool**. The text shifts, often to the left, as soon as editing starts.
- Centered text may show as left-aligned in the options bar.
- In some files, text that you click can disappear.

## Fix

2. Open the PSD again and click the text layer with the **Horizontal Type Tool**.

If you already saved the file in 0.7.0 after the text moved, the moved text is now in the file. Go back to your original PSD if you still have it.

## Why this happens


## Still stuck?

