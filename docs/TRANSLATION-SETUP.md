# CampusPulse translation setup

CampusPulse uses **AI4Bharat IndicTrans2 through the BHASHINI Dhruva inference API** as its primary translation provider. IndicTrans2 is an open-source neural translation model with published support for the 22 scheduled Indian languages. The API token is kept on the server and is never sent to the browser.

## 1. Create an inference key

1. Open the [BHASHINI developer portal](https://bhashini-developer-portal.bhashini.co.in/).
2. Register as an individual developer or organisation.
3. Complete the portal's onboarding and create an **Inference API Key**.
4. Confirm your account has access to the AI4Bharat IndicTrans2 translation service. The default service ID in this project is ai4bharat/indictrans-v2-all-gpu--t4. Your account or an updated BHASHINI catalogue may provide a different service ID.

Do not paste the key into source code, a client-side variable, or a public issue.

## 2. Add Vercel environment variables

In the existing campuspulse Vercel project, open **Settings → Environment Variables** and add:

| Name | Value |
| --- | --- |
| BHASHINI_INFERENCE_API_KEY | Your private BHASHINI inference token |
| BHASHINI_SERVICE_ID | Optional. Defaults to ai4bharat/indictrans-v2-all-gpu--t4 |

Enable the variables for Production, Preview and Development as required. Redeploy after saving them.

The API token is sent only from the Next.js server to https://dhruva-api.bhashini.gov.in/services/inference/pipeline in the Authorization header. It is not exposed through NEXT_PUBLIC_*.

## 3. Optional fallback

A separately hosted LibreTranslate instance can be configured with:

- LIBRETRANSLATE_URL: the HTTPS base URL for your instance.
- LIBRETRANSLATE_API_KEY: only when that instance requires an API key.

The fallback is attempted only after IndicTrans2 fails. Public LibreTranslate mirrors are not hard-coded as defaults because their availability, quotas and supported language pairs can change.

## 4. Verify

After redeployment, select a language in the website header. The selector displays translation progress and reports whether the interface was translated with IndicTrans2 or the fallback. To verify the server endpoint directly, send a request to /api/translate with a supported language code and an array of English UI strings.

Example request body:

\`\`\`json
{
  "targetLanguage": "kn",
  "texts": ["Explore scholarships", "Check my eligibility"]
}
\`\`\`

## Notes

- Keep BHASHINI_INFERENCE_API_KEY private. Never commit it to GitHub.
- IndicTrans2 is a machine-translation model. Review important official, legal or financial wording before relying on it.
- A language listed in the CampusPulse selector does not guarantee that every BHASHINI deployment exposes every language pair. The inference service's configured model catalogue determines the pairs available to your account.
- User-entered content, uploaded document text and analysis output remain excluded from the automatic interface translator.
