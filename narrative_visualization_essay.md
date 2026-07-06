# Narrative Visualization Essay

## Project: Longer Lives, Uneven Progress

### Messaging

The central message of this narrative visualization is that global life expectancy improved substantially between 1952 and 2007, but that progress was uneven. The visualization is designed to communicate three connected ideas. First, every continent gained years of life during the period. Second, those gains did not eliminate large regional differences: the population-weighted average for Oceania remained more than 26 years higher than the average for Africa in 2007. Third, national income is strongly associated with life expectancy, but it does not completely determine it. Countries with similar GDP per person can still have noticeably different life expectancies.

The story intentionally moves from a broad historical pattern to a comparison of outcomes and then to an exploratory view of individual countries. This sequence helps the viewer understand both the overall improvement and the inequality hidden inside the global average. The wording used in the headings, annotations, and summary statistics consistently reinforces the idea of "progress, but not equal progress."

### Narrative Structure

The visualization follows an interactive slideshow structure. It contains three ordered scenes, and the viewer can move through them with the numbered scene tabs, Previous and Next buttons, or progress indicators. This structure is appropriate because the message is easiest to understand when the evidence is introduced in a deliberate order. The first two scenes guide the viewer through the main argument, while the final scene allows free exploration.

The slideshow is interactive rather than fully linear. A viewer may revisit an earlier scene at any time by selecting a scene tab. Exploration is concentrated in Scene 3, where a year slider and continent filters allow the viewer to examine the relationship among life expectancy, GDP per person, population, geography, and time. This placement follows the narrative principle of explanation before exploration: the viewer first receives enough context to interpret the variables correctly, then receives control over the data.

### Visual Structure

All three scenes use a shared page template. The scene navigation remains at the top, followed by a scene number, headline, explanatory sentence, and a highlighted summary statistic. The chart appears in the same card and uses consistent margins, typography, axis styling, continent colors, annotation design, and navigation controls. This repeated structure reduces the effort required to understand each new scene.

The visual hierarchy directs attention in a specific order. The viewer first sees the scene headline, then the summary statistic, then the chart and annotation. Muted gridlines and neutral axes provide context without competing with the data. Each continent has the same color in every scene, so a viewer can track a region without relearning the encoding. The annotation boxes use a white background, a dark leader line, a bold heading, and short explanatory text. This makes the annotations visibly part of the narrative while preserving chart readability.

The page is responsive and can be used on desktop or mobile screens. It also includes semantic headings, descriptive chart labels, keyboard-focusable bubbles, and reduced-motion support. These features help viewers understand and navigate the scenes beyond the default mouse-based interaction.

### Scenes

**Scene 1: Global progress.** The first scene uses a multi-series line chart of population-weighted life expectancy for Africa, the Americas, Asia, Europe, and Oceania from 1952 through 2007. It establishes the overall historical trend: every line rises over the period. The highlighted statistic reports that the global population-weighted average increased by approximately 20 years. The scene also annotates Asia's gain of approximately 26.5 years, the largest increase among the five continental groups. This scene answers the first question in the story: did longevity improve broadly over time?

**Scene 2: Uneven outcomes.** The second scene changes to a horizontal range chart. For each continent, an open circle marks the 1952 value, a filled circle marks the 2007 value, and a thick connecting line shows the direction and magnitude of change. The chart is ordered by the 2007 value so the remaining inequality is immediately visible. A summary statistic identifies the approximately 26.5-year difference between Oceania and Africa in 2007. An annotation on Africa emphasizes that a 15.8-year improvement was meaningful but did not close the regional gap. This scene answers the second question: did shared improvement produce equal outcomes?

**Scene 3: Explore the pattern.** The final scene uses a bubble scatterplot. GDP per person is encoded on a logarithmic horizontal axis, life expectancy is encoded on the vertical axis, bubble area represents population, and color identifies continent. The year slider changes the displayed year, and continent buttons filter the displayed countries. Tooltips provide country-level details. The fixed annotation explains that higher income generally aligns with longer life but is not a deterministic rule. This scene answers the third question: how do the continental patterns appear at the country level, and how do income and longevity relate?

The scenes are ordered from aggregate trend, to aggregate comparison, to country-level exploration. This progression prevents the large number of points in the scatterplot from overwhelming the viewer before the core message is established.

### Annotations

Annotations use one consistent template across scenes. Each annotation contains a small data anchor, a dark leader line, a white bordered box, a bold title, and one or two short lines of explanatory text. The template creates continuity between different chart types and makes annotations visually distinct from tooltips.

The annotations are part of the scene and remain visible without a mouse event. In Scene 1, the annotation points to Asia's 2007 endpoint and identifies the largest continental gain. In Scene 2, the annotation points to Africa's 2007 value and explains the contrast between improvement and the remaining gap. In Scene 3, the annotation summarizes the scatterplot's central interpretation: the relationship between income and longevity is strong but imperfect. These annotations support the messaging by focusing attention on evidence that advances the narrative rather than merely labeling arbitrary values.

Tooltips are separate from the narrative annotations. They appear only during hover or keyboard focus and provide details on demand for individual countries. This distinction preserves the required narrative role of annotations while still enabling free-form exploration.

### Parameters

The JavaScript uses a `state` object as the parameter set for the narrative visualization. The three principal state variables are `currentScene`, `selectedYear`, and `selectedContinent`.

`currentScene` determines which scene-rendering function is called and which scene copy, statistic, navigation state, and chart are displayed. `selectedYear` determines which year of country data is shown in the scatterplot. `selectedContinent` determines whether the scatterplot shows all countries or only countries from one continent. The color map, chart dimensions, axis domains, and aggregation results function as additional configuration values used consistently by the scene functions.

The scene functions read the state rather than storing independent interface values. This makes the construction of each scene predictable and ensures that interface controls and the chart remain synchronized.

### Triggers

Triggers connect user actions to changes in the parameters. The scene tabs, progress indicators, Previous button, and Next button are event listeners that update `currentScene` and call `updateScene()`. The year slider updates `selectedYear` and calls the scatterplot update function. The continent buttons update `selectedContinent`, update the active-button styling, and redraw the displayed bubbles. A window resize listener also redraws the current scene so the visualization remains responsive.

These triggers provide both guided navigation and optional exploration. They also make the relationship between an action and its effect clear: scene controls replace the chart with the next narrative scene, while the final-scene controls update only the data marks within that scene.

### Data and Methods

The project uses the Gapminder five-year country dataset distributed through Plotly. The file contains country, year, population, continent, life expectancy, and GDP per capita variables for 142 countries at five-year intervals from 1952 to 2007. The visualization loads the local CSV with D3.

For Scenes 1 and 2, continental values are calculated as population-weighted averages rather than unweighted averages of countries. The global change shown in Scene 1 is also population weighted. Weighting prevents a small country and a very large country from contributing equally to a regional average. GDP per person in Scene 3 is displayed on a logarithmic scale because its distribution spans a wide range; the log scale prevents high-income observations from compressing the majority of countries into a narrow section of the chart.

The visualization is descriptive and should not be interpreted as establishing a causal effect of GDP on life expectancy. Income is one important correlate, but health systems, public policy, conflict, inequality, education, sanitation, and other factors also influence longevity.
