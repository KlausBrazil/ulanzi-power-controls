# Power Controls for Ulanzi Deck

[Versão em português](README.pt-BR.md)

![3D illustration of an Ulanzi D200 showing the plugin keys](docs/preview.jpg)

Plugin for the Ulanzi D200, a stream deck with LCD keys. It puts the computer to sleep, locks it, restarts it or shuts it down. To prevent accidental activation, every action except lock requires the key to be held.

## Features

| Action | Activation |
|---|---|
| Sleep | Hold |
| Lock | Tap |
| Restart | Hold, followed by a 5-second countdown |
| Shut down | Hold, followed by a 5-second countdown |

- A ring around the icon indicates progress while the key is held.
- Another tap during the countdown cancels the action.
- The hold time can be set between 0.5 and 3 seconds.
- Restarting and shutting down do not force programs to close. Windows displays a warning when there is unsaved work.

## Installation

1. Download [`ulanzi-power-controls-1.0.0.zip`](https://github.com/KlausBrazil/ulanzi-power-controls/releases/latest).
2. Close Ulanzi Studio, including its icon in the notification area.
3. Extract the contents into `%APPDATA%\Ulanzi\UlanziDeck\Plugins`.
4. Open Ulanzi Studio and drag the actions onto the keys.

## Configuration

The hold time is set in the key settings in Ulanzi Studio and applies to every action that requires holding the key.

## Compatibility

Developed and tested on an Ulanzi D200, with Windows 11 and Ulanzi Studio 3.6. Windows 10 and other Ulanzi models with LCD keys may also work, but this has not been verified. The interface is available in English and Portuguese.

## SleepNow.exe component

The package includes `SleepNow.exe`, compiled from `helper/SleepNow.cs` and responsible for putting the computer to sleep. The file is not digitally signed and may trigger antivirus warnings. Alternatively, it can be built locally with `build.ps1`.

## Build

Requires [Node.js](https://nodejs.org). The following command, run in PowerShell, creates the `.zip` file in the `dist` folder:

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

## Related plugins

- [Mic Switch for Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-mic-switch)
- [Now Playing for Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-now-playing)
- [Recent Steam Games for Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-steam-recent-games)
- [Claude Code Status for Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-claude-code-status)
- [Antigravity Status for Ulanzi Deck](https://github.com/KlausBrazil/ulanzi-antigravity-status)

## License

Distributed under the [MIT](LICENSE) license. © Luis Gustavo (Klaus The Jackal). The `libs` folder comes from the [Ulanzi SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK), under the Apache 2.0 license. Dependencies: ws (MIT).

Independent project, not affiliated with Ulanzi.
