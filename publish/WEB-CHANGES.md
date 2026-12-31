# Web changes for the App Store (uncommitted, in `../DayfunaFrontend`)

Nothing here is committed or pushed. Review the diff (`git -C ../DayfunaFrontend diff` and `git status`), then commit, push and deploy yourself. Checked: `npx tsc --noEmit` clean and `npm run build` succeeds.

| File | Change |
|---|---|
| `src/pages/info/DeleteAccount.tsx` (new) | The public "Delete your Dayfuna account" page: in-app steps, email route, what is removed, what is kept, the active-booking condition. URL: `https://dayfuna.com/delete-account`. |
| `src/routes/index.tsx` | Lazy import and public route `/delete-account`. |
| `src/components/common/Footer.tsx` | Footer link "Delete account". |
| `src/pages/info/Terms.tsx` | New "Content and conduct" section (Apple Guideline 1.2: no objectionable content, report and block, removal and suspension, report contact); delete-account line under "Accounts". |
| `src/pages/info/Privacy.tsx` | Mobile-app storage bullet (no analytics, ads, tracking or location), service providers paragraph (ImgBB, an email delivery service), "Retention, deletion and your choices" rewritten, server-log sentence. |

The wording follows `../DayfunaBackend/CONTEXT.md` ("Account deletion: removed vs retained"). It does not promise anything the backend does not do:
- booking documents: the **links are deleted, the files stay with the storage host** (ImgBB), so shared links may keep working. The page says exactly that.
- retention: "as long as accounting and legal obligations require". I did not invent a number of years.
- no response time is promised for email requests or for reports.
- the email provider is not named (I do not know it).

## Owner decisions still open (these are legal/business calls)

1. **The "Draft: pending legal review" notice is still on Terms and Privacy.** I did not remove it. Apple expects a final privacy policy at review time and a reviewer who sees "Draft" can reject under 5.1.1(i). Have the texts reviewed, then delete the `notice=` line in both files.
2. Decide the real retention periods and server log retention, then say so in Privacy and on the delete page.
3. Confirm the provider list is complete (ImgBB, email provider) and name the email provider if you want to.
4. Confirm `support@dayfuna.com` is a monitored mailbox (the pages and the app both publish it).
5. Contradiction fixed in my text: `STORE_LISTING.md` (older) said uploaded documents are not removed on deletion; the backend (newer) deletes the document rows and keeps the files on ImgBB. The pages follow the backend. Ask engineering to confirm.
6. After deploying, open `https://dayfuna.com/delete-account` in a browser (private window) and check it shows the new page, not the home page.
