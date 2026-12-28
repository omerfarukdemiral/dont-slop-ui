---
name: dont-slop-ui
description: 30 rules and a pre-delivery checklist that keep an interface from looking AI-generated. Use it whenever you design, restyle or review a screen, dashboard, form, list, landing page or component. Also triggers on "slop", "looks like AI", "unslop", "clean up this UI", "simplify this screen", "dont-slop-ui".
---

# dont-slop-ui

The rules come from the three-part video series "How to unslop your UI" by Gökhan Kurt (@gkurttech), ten rules per part.

The author's warning comes first. Do not apply the rules blindly. A screen should show the intent of the person who made it. The rules target interfaces that a model produced on autopilot and nobody checked. If you have a real reason to break one, break it and write the reason in a code comment. Good interfaces take several rounds of looking and fixing.

## How to use it

1. Before writing the screen, answer in one sentence: "What will the user do here?" Anything that does not serve that sentence is a candidate for deletion.
2. Write the screen.
3. Take a screenshot at desktop and mobile widths. Go through the 30 rules in order and fix every violation.
4. Leave rule 5 (critique, then delete more) for last and do a second round.

Deleting is for decoration and repetition. Facts, controls and warnings the user needs stay.

## Part 1

### 1. No coloured left borders
Do not put a coloured stripe on the left of cards or rows. A plain row is enough.

### 2. Delete extra text
Remove the description under a label, the intro paragraph above a form and the "When you press this button..." note. Do not repeat what the user knows or what the label already says.

### 3. No modal inside a modal
Never open a second modal from the first. Expand the flow in place or move it to its own page.

### 4. Write plainly
"Files", not "Your files, finally free". "Upload file", not "Let's get started!". Headings and buttons say what the thing is.

### 5. Critique, then delete more
When the screen is done, ask of each element: "Would the user lose something without this?" Welcome lines, stat boxes and per-row notes usually go.

### 6. Badges are for exceptions
Do not give every row a status badge. The normal state is plain text. Only the state that needs attention, such as "Delayed", gets a badge.

### 7. No layout shift
Content must not jump when an image, data or a state loads. Reserve image space with an aspect ratio. Keep button width fixed when its text changes. Reserve room for error messages.

### 8. Make the whole row clickable
If only a small "View" link opens the item, turn the whole row into the link. Put a small chevron on the right, not a separate button.

### 9. Study real apps
Before building a new kind of screen, look at the same screen in three well-known apps. In checkout, the total sits right above the pay button. Copy habits, do not reinvent them.

### 10. Use one skeleton
A loading skeleton has the shape of the content that is coming, and it is the same component everywhere.

## Part 2

### 11. No glow, no gradients
No purple-pink gradient cards, glowing shadows or gradient buttons. Flat background, dark text, plain button.

### 12. Emoji are not icons
Do not use emoji in place of icons. Pick from one single-colour set with one stroke width, such as Lucide. If an icon adds no meaning, leave it out.

### 13. No fake live dots
A pulsing dot belongs only on something that is live right now.

### 14. No eyebrow labels
Delete the small, uppercase, letter-spaced label above a heading. The heading stands alone.

### 15. Fix the scrollbar
No thick grey system scrollbar inside a card. Use a thin one close to the background colour. Do not open a scroll area inside a page that already scrolls.

### 16. Name the action on the button
"Send invite", "Create term", "Archive class" instead of "Submit", "OK", "Confirm".

### 17. Use fewer font sizes
At most three sizes per screen: heading, body, small. Build hierarchy with weight and colour, not size.

### 18. No unusual characters
No section signs, em dashes, curly quotes, arrows or other ornamental characters in interface text. If it is not on the keyboard, it does not go in the text. Currency signs and letters of the language are fine.

### 19. Do not invent numbers
No "10,000+ happy customers", "99.9% uptime" or "10x faster" unless it is true. No real data means no stat box.

### 20. Reuse components
A control that does the same job is the same component everywhere. Look for an existing one before writing a new one.

## Part 3

### 21. Do not draw photos
Where a real photo belongs, do not put a gradient sunset or an SVG landscape. Without a real image there is no image area, or a flat placeholder.

### 22. No sparkle icon
Remove the sparkle next to "Summarise" or "Improve". AI features carry their name like any other button.

### 23. One format for dates and numbers
Do not mix "4 Jan 2027", "01/05/27" and "Friday" in one table. Use one date formatter and one number formatter.

### 24. Colour only carries meaning
No differently coloured icon box per row, no differently coloured tag per label. The accent colour has one meaning: error, warning or primary action.

### 25. Highlight the row on hover
A clickable row gets a light background across its full width and a pointer cursor. A row that is not clickable gets no highlight.

### 26. One primary button
One filled button per screen or section. The others are secondary.

### 27. Delete AI words
"Effortlessly", "seamless", "empower", "elevate", "game-changing", "cutting-edge". Write "Plan the week", not "Effortlessly plan your shifts".

### 28. Fewer borders
No cards inside cards, no frame around every field, no box around every value. Group with space and headings. A thin divider between rows is enough.

### 29. Same width on every page
Content does not get narrower or wider between tabs and pages. One maximum width, one horizontal padding.

### 30. Align everything
Labels, fields, buttons and headings start on the same left line. Use one spacing scale in multiples of 4 or 8 px.

## Checklist before delivery

Look at the screenshot. Every answer should be yes.

- The screen has a one-sentence purpose and every element serves it.
- No coloured stripe, gradient, glow, emoji icon, sparkle icon or drawn photo.
- No eyebrow label and no ornamental characters.
- Every badge marks an exception and every live dot is live.
- No invented numbers. Dates and numbers use one format.
- The accent colour appears only where it means something.
- One filled button, and every button names its action.
- Headings and copy are plain. No marketing tone, no AI words.
- At most three font sizes.
- No card in a card, no modal in a modal. Space does the grouping.
- List rows are fully clickable and highlight on hover.
- Skeletons match the content and nothing jumps after loading.
- Pages share one width and one left line.
- Scrollbars are thin and there is one scroll area.
- The same job always uses the same component.
- No fact, control or warning the user needs was lost along the way.
