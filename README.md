# NEXT-GEN ATTENDANCE

A beginner-friendly, browser-only attendance and marks prototype built with HTML, CSS and vanilla JavaScript.

## Files

- `login.html` — login page
- `dashboard.html` — dashboard and attendance overview
- `marks.html` — marks register
- `attendance.html` — monthly attendance register
- `css/style.css` — shared styling
- `js/app.js` — demo login, permissions, calculations, and browser storage

## Run in VS Code

1. Download and extract `NEXT-GEN-ATTENDANCE.zip`.
2. Open VS Code.
3. Choose **File → Open Folder…** and select the extracted `next-gen-attendance` folder.
4. In VS Code, open Extensions (the four-square icon) and install **Live Server** by Ritwick Dey, if it is not already installed.
5. In the Explorer panel, right-click `login.html` and choose **Open with Live Server**.
6. The site opens in your browser. Start at the login page.

You can also open `login.html` directly in a browser, but Live Server is recommended while learning.

## Demo account usernames

- Maths teacher: `krunal_shah`
- Science teacher: `kesha_modi`
- Student accounts: `meera_20101`, `maithali_20102`, `mahek_20103`, `dhruma_20104`, `priyal_20105`

The corresponding demo passwords are set in `js/app.js` to the values supplied for this prototype. Do not use real or reused passwords.

## How it works

- Marks are saved in local storage when a teacher leaves a mark field. Each subject is out of 50; total and percentage are shown only when both marks exist.
- Teachers can edit only their own subject's marks and attendance. Students have view-only access.
- Attendance is marked for one date at a time. Mark all students P/A, then choose **Confirm Attendance**. A saved date can be corrected later.
- Future dates are visible in the month grid but cannot be marked.
- Attendance totals and percentages use recorded P/A entries only. A warning appears below 75%.
- Student names are sample records and can be edited in `js/app.js`.

## Important limitations

This is a learning/demo project, not secure production software. Login credentials and role checks are stored in client-side JavaScript and can be inspected or bypassed by a technically capable user. Local storage is specific to a browser profile on a device; it does not synchronize between different users, browsers, or computers. A real college deployment needs a backend, database, server-side authentication, and proper authorization.

## Reset demo data

The app stores its records in browser local storage. To reset this prototype's saved marks, attendance, and login session, open browser developer tools → **Application** (Chrome/Edge) → **Local Storage** → the local site and delete keys beginning with `nga_`. This will clear only the demo data for this site.
