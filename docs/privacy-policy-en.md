# Privacy Policy - DarkBlueThemeX

Last Updated: December 25, 2026

## Overview

"DarkBlueThemeX" (the "Extension") is a browser extension that converts X's (formerly Twitter) dark theme (Lights Out) into the classic DarkBlue (Dim) theme. This Extension respects user privacy and collects no personal information as part of the theme conversion. The only exception is the contact form you submit yourself (see "Contact form").

## Permissions Used

### storage
- Used to save the toggle (enabled/disabled) state
- The only data kept in sync storage is a single boolean value (true/false)
- If you choose a display language, that language and its dictionary are saved in `chrome.storage.local`
- A draft of the contact form being filled in is kept temporarily in `chrome.storage.session` (see "Data Storage")
- The toggle state uses Chrome's sync storage so it is synchronized across devices signed into the same account
- The extension also keeps display-related flags in `localStorage` and the contact authentication session in the extension's own `localStorage` (see "Data Storage")

### activeTab
- Used to check the state of the active tab from the popup
- Determines whether the current tab is an X page and displays the theme application status

### Host Permissions ( https://x.com ,  https://twitter.com )
- Required to apply theme conversion CSS to X pages
- The theme conversion feature operates only on these websites

### Kagayoi Support Host Permission ( https://support.kagayoi.com )
- Used only to communicate with the API that authenticates and submits the contact form
- On Chrome, Edge, Brave, and Firefox, this is declared as an optional host permission. The browser asks for it when you press the permission button on the page opened by "Contact support"; if you decline, it is not granted and the theme conversion continues to work

### Optional Firefox Data Collection Permissions
- The email address and optional name are declared as `personallyIdentifyingInfo`; the six-digit verification code and authentication session as `authenticationInfo`; the subject and message as `personalCommunications`; and the product ID, extension version, locale, browser type and version, OS type and version, and CPU architecture as `technicalAndInteraction`
- All are optional. Firefox asks for your consent when you press the permission button on the page opened by "Contact support"; declining does not affect theme conversion

## Data Collection

This Extension never collects any of the following automatically:
- Browsing history
- Cookies
- Location data
- Analytics data

Your name and email address are received only when you type them into the contact form and submit it. If you do not use the form, they are never received.

## External Communication

Apart from the contact form below, this Extension does **not** communicate with any external servers. All theme conversion is performed entirely within the browser.

## Contact form

Only when you press "Contact support" in the settings popup and submit the form does the Extension send the following to Kagayoi Support ( https://support.kagayoi.com ). No such request happens unless you press the button.

- The email address, optional name, inquiry category, subject, and message you entered
- Product ID, extension version, and locale
- Browser type and version, OS type and version, and CPU architecture (used to investigate issues and respond to inquiries; on Firefox, only if you allow it)

On first use, the six-digit code delivered by email is sent to Kagayoi Support to verify you. After verification, Kagayoi Support stores the inquiry and replies so that you and support staff can access them. Nothing you view on X ( https://twitter.com ) and none of your theme settings are sent.

## Data Storage

The Extension stores the following operational settings and, if you use the contact form, a draft and an authentication session.

| Location | Data | Purpose |
|---|---|---|
| `chrome.storage.sync` | Toggle enabled/disabled state (a single boolean value) | Persists your setting. Synchronized across devices through Chrome's account sync feature |
| `localStorage` on  https://x.com  /  https://twitter.com  | Flag for whether the theme was active last time (`darkbluethemex_was_active`) | Prevents the brief flash of the black theme on page load (FOUC) by deciding colors without waiting for the asynchronous settings read |
| `localStorage` on  https://x.com  /  https://twitter.com  | Debug logging flag (`dbtx_debug`, unset by default) | Read only when you set it yourself while troubleshooting |
| Extension `localStorage` | Email address, access token, and expiration time (`kagayoi-support-session`) | Lets you send inquiries to Kagayoi Support without verifying again until it expires, even after you close the contact page and open it later. It is not synchronized between browsers |
| `chrome.storage.local` | Selected display language and its dictionary | Switches the language of the UI. Not synchronized |
| `chrome.storage.session` | Contact form draft (name, email address, category, subject, message, the email address being verified or already verified, the time the verification code was requested, and an identifier that prevents duplicate submission) | Lets you resume after closing the contact page. Not synchronized |

The authentication session expires 30 days after you verify your email. It remains after you close the page or the browser, and the form removes an expired session when it next reads it. Removing the extension clears it earlier. You can clear display-related flags by clearing the relevant site's browsing data.

The contact form draft does not include the verification code or access token and is not sent anywhere until you perform a send action. It is removed when the inquiry is sent successfully, when you clear all input, when a verified session of another account is detected, when the browser closes, or when the extension is reloaded or updated.

## Third-Party Sharing

Apart from what you submit through the contact form, this Extension collects no data, so there is nothing to share with third parties. Contact form content goes to the developer's (Kagayoi) support desk and is never passed to advertising or analytics third parties.

## Contact

For questions regarding this privacy policy, please open an Issue on the GitHub repository.

## Changelog

- December 25, 2026: Documented the temporary contact form draft and the saved display language
- December 16, 2026: Corrected the storage location (`localStorage`) and retention period of the authentication session to match actual behavior
- August 28, 2026: Documented optional contact permissions and authentication session storage
- February 18, 2026: Initial release
