# 🩸 Blood Donor Connect

A mobile app that helps patients, families and hospitals quickly find willing blood donors and post emergency blood requests. Built for the VTU **Community Project / Societal Project (1BCP308)**, Anuvartik Mirji Bharatesh Institute of Technology (AMBIT), Belagavi. Syllabus topic 24: *Blood Donor and Emergency Blood Availability Portal* (SDG 3, Good Health and Well-being).

## The problem
When a patient needs blood urgently, families call relatives, forward WhatsApp messages and go from hospital to hospital. There is no single, current, local list of donors by blood group and area, so time is lost. National portals such as e-RaktKosh focus on blood bank stock; this app focuses on reaching **volunteer donors directly** and complements them.

## Features
- **Donor registration** with validation: name, phone, email (optional), city, age (18 to 65), gender, blood group, availability, and optional donation history.
- **Smart search** by blood group and city, with **compatible blood groups** (for example an A+ patient also sees O-, O+ and A- donors), marked as exact or compatible.
- **Rest-period tracking**: donors who gave blood recently are marked "Resting until ..." (90 days for men, 120 days for women, as per Indian guidelines) and ranked lower.
- **Donor profile** with contact buttons (call, email) and full donation history.
- **Emergency requests** with units needed, doctor or ward, urgency and notes, listed most urgent first.
- **Mark fulfilled** and a **fulfilled history** tab.
- **One-tap share** of a request to WhatsApp or any app.
- **Three languages**: English, Kannada (ಕನ್ನಡ) and Hindi (हिन्दी), with Baloo fonts.
- Live counters on the home screen, emojis and confetti feedback.

## Tech stack
| Layer | Technology |
|---|---|
| App (frontend) | React Native with Expo, React Navigation |
| Logic | JavaScript: validation, blood-group matching, rest-period and urgency rules, translations |
| Database | Firebase Firestore (collections `donors` and `requests`) |
| Fonts | Baloo 2 (English, Hindi) and Baloo Tamma 2 (Kannada) via Expo Google Fonts |
| Build | Expo Application Services (EAS) for the Android APK |

## Project structure
```
App.js                  app entry, loads fonts and language
src/
  firebase.js           Firestore setup and queries
  i18n.js               English, Kannada, Hindi text and language context
  utils.js              validation, compatibility, rest-period, sorting helpers
  components.js         shared text, inputs, chips, language switcher
  Confetti.js           confetti animation
  fonts.js, theme.js    font and colour settings
  navigation/           screen navigation
  screens/              Home, Register, Find, Donor profile, Post request, Requests
firestore.rules         Firestore security rules
eas.json                APK build profile
```

## Run it
1. Install [Node.js](https://nodejs.org) (v18 or later) and the **Expo Go** app on your phone.
2. Install packages:
   ```bash
   npm install
   ```
3. Create a free Firebase project, add a web app, and put its config values in `src/firebase.js`. Create a Firestore database and publish the rules from `firestore.rules`.
4. Start the app and scan the QR code with Expo Go:
   ```bash
   npx expo start --tunnel
   ```

## Build an installable APK
```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

## Security and privacy
- `firestore.rules` checks every new record (field types, 10-digit phone, age 18 to 65, valid blood group) and only allows a request to change from active to fulfilled. Nobody can edit or delete donors.
- The Firebase web config in `src/firebase.js` is a public identifier, not a password. Access is controlled by the rules above.
- Limitation: there is no login yet, so donor phone numbers are readable by anyone who uses the app. Future work: phone OTP login, consent before showing contact details, and request moderation.

## Future scope
Phone OTP login, push notifications to matching donors, GPS-based nearest donor, "I can help" responses on requests, and an admin or blood bank dashboard.

## Team
Team 20, Department of CSE, AMBIT, Belagavi. Guide: Mr. Shrikant Athanikar. Members: Sahana Jambale, Priyanka Kumbar, Sandhya M, Srushti Shamanewadi.

*Academic project for VTU course 1BCP308. The app supports, and does not replace, doctors and licensed blood banks. Final blood compatibility and donor eligibility are always confirmed by the hospital or blood bank.*
