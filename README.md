# Longer Lives, Uneven Progress

This folder contains a complete D3 narrative visualization for the CS 416 narrative visualization assignment.

## Files

- `index.html` - page structure and narrative text
- `styles.css` - responsive layout and visual styling
- `script.js` - D3 scenes, annotations, parameters, and triggers
- `data/gapminder.csv` - Gapminder five-year dataset
- `narrative_visualization_essay.pdf` - submission essay

## Narrative structure

The project uses an **interactive slideshow** with three scenes:

1. Continental life-expectancy trends from 1952 to 2007
2. A direct comparison of 1952 and 2007 outcomes
3. A user-controlled GDP/life-expectancy bubble chart

## Test locally

Do not double-click `index.html`, because browsers may block loading the CSV from a local file. From this folder, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a new public GitHub repository, for example `gapminder-narrative`.
2. Upload every file and folder from this project folder to the repository root.
3. In GitHub, open **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for the deployment to finish. Your URL will normally be:

   `https://YOUR-USERNAME.github.io/gapminder-narrative/`

7. Open the URL in a private/incognito window and test all three scenes, the slider, filters, and tooltips.
8. Paste that URL into the assignment's URL field. The Title and Caption boxes are optional.
9. Upload `narrative_visualization_essay.pdf` in the PDF upload field.

## Data source

Gapminder five-year country data distributed through Plotly:
`https://github.com/plotly/datasets/blob/master/gapminderDataFiveYear.csv`
