# kurtdasal.com

Static site, no build step. Hosted on Vercel.

- `index.html`: page text and sections
- `work.js`: the list of projects. Edit titles and notes here
- `site.css`, `site.js`: styling and behaviour
- `lenis.min.js`: smooth scrolling (Lenis, MIT license)
- Project form: sends to your inbox through Web3Forms. Paste the access key into `FORM_KEY` at the top of `work.js`. Turnaround text is `TIMES` in `site.js`
- `assets/video`: full videos, loaded only when someone presses play
- `assets/preview`: 6-second silent loops
- `assets/poster`: still image for each video
- `assets/montage.mp4`: silent loop in the headline and the footer name

The `<li class="pre">` lines in `index.html` are a text copy of `work.js` for search and AI crawlers. When you change a project or review, change its line there too.

Client reviews and your rating are in `REVIEWS` at the bottom of `work.js`. The job count and success score are in the `promise` section of `index.html`.

To see where clients come from, share links like `https://kurtdasal.com/?utm_source=instagram`. The label arrives as `came_from` in the form email.

The starter batch price is in the `offer` section of `index.html`, and again in the `batch` lines of `site.js`. Change both.

## Add a project

Replace `new.mp4` and `my-project`, then run these with ffmpeg (sizes are for 9:16; for 16:9 use 854:480, 1200:675):

```
ffmpeg -i new.mp4 -c:v libx264 -crf 23 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart assets/video/my-project.mp4
ffmpeg -ss 1 -t 6 -i new.mp4 -an -vf "scale=480:854,fps=30" -c:v libx264 -crf 27 -pix_fmt yuv420p -movflags +faststart assets/preview/my-project.mp4
ffmpeg -ss 1 -i new.mp4 -frames:v 1 -vf scale=608:1080 assets/poster/my-project.webp
```

Then add a line to `work.js`. It lands in the short-form or long-form section depending on `tall`.
