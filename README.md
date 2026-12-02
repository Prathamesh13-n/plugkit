# plugkit

A small collection of **ready-to-use React plugins**. Each plugin does one job, works on its own, and can be copied into any React project in a few minutes.

## Why this repo exists

Almost every app needs the same small pieces: a loading screen, a code input for logins, popup messages. Building them from scratch each time wastes hours, and big UI libraries are often heavy for such small needs.

plugkit is built on three ideas:

- **Small.** Each plugin is a few files, with no extra libraries beyond React (the loading screen also uses Tailwind CSS).
- **Easy to use.** Copy a folder, import it and it works. Colors and sizes are simple to change.
- **Good looking.** Every plugin has a demo page, so you can see it before you use it.

## Plugins

| Plugin | What it does | Folder |
|---|---|---|
| **Loading screen** | Animated full-page loading screens in four styles: Tide, Lattice, Silk and Meridian. Shows simulated or real progress | [`loading-screen`](./loading-screen) |
| **OTP input** | A one-time code input with auto-focus, paste support and number-only or letters-and-numbers modes | [`otp-input`](./otp-input) |
| **Toast** | Small popup messages for success, error, warning and info that close by themselves | [`toast`](./toast) |

More plugins will be added over time.

## Try a plugin

Every folder is its own small project. You need [Node.js](https://nodejs.org) 22.12 or later (20.19 also works).

```bash
git clone https://github.com/Prathamesh13-n/plugkit.git
cd plugkit/otp-input      # or loading-screen, or toast
npm install
npm run dev
```

Open the address that appears in the terminal (usually http://localhost:5173) to see the demo.

## Use a plugin in your own project

1. Open the plugin's folder and find its `src` files.
2. Copy them into your React project.
3. Import the component and use it. The plugin's own README shows a short example.

## Folder layout

```
plugkit/
├── loading-screen/   loading screen collection
├── otp-input/        OTP input plugin
├── toast/            toast notifications
└── README.md         this file
```

Each plugin folder has its own `README.md` with options, examples and how to change the look.

## Built with

- [React](https://react.dev)
- [Vite](https://vite.dev)
- Plain CSS (the loading screen also uses Tailwind CSS)

## Contributing

Ideas and improvements are welcome. To suggest something, open an issue on GitHub. To add a plugin, make a new folder with its own README and a demo page, then open a pull request.

## Author

Made by [Prathamesh](https://github.com/Prathamesh13-n).
