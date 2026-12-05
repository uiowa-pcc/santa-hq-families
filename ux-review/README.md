# Usability review harness

The baseline is the deployed web checkout at daff42e. This branch adds only review scripts. The standalone proposal and audit are separate deliverables. No native work or production deploy belongs to this branch.

Run from the checkout root. The scripts require Python Playwright and the workspace Chromium executable at ../review/chromium-dist/chromium. They use routed synthetic responses or a standalone HTML file. Neither script contacts production.

- `python ux-review/baseline-smoke.py`
- `python ux-review/preview-smoke.py /path/to/Santa_HQ_Usability_Preview.html`

## Integrated preview

Run `npm run build`, then `python ux-review/package-preview.py ../Santa_HQ_Final_Usability_Preview.html`. Pillow is used only in the preview packaging step. Use `python ux-review/integrated-smoke.py` and `python ux-review/integrated-hunt-smoke.py` to verify the standalone file with the workspace Chromium.

The package includes the actual UI assets and a separate fictional endpoint fixture. The fixture is excluded from the production build. The standalone artifact requires a recent browser with gzip stream support and has no live sync. The fixture illustrates the data boundary. It does not implement real authentication or production data access.

Run `python ux-review/service-worker-upgrade.py` after the asset build to check the previous production cache updating on a local origin. This is an emulated phone browser, with physical iPhone Home Screen verification still required.
