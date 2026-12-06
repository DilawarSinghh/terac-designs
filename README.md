# Terac Studios 01

An interactive Product track submission for **P11 Homepage rework**, **P04 Expert dashboard**, and **P06 Open opportunities**.

Start with Node.js 22 or later.

```sh
npm start
```

Open http://localhost:3000. The homepage and dashboard are static HTML and can also be hosted together on any static web host.

## Demo flow

1. Choose **Find a paid study** on the homepage to open the catalog.
2. Search by topic, filter by format, or sort by reward or duration.
3. Open a study and choose **Apply in demo**.
4. Open **Applications** to see the new application, or return to **Overview** to see the updated count.

The demo uses sample opportunities and a sample expert account. It stores applications in the current browser and does not send applications, authenticate users, or process payments. The homepage's registered-experts count comes from Terac's public website.

## Design rationale

The homepage leads with the benefit to experts and surfaces paid studies immediately. The expert workspace puts the three most useful signals together: earnings, in-progress applications, and completed studies. Study cards use a consistent order for format, reward, duration, and next action so experts can compare opportunities quickly.

With more time, we would test whether experts can judge eligibility at a glance, design empty and error states against real platform data, and validate accessibility with assistive technology users.
