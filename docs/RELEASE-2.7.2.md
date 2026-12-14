# ZLHRS Theme Studio 2.7.2 — Automatic ChatGPT icon recovery

Fixes the generic Windows taskbar icon that could return after a ChatGPT update, even when the theme shortcut had the correct logo.

Studio now restores both native ChatGPT window icons and checks for resets every three seconds. The helper follows the supported Microsoft Store ChatGPT package across version changes, handles recreated main windows, and exits when Studio closes. It does not modify ChatGPT installation files or pet windows.

**Keep Theme Studio running when using ChatGPT with a theme.** Recovery is active during that session. Future changes to Windows or ChatGPT may still require a compatibility update; this is not a guarantee against every future icon issue.

## Downloads

- **Windows portable ZIP:** extract the entire folder and open ZLHRS Theme Studio.exe. Includes ChatGPT and Claude support and all 99 themes.
- **Windows installer:** install or update Studio normally.
- **Claude Themes ZIP:** optional standalone data-only pack for Claude Desktop Themes. The Windows ChatGPT icon fix is in Studio; Claude theme content remains unchanged.
- **Source ZIP:** updated source, including the icon recovery helper.

Existing personal themes and selections are preserved. Pets remain in your ChatGPT account and are selected manually.

## Validation

The recovery helper was tested against a running ChatGPT 26.1209 window: both icons were deliberately reset and restored automatically. Release checks verify the packaged helper, bundled logo, version, theme inventory and required theme assets. Every uploaded release file is checked against its SHA-256 digest before publication.

Windows binaries are provided. No new macOS or Linux binaries are included in this release.
