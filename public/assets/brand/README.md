# Logos

The Amihan Stays and Resorts logos, one colour each. The client's brand kit (December 2026) came as a flat picture, so `scripts/build-logo.py` traces the mark and the wordmarks from crops of it (`scripts/brand/`) and sets the line under the name in Noto Serif SemiBold. The kit's picture says "Group of Properties" there; the client chose "Stays and Resorts". Replace these with the original logo files when they arrive. To rebuild:

```
python scripts/build-logo.py <static Noto Serif SemiBold .ttf>
npx svgo --precision 2 public/assets/brand/*.svg
```

- `amihan-emblem.svg`: the brand mark alone. `amihan-emblem-white.svg` is used in the Dashboard.
- `amihan-lockup.svg`: the secondary logo, the mark beside "amihan". `amihan-lockup-white.svg` is used in the header.
- `amihan-logo.svg`: the primary logo, the mark above "AMIHAN", for light grounds.
- `amihan-logo-white.svg`: the primary logo in white. Used in the footer.
- `amihan-favicon.svg`: the mark in white on Navy Blue. `amihan-favicon-32.png`, `/favicon.ico` and `/apple-touch-icon.png` are drawn from it.

Colours: Navy Blue `#013160` on light grounds, white on the kit's colours. Never stretch or redraw a logo, or recolour it outside these.
