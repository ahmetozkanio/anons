# Anons — Original audio
Experimental Chrome / Edge extension (Manifest V3), source code under the project's MIT license. The current app uses tab sharing only; the extension is retained for development and is not connected to the user interface.

It controls the volume of playing HTML audio/video elements in the selected tab. Audio is not captured, copied, or reprocessed. The normal volume is restored after the announcement. Sources with players inside frames, Web Audio-only players, DRM restrictions, or custom volume logic may not support direct control. Re-pair after navigating away or reloading the music tab.

Only the selected music tab is granted temporary access via activeTab. The bridge is limited to the official Anons URL and the localhost development server on port 8137. No external services receive audio or campaign data. Disconnecting or a 30-second expiration of the ducking heartbeat restores the prior volume.
