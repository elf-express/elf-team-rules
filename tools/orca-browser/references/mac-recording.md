# Record an Orca workflow with macOS

Use this workflow when the user asks for a video of browser actions. Run Orca CLI and `screencapture` on the Mac displaying the tab, even when the app runs in a [remote sandbox](mac-sandbox.md). Native capture works independently of browser extensions and the page's `getDisplayMedia` permission.

## 1. Check the visible tab

Use two Mac shell sessions. Session A records and verifies the movie. Session B operates the browser. Keep each session's variables available across steps. If a command runner starts a fresh shell each time, carry the values forward explicitly.

In session B, select the page as described in [Orca Browser](../SKILL.md). Use `--focus` when creating a tab. Confirm that the intended page is visible and unobstructed in the current workspace. A headless or background tab cannot supply the visible pixels for this method.

```sh
page='<page-id>'
"${ORCA_CLI_COMMAND:-orca}" tab show --environment 'local' --page "$page" --json
"${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page "$page" --compact
```

Complete login, MFA, and sensitive input outside the recording. Limit the video to the requested workflow. Leave the camera, microphone, and system audio off by default.

## 2. Preview the region in session A

**The rectangle stays fixed on the display.** The CLI's `--page` targets browser actions only. Moving a window, switching tabs, or receiving a notification can change what the recorder sees. Use the window bounds and visible page edges to identify a safe area. Exclude sidebars, chat, the address bar, and other windows. If the bounds are uncertain, start with a small region known to be inside the page.

```sh
command -v /usr/sbin/screencapture ffprobe ffmpeg
"${ORCA_CLI_COMMAND:-orca}" computer list-windows --environment 'local' --app 'Orca' --json
work=$(mktemp -d -t 'orca-native-video') || exit 1
rect='<left>,<top>,<width>,<height>'
/usr/sbin/screencapture -x -R"$rect" "$work/preview.png"
```

Use screen coordinates in points. DOM coordinates are relative to the page, and Retina output can have more pixels than the selected dimensions. A 480 by 270 point region produced 960 by 540 pixels in one test. Check the scale on the current display.

Inspect the local preview before recording. Adjust and preview again until the controls and result fit and no private content is visible. If macOS denies capture, report the error and ask the user to check the requesting app under System Settings > Privacy & Security > Screen & System Audio Recording. Preview again after permission is granted.

## 3. Record and operate the page concurrently

Start the foreground recorder in session A. The example records eight seconds. Allow time for the initial view, each transition, and the final state. With a command runner, yield a session ID while the process is running so session B can act before the timer ends.

```sh
movie="$work/recording.mov"
/usr/sbin/screencapture -x -v -V8 -R"$rect" "$movie"
```

While A records, use session B to perform the authorized actions. Take the control ref from the latest snapshot. After each navigation, verify the new URL, visible text, and refs before continuing.

```sh
"${ORCA_CLI_COMMAND:-orca}" click --environment 'local' --page "$page" --expect-url '<current-url>' --element '<button-ref>' --json
"${ORCA_CLI_COMMAND:-orca}" snapshot --environment 'local' --page "$page" --compact
```

If the target becomes obscured or private content appears, interrupt this recording immediately and withhold the affected clip. Preview again before retrying. Never repeat a payment, order, or other consequential action just to replace missing footage.

## 4. Verify and deliver the movie in session A

Wait for the recorder to finish. Check its exit status and confirm a nonempty movie. Inspect the duration, dimensions, frame count, and streams. For silent capture, expect a video stream and no audio stream. Decode the entire movie, then sample one frame per second into contact sheets. Adjust the rate for longer clips or inspect specific timestamps for brief events.

```sh
ffprobe -v error -count_frames -show_entries 'stream=index,codec_type,codec_name,width,height,duration,nb_read_frames:format=size,duration' -of json "$movie"
ffmpeg -xerror -v error -i "$movie" -f null -
ffmpeg -v error -i "$movie" -vf 'fps=1,scale=288:-2,tile=4x2' "$work/frames-%03d.png"
```

Compare the frames with the CLI snapshots. Confirm the starting state, visible changes caused by the actions, and final result. Report black or frozen frames, a wrong tab, or any missing steps. If the verification tools are unavailable, use QuickTime Player for playback and describe the limits of that check. Report recording quality and application behavior separately.

Save a verified clip to the requested destination or use a unique file in Downloads. Verify the copy before removing temporary files. Obtain authorization before uploading or creating a share link. Clean up only this run's temporary files, tabs, and services. Preserve the delivered movie and the user's existing tabs.
