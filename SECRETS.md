# Local secrets — do not commit

These files were intentionally left out of this bundle (and are git-ignored):

| File | What to do |
|---|---|
| `mobile_*/android/key.properties` | Copy `key.properties.example` to `key.properties` and fill your own signing values. |
| `mobile_*/ios/Runner/GoogleService-Info.plist` | Add your own Firebase iOS config if you run the app on iOS. |
| `.env` files | Copy from `.env.example` in each app/admin folder. |

Never commit: `.env`, `key.properties`, `*.jks`, `*.keystore`, `*.p12`, `*.pem`,
`google-services.json`, `GoogleService-Info.plist`.

If `git status` shows any of these, do not `git add` them.
