# Daylist — local to-do app

A small, responsive to-do list that runs in your browser without a build step or backend.

## Run it

Open `index.html` in a modern browser, or serve this directory with any static web server. Tasks are stored in the browser's `localStorage` under `daylist.tasks.v1` and remain on that device/browser. Clearing browser site data removes them. There is no account, sync, or server upload.

## Features

- Add and delete tasks
- Mark tasks complete or active
- Filter all, to-do, and completed tasks
- Clear completed tasks
- Persist tasks locally across reloads
- Responsive layout and accessible control labels/live announcements

No dependencies or build tools are required. Google Fonts are loaded remotely when available; the app falls back to system sans-serif fonts if offline.
