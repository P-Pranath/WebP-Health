# WebP Health

WebP Health brings a weekly meal plan, a grocery checklist and a fitness log together. Open the app to see today's meals, or choose another day to plan ahead.

The included menus, recipes and grocery quantities are examples.

## Meals

- See pre-workout first, followed by breakfast, lunch, an evening snack and dinner.
- Check off meals as you go. The progress ring shows how many of the five you've completed.
- Open the cooking guide for the selected day's breakfast, lunch and dinner.

## Progress

Checking pre-workout marks the day as attended at the gym. You can change attendance manually under **Progress**. The weekly chart shows which days you went.

In **Progress**, select a date, enter your workout and choose **Save entry**. You can log a workout without changing gym attendance. Select a history entry to edit it. Clear the workout and save to remove it.

Gym and workout history keeps this week's entries visible. Past weeks, months and years collapse into summaries, even if you skipped some days. Tap a summary to review or edit individual days. Weeks run Monday to Sunday and split at month boundaries so each visit counts once in its calendar month. The summaries leave your saved records and backups unchanged.

Record your weight once per calendar month. Saving another weight for that month updates the existing entry.

## Groceries

The checklist groups weekly quantities by aisle. Choose **To buy** to hide items already in your basket, or **All** to review the list. Tap **Undo** to reverse a checkmark. Use **Edit list** to choose which items appear each week.

Checkmarks reset on Monday. Your item selections carry over.

## Your data

Meal checkmarks, attendance, workouts and weight are stored in the current browser. When the BACKUPS D1 binding is configured, each browser automatically saves its first nonempty export each month (India time) while signed in and online. All signed-in visitors can download these snapshots under **Progress > Monthly backups**. Later edits are excluded until the next month. Use **Progress > Export backup** before switching browsers or clearing data. **Restore backup** replaces records for matching dates after confirmation. Grocery selections and checkmarks are separate from the backup.

For a new installation, bind a dedicated D1 database as BACKUPS in personal/wrangler.jsonc and initialize it with backups.sql. Set SITE_PASSWORD separately in Cloudflare. Deployment preserves existing secrets.

Keep exported files private. Signing out leaves local records on the device.

## Personal content

The shared files in site/ contain examples. The app can use a separate local personal/ folder with plan.js, items.js and wrangler.jsonc. When that folder exists, the app uses all three local files. Git ignores personal/, generated runtime files and local passwords. Keep private edits out of the shared examples and never force-add ignored files.
