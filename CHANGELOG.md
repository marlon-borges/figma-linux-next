# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.26.2] - 2026-12-29

### Added

- **Unload Tab**, ported from upstream 0.28.0. Right-click a tab and choose Unload Tab: the page is
  shut down and its memory and CPU are freed, while the tab stays in the strip, dimmed, and loads
  again on click under the same account. Unloading the tab you are looking at switches to the nearest loaded
  tab, or to Home. If Figma has not finished saving the file, the app asks first. Undo history does
  not survive unloading.

## [0.26.1] - 2026-12-28

### Changed

- **Only the last active tab loads at startup.** The other restored tabs wait dimmed in the strip,
  with the icon of their file type, and load when you click them. If Home was in front, no file
  loads. Settings → Tabs → Startup loading changes how many load, or turns this off. A profile that
  already saved these settings keeps its values.

## [0.26.0] - 2026-11-25

Ported from upstream 0.26.0. In this fork each tab keeps its own account, so the sign-in reload
uses the tab's account. Issue numbers below refer to
[arximus88/figma-linux-next](https://github.com/arximus88/figma-linux-next).

The MCP server can require a token, and it now writes comments and answers to the names Figma's
remote server uses. A link to a frame takes an open file to that frame. Signing in keeps your
file tabs. Electron 45.5.0.

### Added

- **Access token for the MCP server** ([#94](https://github.com/arximus88/figma-linux-next/issues/94)).
  Off by default. Turn on Settings → Integrations → Require access token, and every request must
  carry `Authorization: Bearer <token>`. The token can be shown, copied and regenerated there, and
  the page gives `.mcp.json` and `claude mcp add` snippets that already carry it. Thanks to
  [@fdw](https://github.com/fdw) for the request.

- **Comment tools** ([#92](https://github.com/arximus88/figma-linux-next/issues/92)).
  `post_comment`, `reply_comment`, `resolve_comment` and `delete_comment` (your own comments only)
  write to the file's real comments, behind the editing-tools switch. `get_comments` takes the
  remote server's filters: node, thread, page, author, mentions, resolved, root only, a limit and
  a cursor.

- **Figma's remote MCP names work as they are** ([#92](https://github.com/arximus88/figma-linux-next/issues/92)).
  `create_session`, `sessionId`, `get_libraries`, `generate_image` and the remote parameter names
  are accepted, so prompts and skills written for Figma's server need no changes.
  `generate_image` with a `nodeId` replaces that layer's image fill. Thanks to
  [@viniciosrab](https://github.com/viniciosrab) for the list of gaps.

### Changed

- **Open File URL from Clipboard is now `Ctrl+Alt+U`** ([#98](https://github.com/arximus88/figma-linux-next/issues/98)).
  `Ctrl+Shift+O` is Figma's Show outlines, and the app's menu took the key first, so the editor
  shortcut never fired. Thanks to [@dimitar-kunchev](https://github.com/dimitar-kunchev)
  ([#99](https://github.com/arximus88/figma-linux-next/pull/99)).

### Fixed

- **A link to a frame moves an open file to that frame** ([#96](https://github.com/arximus88/figma-linux-next/issues/96)).
  A link (`figma://`, from the browser or from the clipboard) to a file that already had a tab only
  switched to the tab and left the view where it was. The open editor now goes to the frame in
  place, with no reload, and stays in Dev Mode and in the same account. Thanks to
  [@dimitar-kunchev](https://github.com/dimitar-kunchev)
  ([#97](https://github.com/arximus88/figma-linux-next/pull/97)).

- **Signing in keeps your file tabs.** After a sign-in the tab strip came back with Home only,
  while the file tabs lived on unseen, still showing the signed-out page. They now stay in the
  strip and load again. Starting without a session no longer loads saved tabs into blank pages:
  they wait until you are signed in.

- **Only figma.com opens in an app tab.** Open File URL from Clipboard opened any web address in a
  tab, and a look-alike host such as `figma.com.example.net` passed the check for links clicked
  inside a file. App tabs run with access to the desktop bridge, so other sites now stay out.

- **`get_screenshot` never answers with more than an MCP client accepts** ([#93](https://github.com/arximus88/figma-linux-next/issues/93)).
  A whole page, a large `maxDimension` or a `scale` could produce a response over 16 MiB, and the
  call failed with nothing the agent could act on. The longer edge is now capped at 8192 px, a page
  is sized by the frames on it, and an image too large to send is saved to the export directory
  with its path returned. An image sent inline is also kept within 2000 px on a side, past which
  Claude rejects images once a conversation holds many of them; pass `savePath` for the full size.
  Thanks to [@viniciosrab](https://github.com/viniciosrab) and [@bickov](https://github.com/bickov)
  for tracking down both limits.

- **The tray icon is legible at small sizes.** The symbolic icon used outside Plasma was a thin
  outline that went dim and blurry where the tray draws it at 12–16 px. It is now the filled Figma
  glyph at full height. Thanks to [@viniciosrab](https://github.com/viniciosrab)
  ([#95](https://github.com/arximus88/figma-linux-next/pull/95)).

- **Smaller MCP fixes.** A `savePath` starting with `~/` means your home folder, not a folder named
  `~` in the export directory. Point comments now match `get_comments`' page and node filters.
  Figma URLs no longer carry `fuid=undefined` on a first start.

## [0.25.0] - 2026-11-13

Brings in upstream 0.24.1 and 0.25.0: MCP tools work in background and unloaded tabs without
raising the window, even with the screen locked; `get_design_context` can answer in React +
Tailwind; a new tool reads a layer's animation; and variable fonts such as Cantarell get their
axes back. Issue numbers below refer to
[arximus88/figma-linux-next](https://github.com/arximus88/figma-linux-next).

### Added

- **`get_design_context` reads Figma's 3D transforms.** 3D transforms (open beta since
  2026-11-12) render and edit in the app as they do in a browser. Until now the MCP answer
  dropped them, so an agent saw a flat layout. It now writes them the way Dev Mode does:
  `perspective` and `transform-style:preserve-3d` on the scene, and on each layer
  `transform:translateZ() rotateX() rotateY() rotateZ()` after any 2D rotation, plus
  `transform-origin` and `backface-visibility:hidden` when they're set. One deliberate
  difference: an effect that is toggled off is left out, because the canvas doesn't draw it,
  even though Dev Mode still prints it.
- **MCP tools stay in the background** ([#90](https://github.com/arximus88/figma-linux-next/issues/90)).
  A tool that names a file by `fileKey` used to switch to that tab and raise the window, in the
  middle of whatever you were doing. Tools now work on the tab where it is. A tab that was
  restored lazily and never opened is loaded in place, and a file whose editor is still starting
  is waited for (up to 20 seconds) instead of failing with "Figma Plugin API not available".
- **`get_design_context` in React + Tailwind** ([#89](https://github.com/arximus88/figma-linux-next/issues/89)).
  Ask with `format: "react"`, or let the client say it works in React, Next.js, Remix or Gatsby
  (`clientFrameworks`), and the answer is a component like the one Figma's remote server returns:
  one JSX element per layer with Tailwind classes, icons and images as URLs served by the app,
  `data-node-id` on every element, and a screenshot of the node to compare against. Skills
  written for Figma's server, such as `figma-design-to-code`, work with it as they are. 3D
  transforms carry over as Tailwind arbitrary properties. The default answer is still the
  compact markup.
- **`get_motion_context`** ([#89](https://github.com/arximus88/figma-linux-next/issues/89)).
  Reads the animation on a layer: keyframes per property with times, values and easings as CSS
  timing functions, the animation styles applied to it, and the timeline's duration.
- **`use_figma` runs the code Figma teaches agents.** Figma's `figma-use` skill writes code with
  helpers its remote server provides: `figma.createAutoLayout`, `figma.io.write`,
  `node.set` / `query` / `screenshot` / `tree` / `placeholder`, `page.findPlacement`. Here they
  failed with "is not a function" and cost the agent a retry each run. They now work the same
  way, and images from `screenshot()` come back to the agent as images.
- **MCP tools say what they do to your file.** Every tool carries the standard MCP annotations,
  like Figma's remote server: reading tools are marked read-only, `use_figma`, `figma_text`, the
  Figma agent and image editing are marked destructive, and the Figma AI tools that call a
  generative model are marked open-world. Clients show these next to each tool (Claude Code's
  `/mcp` list) and can use them to decide what needs your approval.
- **`search_design_system` finds UI kits.** Simple Design System, iOS and Material components
  show up next to your team libraries, and `includeLibraryKeys` takes a library name as well as
  a key.

### Fixed

- **`list_libraries` and `search_design_system` find your organization's libraries.** In an
  organization, Figma's library endpoint returns an empty list unless it's asked for that
  org's libraries. On org accounts this meant "No libraries are available to you" and searches
  without any team library. Both tools now ask for the file's organization.
- **`list_libraries` works in files in Drafts.** A draft has no team, and the call for team-wide
  subscriptions failed with "'teamId' 'must not be null'". Drafts now list their libraries.
- **Files in a background tab no longer time out.** A tab behind another one gets no animation
  frames, and Figma waits for one before exporting an image, importing a library component or
  listing libraries, so those calls hung for a minute and failed. MCP work now keeps the tab
  awake while it runs.
- **Exports work with the screen locked or off.** GNOME stops drawing every window then, and
  Figma waits for a drawn frame before it exports, so a screenshot asked for by an agent
  overnight ran into the 60-second limit. The app now asks for a frame itself while an MCP call
  is waiting.
- **Variable fonts that lost their axes.** SF Pro, New York, Cantarell and some other variable
  fonts were listed without weight or width axes, because the font reader threw on them.
  Updated to fontkit 3, which reads them, and loaded so that an older system Electron (AUR)
  still starts if it cannot.
- **`generate_diagram` respects the editing switch.** It adds shapes to the open FigJam file but
  was available with "Allow editing tools" off. It is now behind that switch, like `use_figma`.
- **`get_screenshot` with `savePath` no longer sends the image twice.** The file is written and
  only its path comes back; if the write fails, the image comes back inline. The PNG-only guard
  on `savePath` stays.
- **Long Figma agent prompts no longer lose their result.** MCP clients give up on a call after
  about 30 seconds, while a design prompt runs for several. `figma_agent_prompt` now returns the
  thread id after 20 seconds while the agent keeps working, names the thread as soon as it
  exists, and `figma_agent_read` shows what each exchange cost.
- **Code layers from Figma's agent read back as one exchange.** When Make finishes a code layer,
  Figma wakes the agent with a hidden prompt of its own; `figma_agent_read` showed it as a second
  prompt nobody wrote. It now folds into the prompt that started it, says "code layer still
  building" until Make reports back, and lists the files each patch changed.
- **Figma AI tools no longer hang while a file is opening.** They check the editor first (3 s at
  most) and say the file is still opening, instead of waiting behind the load until the client
  gives up.
- **Less noise in the log.** `setMergingStatus`, which Figma sends during branch merges, no
  longer logs as unhandled.

### Changed

- **Electron 45.3.1** (Chromium 156.0.8078.96, up from .49): Chromium security fixes, a fix
  for renderer crashes on unbounded `webRequest` redirect loops, and certificates from
  eMudhra's revoked intermediates are no longer trusted. Also Biome 2.6.7, Vite 8.3.8 and
  @tsconfig/svelte 5.0.9. The Flatpak sources were regenerated, which also moves its
  build-time `undici` to 7.30.2.
- **fontkit 3.0.0**; the Flatpak sources were regenerated for it.
- **Unused code removed**: 26 shared renderer components and a handful of constants and helpers
  nothing imported.

## [0.24.0] - 2026-11-08

Brings in upstream 0.23.0 to 0.24.0: an MCP server that speaks Figma's remote MCP and answers in a
fraction of the characters, files that reopen where you left them, adjustable trackpad speeds with
experimental momentum, and Electron 45 (Chromium 156). Issue and PR numbers below refer to
[arximus88/figma-linux-next](https://github.com/arximus88/figma-linux-next).

### Added

- **Figma MCP speaks the remote server's language.** The built-in server takes the same tool calls
  as Figma's remote MCP, so prompts and skills written for it work here. `use_figma` runs Plugin API
  `code` as a single undo step (a script that throws is undone); every file tool takes `fileKey` (a
  key or a pasted figma.com link) and runs in the tab showing that file
  ([#67](https://github.com/arximus88/figma-linux-next/issues/67)); new `whoami`,
  `download_assets`, `upload_assets`, `get_comments` and `get_versions`; `create_new_file` creates a
  real file.
- **Leaner MCP answers.** `get_design_context` returns markup with CSS instead of raw JSON —
  variables by name, text styles and components defined once, icons as one `<svg/>` (95k characters
  became 10k on a 54-layer screen). `get_variable_defs` resolves aliases to the value each token
  renders with, `search_design_system` finds components in every library you can reach, and the new
  `list_libraries`, `get_library_styles`, `get_library_updates` and `get_code_connect` cover the
  design system.
- **Figma AI tools (experimental).** Behind their own switch, Settings → Integrations → Figma AI
  tools, off by default because they spend your Figma AI credits: hand a task to Figma's built-in
  agent and see what it changed, generate and edit images, check your credits. They use Figma's
  internal web APIs, so a Figma update can break them; the tools then say which part went missing.
- **Settings list every MCP tool** with the description an assistant reads.
- **Trackpad pan and pinch-zoom speed** ([#47](https://github.com/arximus88/figma-linux-next/issues/47)).
  Settings → General → Trackpad has a speed for each gesture, from 0.25× to 4×; at 1× nothing
  changes and a mouse wheel is never affected.
- **Trackpad momentum (experimental)** ([#47](https://github.com/arximus88/figma-linux-next/issues/47)).
  Let go mid-swipe or mid-pinch and the canvas keeps moving, slowing down as on macOS. Off by
  default, with a slider for how far it glides. Idea from [figmix](https://gitlab.com/Valo27/figmix).
- **Lazy session restore** (opt-in, Settings → Tabs & windows). Only the most recently used tabs
  load at startup (1–10, default 3); the rest load when you select them, under the account each tab
  was saved with. Thanks to [@jangoux](https://github.com/jangoux)
  ([#77](https://github.com/arximus88/figma-linux-next/pull/77)).

### Fixed

- **Files reopen on the page and at the spot you left**
  ([#72](https://github.com/arximus88/figma-linux-next/issues/72)). The saved session now keeps the
  address Figma updates as you move around, instead of the one the file was opened with.
- **Local fonts on NixOS and in the Flatpak**
  ([#83](https://github.com/arximus88/figma-linux-next/issues/83)). Any font the system's
  fontconfig lists is served, not only those under a fixed list of folders; other paths are still
  refused.
- **Exports keep subfolders from frame names.** A frame named `Icons / home` exports to
  `Icons/home.png` again; names that would leave the chosen folder are refused and listed in the
  export report ([#85](https://github.com/arximus88/figma-linux-next/pull/85)).
- **MCP clients that wait for headers no longer time out** on `GET /mcp`
  ([#84](https://github.com/arximus88/figma-linux-next/pull/84)), and the "Plugin API not available"
  error says when a tab just needs a reload.
- **Failed browser hand-offs are logged** ([#41](https://github.com/arximus88/figma-linux-next/issues/41)).
  When a link or a plugin's "Log in" could not open in the browser, the log now says why.

### Security

- **Figma AI image tools could overwrite any file.** `figma_ai_generate_image` and
  `figma_ai_edit_image` wrote to whatever `savePath` they were given. They now get the guard
  `get_screenshot` has had since 0.22.2: the extension must be `.png` (or `.svg` for a vectorized
  image), symlinks are refused, and an existing file is only replaced if it already is that kind of
  image.
- **The MCP server no longer sends `Access-Control-Allow-Origin: *`.** Loopback origins (the MCP
  Inspector) get their own origin echoed back; other origins were already refused.

### Changed

- **Electron 45.1.0 (Chromium 156)**, up from 44.5.1. Brings the Linux fixes from the 44.x line:
  paste no longer hangs on X11 until a restart, and a D-Bus call on a disconnected bus no longer
  crashes the app. File watching for local plugin development moves to chokidar 6.
- **WebGPU shaders can stay on native Wayland with NVIDIA**
  ([#74](https://github.com/arximus88/figma-linux-next/pull/74)). On systems where every GPU is
  NVIDIA with driver 535.183.01 or newer, Chromium already qualifies the WebGPU interop, so turning
  shaders on no longer moves the app to XWayland — as long as the Vulkan renderer is off. With the
  Vulkan renderer on (the default on NVIDIA), the app runs under XWayland as before. Hybrid systems,
  AMD and older drivers keep the XWayland fallback. Thanks to
  [@richard-grosjean](https://github.com/richard-grosjean).
- **Opening links from your browser is off by default on new installs.** It shares
  `127.0.0.1:44950` with [figma-agent-linux](https://github.com/neetly/figma-agent-linux), and
  whichever starts first takes the port — taking it from figma-agent-linux silently cost browser
  users their local fonts. Turn it on in Settings → Integrations → Open links from your browser.
- Build tooling: Biome 2.6.6, Playwright 1.65.0, Svelte 5.57.3, Vite 8.3.6, electron-builder
  26.18.0, vite-plugin-electron 1.2.0. `vite.config` now loads under Vite's native config loader.

## [0.22.3] - 2026-11-04

Each tab now stays on the account it was opened with, and video on the canvas no longer brings
NVIDIA systems to a crawl.

### Fixed

- **Each tab keeps the account it was opened with.** Switching accounts on the home screen reloaded
  every open file under the new account the moment you returned to it, and a file that account
  couldn't open landed on "request access". Open tabs now stay as they are and only new tabs use
  the new account, like the official app. A tab's account also survives its reload, a restart and
  reopening it after closing it, links opened from it inherit it, and a tab still running as the
  other account no longer pulls the home screen back.
- **Playing a video on the canvas froze Figma on NVIDIA.** While a video plays Figma re-renders
  the whole scene every frame, and NVIDIA's OpenGL driver spent so much CPU per command that the
  GPU process sat at 100% and the canvas — pan and zoom included — dropped to 2–8 fps (Chrome on
  the same machine does the same). With NVIDIA's proprietary driver the app now renders through
  ANGLE on Vulkan, which brought a heavy file from ~5 to ~23 fps. Wayland's Chromium backend
  rejects Vulkan, so this mode runs under XWayland, like WebGPU shaders. Turn it off in
  Settings → Appearance → **Vulkan renderer (NVIDIA)**; other GPUs are unaffected.
- **WebGPU shaders on NVIDIA ran on the CPU.** Dawn fell back to SwiftShader; the Vulkan
  renderer gives it the real GPU, with the GPU sandbox still on.
- **Restarting from the app stayed on XWayland** after turning WebGPU shaders off: the relaunched
  process inherited the stripped environment. It now picks its session afresh.

## [0.22.2] - 2026-10-23

A security release that also brings Figma links from your browser into the app. Websites open in
your browser can no longer reach the built-in MCP server, and the app's privileged channels answer
only the pages they were made for.

### Security

- **The MCP server refused nothing a website sent it.** It listens on `127.0.0.1:3845`, is on
  by default and allowed any origin, so a page open in your browser could read the design you
  had open, take screenshots of it and, with write tools on, edit it. Requests carrying a
  browser `Origin` that is not a loopback address are now refused, preflights included. MCP
  clients (Claude Code, Cursor, VS Code…) send no `Origin` and are unaffected.
- **`get_screenshot` could overwrite any file.** `savePath` now has to end in `.png`, an
  existing file is only replaced if it already is a PNG, and symlinks are refused. Absolute
  paths into your project still work.
- **Privileged IPC answers only the right page.** Fonts, clipboard, file export and local
  plugin channels answer only `https://*.figma.com`; settings changes and restart only the
  app's own pages. A Figma tab that navigates elsewhere (an SSO login, for instance) no longer
  carries those powers with it.
- **Lookalike hosts are no longer taken for Figma.** URLs such as `figma.com.evil.com/design/…`
  were opened as app tabs; host checks now match `figma.com` and its subdomains exactly.

### Added

- **Figma links from your browser can open in the app**
  ([discussion #37](https://github.com/arximus88/figma-linux-next/discussions/37),
  [#39](https://github.com/arximus88/figma-linux-next/issues/39)). figma.com never used `figma://`
  for this: in a browser it looks for the official app's local helper on `127.0.0.1:44950` and,
  when it answers, offers **Open in desktop app** and the **Open links in desktop app** preference.
  The page's platform check already included Linux; only the helper was missing. The app now
  answers that check (on by default, Settings → Integrations → Open links from your browser). It
  accepts requests only from figma.com and opens only figma.com links, for an account signed in
  here. Chrome 142 and newer ask once to allow local network access for figma.com; the link that
  triggers the prompt stays in the browser, the next one opens here.

### Fixed

- **MCP tools no longer hang forever.** A Figma call that never finished (a PNG export that
  stalled was seen in testing) kept the tool, and the AI client waiting on it, stuck with no
  error. Tools now give up after 60 seconds and say so.
- **MCP errors name the actual reason** ([#67](https://github.com/arximus88/figma-linux-next/issues/67)).
  View access (a Dev or View seat, or a file shared as "can view"), Dev Mode without full access, a
  file with exports restricted, Sites files and files outside a team each get their own message,
  following the rules Figma itself applies. A file you can only view never exposes the API, Dev Mode
  included; the message now says so and points to Figma's remote MCP server.
- **`get_screenshot` with nothing selected says so.** It returned the window capture labelled
  "Plugin API unavailable" even when the API was fine and simply nothing was selected.
- **Settings opened during startup no longer disappears.** Choosing Settings from the tray while
  the window was still starting showed it for a moment, then Home covered it and its tab never
  appeared in the strip. It now opens once the window is ready.
- **Thousands of "Unhandled message" warnings in the log.** Newer Figma builds send
  `triggerHaptic`, `setEnhancedContrast`, `spellingIgnoreWords`, `setIsBranch` and
  `updateCachedContainsWidget`; they are acknowledged now. `getCaptionsEnabled` gets an answer
  instead of leaving the web app waiting.
- **Files open in Dev Mode were an unknown tab type.** Figma reports them as `dev_handoff`;
  they now get the Design icon.

### Changed

- Build tooling updated: Biome 2.6.2, Vite 8.3.5, Svelte 5.57.2, svelte-check 4.7.7,
  Playwright 1.64.1. Electron stays on 44.5.1 — 44.6.0 brings no security or Chromium fixes.

## [0.22.1] - 2026-10-14

A maintenance release for the Flatpak package: it moves off the end-of-life Freedesktop 24.08
runtime. Other packages are unchanged.

### Fixed

- **Flatpak end-of-life runtime warning**
  ([#75](https://github.com/arximus88/figma-linux-next/issues/75)). The package and release
  build now use Freedesktop 25.08 with matching Electron BaseApp and Node 22 SDK extension,
  replacing the unsupported 24.08 runtime.

## [0.22.0] - 2026-10-08

A small release. Exports through Zenity dialogs work again on zenity 4, and a file can now be
open in more than one tab if you turn that on.

### Added

- **Open a file in more than one tab**
  ([#66](https://github.com/arximus88/figma-linux-next/issues/66)). Off by default; turn it on in
  Settings → Tabs & windows and opening a file that is already open starts a new tab instead of
  switching to it, so two of its pages can stay a click apart. Prototypes and the export queue
  still keep to one tab each.

### Fixed

- **Exporting with Zenity dialogs saved nothing on zenity 4**
  ([#56](https://github.com/arximus88/figma-linux-next/issues/56)). zenity 4 prints a
  deprecation warning for `--confirm-overwrite` and still returns the chosen path; the app took
  any warning as a failure and cancelled the export. Only a non-zero exit counts now. Zenity is
  also called without a shell, so a file name with quotes, `$` or a backtick reaches it
  unchanged. Thanks to [@sh02sahil](https://github.com/sh02sahil) for tracking it down to the
  exact line.

## [0.21.0] - 2026-10-02

Tab groups and a new Settings. Tabs can be collected into named, coloured groups, dragged as
one and kept across restarts. Settings is now a tab of its own, like a browser's settings page,
split into sections with search, and every change applies the moment you make it. KDE users get
a sharper Breeze frame, and exports and the MCP server now say what went wrong instead of
failing silently.

### Added

- **Tab groups.** Tabs can be collected into a named, colored group from the tab context menu
  ("New Group with This Tab"). The group is a Chrome-style pill in the strip: click it to
  collapse or expand, right-click for its own menu, drag it to move the whole group at once.
  Individual tabs attach to and detach from a group by dragging them in or out. Groups survive
  a restart, and reopening a closed tab (Ctrl+Shift+T) puts it back into its group.
  Thanks to [@jangoux](https://github.com/jangoux)
  ([#62](https://github.com/arximus88/figma-linux-next/pull/62)).
- **Edit a group after creating it.** "Edit Group…" in the group's context menu reopens the
  popover with the current name and color filled in — previously both were fixed at creation.
- **Account switching refreshes open tabs.** Switching accounts re-navigates project tabs with
  the new user id instead of leaving them on the previous account's session.
  Thanks to [@jangoux](https://github.com/jangoux)
  ([#62](https://github.com/arximus88/figma-linux-next/pull/62)).

- **Settings, redesigned.** Five sections (General, Appearance, Tabs & windows, Integrations,
  Advanced) with a search box (Ctrl+K) that jumps to the matching row. Frame choices are drawn
  live from the panel's own icons and colours, in light and dark. Every switch is named after
  its setting, so screen readers announce what it does.
- **Settings opens as a tab.** It sits in the strip next to your files: switch away and back,
  close it with × or Ctrl+W, and the file under it is never touched.
- **Settings save as you edit.** No Save button and no lost edits: a change made right before
  closing the window is written before the window goes. Settings that need a restart say so in
  a banner, which disappears if you flip them back.
- **Window and tab buttons have accessible names** (Main menu, Minimize, Maximize, Close
  window, Close *tab*).

### Fixed

- **"Plugin API unavailable" now says why**
  ([#67](https://github.com/arximus88/figma-linux-next/issues/67)). MCP tools that need
  `window.figma` explain the likely cause (view-only file, editor still loading, tab never
  brought to the front) instead of a generic error.
- **A `figma://` link that launched the app could be lost.** A link arriving before the
  window's panel had loaded is now held until it has.
- **KDE frame: the active tab poked 1px out of the title bar.** The title bar's bottom edge now
  runs under the tabs, tabs are square like Breeze's, and a group's tabs fill the group under
  its colour line, with the group chip as its first cell.
- **Settings: the rows stretched across wide windows.** They stay in one readable column.
- **Tab groups: Close Group, dragging a collapsed group and four smaller bugs.**
- **Account switch: an empty user id is ignored**, and the tab that started the switch is no
  longer reloaded twice.

- **Tabs opened and closed with no animation.** Moving the tab markup into a
  Svelte snippet in the tab-grouping work silently disabled it: a local
  transition only plays when the block that directly contains it is created, and
  a snippet rendered through `{@render}` is not that block. The transition is
  global now, suppressed until the panel has mounted so restored tabs don't all
  unfold on launch.

- **Exports could fail without saying anything.** A dismissed dialog, a file name
  the sanitiser rejected and a failed write all ended the same way: nothing on
  disk, nothing in the log, nothing shown — so "exporting doesn't save anything"
  reports could not be diagnosed at all. Every outcome is now logged with its
  destination path, and failures are collected into one dialog naming each file,
  its reason and the target directory. The old message also claimed the
  remaining files would be skipped while the export carried on regardless.
- **MCP `get_screenshot` reported success for a screenshot it hadn't taken.**
  When the Figma Plugin API was unavailable, a request for a specific node fell
  back to capturing the whole editor window and returned that as a success —
  `scale` ignored, the same image for every node asked for. A node request now
  fails with an explanation instead; the window capture remains only for
  requests without a `nodeId`, flagged as degraded in the response.
- **MCP `get_screenshot` saved relative paths in the wrong place.** They were
  resolved against `process.cwd()` — in a packaged app, wherever the launcher
  started the process. They now resolve against the export directory, and the
  response reports which directory was used.

- **Dragged tab looked wrong on light themes.** The lifted tab had a hardcoded dark fill; it now
  uses a per-frame, per-theme color, and its shadow is no longer clipped by the tab strip.
- **Tab groups flickered while being dragged.** The group container was keyed on its first
  member, so reordering or closing that tab rebuilt the whole group from scratch.
- **Groups could vanish from the strip after a drag.** The panel and the main process pruned
  emptied groups independently, by different rules; main is now the only one that decides.
- **Panel could crash on grabbing a tab that had just closed.**
- **Tabs drifted out of their group while dragging, and a group's last tab often
  refused to move.** The drag laid every tab out on a single pitch measured
  between the strip's first two tabs, which ignores a group's margin, border,
  padding and header chip; and it decided a tab had left its group by measuring
  from its neighbour's edge, so a wide tab counted as "outside" before it had
  moved at all. Drag geometry is now a flexbox-faithful model of the strip
  (`src/renderer/Panel/Components/tabDragLayout.ts`) that also resizes and moves
  the group container itself, and group membership is decided against the
  container's box.
- **A tab could not be dropped after a group that runs to the end of the strip.**
  Membership followed the dragged tab's centre, which trails the pointer by
  however far from the middle the tab was grabbed — so the pointer reached past
  the group while the centre never did, and whether the drop worked depended on
  where the tab happened to be grabbed. The pointer decides now.
- **Tabs gradually stopped moving after a number of drags.** Group containers
  were resized inline while a tab was held. The strip is a live flex row, so
  each resize shifted everything to its right on top of the transforms computed
  from the original measurements, and the two compounded; a drag cancelled by
  the window losing the pointer left the inline width behind for good. Nothing
  resizes mid-drag now — the target group is highlighted instead, and the real
  layout happens on drop.
- **Reordering tabs did nothing: on release the tab sprang back.** The dropped
  sequence was applied by mapping over the *old* list and swapping objects in
  place, so the new order lived only in each tab's `order` field — which the
  clustering step then overwrote from the old array positions. The strip renders
  the array, so every reorder was discarded, while group changes still worked
  because `groupId` is carried on the tab itself. The drop now rebuilds the list
  in the dropped sequence (`applyDropOrder`, unit-tested).
- **The new-tab "+" jumped on top of the tab being dragged.** The button is
  `position: sticky`, which resolves against the nearest scroll container — the
  tab strip itself. Unclipping the strip for the drag (so the lifted tab's
  shadow isn't cut off) re-anchored the button to an ancestor further up and it
  moved. It now sits in normal flow while a drag is in progress.
- **Dragging a tab through a group opened two empty gaps at once.** The preview
  tried to show a pending group change by opening a slot inside the group while
  the tab's original slot was also still empty. A pending membership change now
  moves nothing; the highlighted target group is the feedback.

### Changed

- **Electron 44.5.1** (Chromium 152). First login re-verified on a clean profile.

## [0.20.1] - 2026-09-08

A polish release from testing on Plasma and Pantheon: the tray icon works from the Flatpak
on KDE, tab previews use Figma's own thumbnails, and a few rough edges outside GNOME are gone.

### Changed

- **Tab previews use Figma's thumbnails** and show "Edited 3 days ago", like the official app.
  The screenshot fallback stays for tabs without one.
- **Legacy frame by default outside GNOME and KDE** (Pantheon, Cinnamon, XFCE, tiling WMs).
- **`figma://` registers itself** on bare launches (`nix run`, unpacked zip) when no handler
  exists, so browser login works without a manual `xdg-mime`.

### Fixed

- **Flatpak: tray icon missing on KDE Plasma.** The sandbox now lets Chromium own the
  StatusNotifierItem D-Bus name.
- **Main menu opened mid-window in fullscreen on Wayland.** It now drops from the "…" button.
- **Relaunching with a minimised window did nothing.** The window is restored and raised.

## [0.20.0] - 2026-09-07

Figma on Linux finally feels like it belongs on your desktop. The window frame now picks
itself: Breeze on KDE Plasma, Adwaita on GNOME, both in light and dark following Figma's
own theme. Hover a tab and you get a little preview card of the page. Tabs slide in and out
instead of popping. There's a tray icon, so closing the last window doesn't have to quit.
And Flatpak users get real updates now: install once, then `flatpak update` does the rest.
Plus the big one for Wayland folks: no more white tab after switching.

### New

- **Frame follows your desktop** ([#50](https://github.com/arximus88/figma-linux-next/issues/50)):
  a Breeze-styled KDE frame, auto-selected on Plasma; GNOME everywhere else. Turn auto off in
  Settings → General to pick one by hand.
- **Light and dark frames** that follow Figma's Theme menu, including *System theme*, which
  tracks the desktop's light/dark switch live.
- **Tab previews**: rest the pointer on a background tab to see its title, link and a
  thumbnail from the last time you were there. Off switch in Settings → General.
- **System tray icon** ([#51](https://github.com/arximus88/figma-linux-next/issues/51)),
  opt-in. Keeps Figma running when the last window is closed; works on Plasma and on GNOME with
  the AppIndicator extension.
- **Flatpak repository with automatic updates**
  ([#52](https://github.com/arximus88/figma-linux-next/issues/52)): install from
  https://arximus88.github.io/figma-linux-next/ and later versions arrive via `flatpak update`,
  GNOME Software or Discover.
- **New tab button after the tabs**, Figma-desktop style, as an option in Settings → General.
- **Tab motion**: tabs unfold when opened and fold when closed, with each desktop's native
  timing. Respects "disable animations".
- **Legacy Windows frame** restyled after Figma's own Windows chrome, with a light variant.

### Fixed

- **White tab after switching on Wayland.** Electron 44 never shows a tab view again once it
  has been detached and re-attached; views are now attached once and toggled instead. The same
  bug made tab previews vanish after the first hover.
- **Figma's theme choice was ignored**, and "System theme" came out light on a light GTK theme
  with dark mode on. The app now reads the freedesktop settings portal and watches what Figma
  actually paints, so the login screen no longer flashes a light frame either.
- **Tray "Show Figma"** now restores a minimised window and reads "Open Figma" when there is
  none.
- Closing a window destroys its home and community tabs, a leak once the tray keeps the app
  alive.

### Under the hood

- Electron 43.3.0 → 44.2.0 (Chromium 152, Node 24). 43.3 had an upstream tray-icon regression
  on GNOME, Cinnamon and XFCE ([electron#52674](https://github.com/electron/electron/issues/52674)).
  Electron 44's async clipboard API now lives in the main process; behaviour is unchanged.
- Renderer paths from the tab are checked against their directories before fonts or exports
  are served.
- Removed `adm-zip` (unused since the theme system left) and the inline per-frame CSS-variable
  tables; every frame colour now goes through one `--frame-*` palette.
- Build tooling refreshed (Vite, Svelte, Biome, Playwright); build scripts moved to ESM.

## [0.17.0] - 2026-08-27

### Added

- **Flatpak support** — the Flatpak manifest now builds for real. Every npm dependency and the
  Electron binary itself are vendored up front, so the build works on Flathub's network-less
  builders. Thanks to [@blossomlabs-gh](https://github.com/blossomlabs-gh)
  ([#45](https://github.com/arximus88/figma-linux-next/pull/45)).

### Fixed

- Under Flatpak the app no longer crashes on start in a Wayland session. It used to relaunch
  itself under XWayland to enable WebGPU shaders, which zypak's spawn interception cannot
  survive; inside a Flatpak the app now stays on Wayland and runs without shaders.

## [0.16.0] - 2026-08-06

### Added

- **NixOS support** — a Nix flake with a `programs.figma-linux-next.enable` module that also
  registers the `figma://` handler needed for login redirects. Thanks to
  [@iamcalledrob](https://github.com/iamcalledrob) ([#42](https://github.com/arximus88/figma-linux-next/pull/42)).

### Changed

- **Updated to Electron 43 (Chromium 150)** from Electron 42 / Chromium 148. The app starts
  noticeably faster — this release boots the main process from a startup snapshot and caches
  preload scripts as bytecode — and picks up three months of Chromium security fixes along
  with a newer WebGPU and canvas stack. Login, image paste and window decorations were all
  verified against the new build.

### Fixed

- **Export video from Figma Motion now works.** The export queue used to open in your web
  browser, where it always showed "Your rendering queue is empty" — the queue belongs to the
  app's session, so a browser could never see it. It now opens as a tab inside the app, and
  pressing Export again reuses that tab instead of stacking duplicates. The queue also fills
  in on its own now — it used to open empty and stay empty until you switched tabs away and
  back. ([#41](https://github.com/arximus88/figma-linux-next/issues/41))
- WebGPU now follows the "WebGPU shaders" setting on X11 sessions. It was switched on for
  every X11 session regardless of the toggle, so users who had turned it off were still
  paying for it.
- With "Use Zenity for dialogs" enabled, prompts were cut off mid-sentence — the restart
  prompt never showed which setting needed the restart. Dialogs without a detail line came up
  empty altogether, and the cancel button read "No" instead of "Cancel". All three fixed.

### Under the hood

- Every `window.open` from a tab is logged with its URL, frame name and disposition, which is
  what made the export bug diagnosable at all.
- Links that the desktop browser cannot open (`about:blank`, `blob:`, `javascript:`) are no
  longer handed to it as a silent no-op — they are logged as blocked instead.

## [0.15.0] - 2026-07-01

### Added

- New tools for the built-in AI assistant integration: quickly locate layers by name or
  type, get a compact outline of a design, and safely edit text (fonts load automatically).
- You can now turn the AI assistant server on or off, change its port, and see its live
  status under Settings → General → MCP integrations.

### Changed

- Smoother tab reordering: dragging a tab lifts and selects it and shows a placeholder where
  it will drop.
- The Settings window now uses your system's native sans-serif font.

### Fixed

- Fixed a crash when creating a file from a template while no "New file" tab was open.
- Tabs that got stuck showing a loading placeholder now clear on their own.
- The AI assistant integration no longer fails on layer/page names or search text that
  contain quotes or backslashes, and its screenshot links now use the configured port.

### Under the hood

No behavior change, but a large chunk of the codebase was reorganized this cycle:

- Modularized the built-in AI-assistant (MCP) server — the single large file was split into
  focused modules (tool handlers, injected scripts, tool schemas, an HTTP session transport,
  and shared utilities) with data-driven, compile-time-checked tool dispatch.
- Broke window handling into standalone pieces: a warm-tab state machine, a modal-view
  manager for the Settings/changelog panels, and a tab-bounds geometry helper.
- Simplified the panel frame components (one shared frame; merged the per-style left/right and
  tab variants) and routed the extensions and logger subsystems through the central IPC layer.
- Replaced the vendored drag-and-drop library with the in-house tab reorder.
- Grew the automated test suite (MCP transport & write-tool gating, warm-tab lifecycle, window
  geometry, frame-style visual baselines) and trimmed overlapping end-to-end cases.

---

## [0.14.0] - 2026-06-25

### Added

- **WebGPU shader effects** — Figma's new **Shader, Halftone and Noise** effects now actually render on the canvas (previously editable in the Effects panel but with no visual output). Off by default; turn on **Settings → "Enable WebGPU shaders" (Experimental)**. They composite via Chromium's WebGPU↔GL interop, which only works under X11 ozone — so when enabled on a Wayland session the app relaunches itself once under a clean XWayland environment. While the toggle is on the app runs under XWayland, so native Wayland niceties (fractional scaling, per-monitor DPI) are traded off. Requires restart.
- **Hide minimize & maximize buttons** — new Settings option to show only the close button in the window controls, to match stock GNOME / Adwaita apps. Applies to all frame styles and updates live, no restart ([#34](https://github.com/arximus88/figma-linux-next/issues/34)).

### Changed

- **Redesigned Settings** — the General view is rebuilt in GNOME/Adwaita "boxed-list" style: grouped sections (Display, Preferences, Developer) of rounded cards with a label/description on the left and the control on the right, and the `.mcp.json` snippet in its own card beside the MCP toggles. The window title is now "Settings".
- **Toolchain migrated to Biome** — ESLint + Prettier replaced by [Biome](https://biomejs.dev/) for linting/formatting all `.ts` (same 100-col/double-quote/semicolon style, ~15× faster); `.svelte` files remain covered by `svelte-check`.
- **Dependency cleanup** — removed 11 unused dev/runtime dependencies and bumped the toolchain (Playwright, Vite, Svelte, svelte-check, electron-builder, lint-staged, @types/node) to latest. **Electron stays pinned at 42.0.1** (newer Chromium breaks Figma sign-in).

### Fixed

- **Ctrl+Shift+T reopened *all* recently closed tabs** at once — it now reopens only the most recently closed tab, and each subsequent press restores the next one, like a browser ([#35](https://github.com/arximus88/figma-linux-next/issues/35)).

### Tests

- Added unit coverage for the startup Chromium-switch logic — the full Wayland-vs-X11 truth-table (ozone platform, GPU blocklist, Vulkan/WebGPU, feature flags, colour space) and the WebGPU self-relaunch decision, including the dev/test guards. This is the area that previously had zero coverage and let a relaunch regression slip through (which hung the e2e suite under `NODE_ENV=test`; also fixed here).

---

## [0.13.8] - 2026-05-27

### Fixed

- **Multi-account sign-in** — adding a second account now actually adds it; the profile switcher shows both, and switching between them works ([#31](https://github.com/arximus88/figma-linux-next/issues/31)).
- **Sign-in flow no longer silently fails** — completing login in the browser reliably brings you back into the app authenticated.
- **No blank screen after add-account** — the empty page that sometimes appeared after the second sign-in is gone.
- **"+" new-file tab no longer opens blank** — if the page is still loading, you see the skeleton placeholder instead of a black void.
- **Non-Figma tabs (`chrome://gpu`, `about:blank`) show their real title** — they were stuck on a permanent loading skeleton.
- **"Save last opened tabs" actually persists** — closing the last window with the X button no longer drops your tab list.
- **Tab click area now covers the full visible tab** — the bottom edge is no longer a dead zone.

### Changed

- **Electron pinned to 42.0.1** — newer versions break Figma's sign-in flow (a Chromium change Figma's server rejects). The bundled AUR build was already on this version; only local dev was affected.

---

## [0.13.7] - 2026-05-12

### Added

- **File-type icons in the tab strip** — each tab now shows a colored editor-type icon (design, FigJam, Slides, Buzz, Sites, Make, library, prototype) with a grey monochrome variant for inactive tabs; a skeleton (grey icon + pulsing title bar) renders while the tab is loading; the New File picker tab gets a dedicated placeholder. Icons stay in sync via Figma's `setEditorType` / `setIsLibrary` signals, with URL-based seeding before the codename arrives.
- **In-app "What's new" overlay** — Help → Release Notes now opens a built-in overlay rendered from `CHANGELOG.md` (previously linked to GitHub). Auto-shows once after a version bump; `lastSeenChangelogVersion` is persisted in settings. The changelog HTML is generated at build time by a Vite plugin (no runtime parsing, no IPC roundtrip for content).

### Fixed

- **Zombie process after closing the last window** — the X-button close path no longer leaves a hung process holding the single-instance lock (which silently broke the next launch). `Window.getState()` short-circuits when the BrowserWindow is destroyed, state is snapshotted on `close` before destroy, and `WindowManager.saveState()` is now exception-safe per window.
- **MCP server kept the process alive on quit** — the MCP HTTP server on port 3845 is now stopped on `window-all-closed`, not only on the menu Quit path. Its open socket was preventing the event loop from exiting after the last window closed.
- **Login redeem silently failed on first open** — `app_auth/redeem` now navigates MainTab directly to the redeem URL so Figma's server sets the `figma_session` cookie reliably. The old IPC-via-webPort path was unreliable on `/login`, where the `__figmaDesktop` bridge hadn't been established yet, and the 1-second fallback bounced through a redirect loop back to `/login`.
- **`/files/` links from the New File tab opened a redirect-looping tab** — clicking "Browse more recent files" (or any file-browser URL) no longer creates a broken design-file tab. SPA navigations to `/files/…` on non-MainTab WebContents are intercepted via `did-navigate-in-page` and re-routed to MainTab, which also closes the originating New File tab — matching macOS behavior.
- **White-strip flash on `bun run dev`** — the BrowserWindow now stays hidden until the Panel renderer signals `frontReady` (with a 3s safety fallback), so Vite's empty HTML never flashes before Svelte mounts.

### Changed

- **Electron** `41.1.1` → `42.0.1` (Chromium 148, Node 24.15, V8 14.8 — includes 10 CVE backports). Breaking changes audited: `Session.clearStorageData()` `'quotas'` removal — we call it without args; macOS notification code-signing — N/A on Linux; OSR scale factor — we don't use offscreen rendering; postinstall binary download removed (replaced by the new `install-electron` CLI) — packaged builds are unaffected because electron-builder bundles its own runtime; `ELECTRON_INSTALL_PLATFORM` now respected, improving arm64 cross-build in CI.
- **lint-staged** `16.4.0` → `17.0.4` (requires Node 22.22+ / Git 2.32+ — both already satisfied).
- Minor/patch bumps across vite, svelte, typescript, eslint, prettier, and related tooling.

### Refactor

- Replaced deprecated `url.parse()` with `parseURL()` + WHATWG `URL` across `Tab`, `MainTab`, `TabManager`, and `Window` (silences Node DEP0169).
- `SwitchListItem` binds directly to the deep-reactive settings store item instead of via intermediate `$state` + write-back `$effect` — clears two svelte-check warnings about `$state` capturing only the initial prop value.
- Cleaned ~10 stale diagnostics in `WindowManager.ts` (unused imports/params) and removed dead `App.frontReady` and `MenuManager.widgetsMenu()`.

### Tests

- **E2E launcher** — `ELECTRON_RUN_AS_NODE` and `ELECTRON_NO_ATTACH_CONSOLE` are cleared inline before Playwright launches Electron. VSCode and the Claude Code extension propagate these to child shells, which made every spec fail with "bad option: --remote-debugging-port=0".
- **Unit** — 20 new tests cover `normalizeEditorType` (confirmed codenames, case-insensitivity, unknown values, non-string input) and a per-type fixture verifying URL + codename both resolve to the same canonical editor type.

---

## [0.13.6] - 2026-04-17

### Added

- **Tab cycling shortcuts** — `Ctrl+Tab` / `Ctrl+Shift+Tab` cycle through open tabs in insertion order, wrapping around ([#25](https://github.com/arximus88/figma-linux-next/issues/25))
- **.desktop: "New Window" launcher action** — right-click the dock/taskbar icon to spawn a new window alongside existing ones; `--new-window` CLI flag added

### Fixed

- **Fonts: "Installed by you" list populated** — added snake-case `user_installed` field to the font payload that Figma's indexer classifies on (matches `neetly/figma-agent-linux` shape); local fonts now appear under the filter instead of the unclassified pool
- **Prototype tab collapsed into editor tab** — `/proto/<key>` and `/file/<key>` now produce distinct dedup keys, so clicking "Open in presentation view" while an editor tab is open spawns a separate prototype tab instead of doing nothing (or vice versa when proto opens first)
- **Dock actions ignored while app running** — `second-instance` handler now parses `--new-file=<type>` and `--new-window`; previously "New Design File" / "New FigJam" from the launcher only worked on cold start
- **"Save last opened tabs" persistence** — `onWindowAllClosed` now flushes state before quit (previously only the menu "Quit" path saved), and `saveState` drops the tabs array when the toggle is off to avoid stale restores
- **Renderer tsconfig TS6/TS5090 errors** — set `rootDir: ".."` and prefixed `DesktopAPI` path aliases with `./` after the TypeScript 6 upgrade tightened non-relative path handling

---

## [0.13.5] - 2026-04-14

### Fixed

- **Extensions: file type whitelist removed** — plugins can now use any file type (`.txt`, `.wasm`, etc.); path traversal guard added to prevent writes outside extension directory ([#23](https://github.com/arximus88/figma-linux-next/pull/23))
- **MainTab: Google SSO popup** — `window.open` for Google SSO URLs now allowed instead of blocked
- **MainTab: external URLs** — non-Figma URLs opened via `shell.openExternal` instead of loading in-app

### Added

- **AUR: `figma-linux-next-bin` package** — prebuilt binary package with bundled Electron for Arch/CachyOS users who want version parity without depending on system Electron

### CI/CD

- **`release.yml`: `aur-bin` job** — automatically updates `figma-linux-next-bin` AUR package on tag push (runs in parallel with existing `aur` job)
- **Removed `push_aur_dev_git.yml`** — targeted non-existent `figma-linux-next-dev-git` AUR package

---

## [0.13.4] - 2026-04-06

### Added

- **GPU: `DirectRenderingDisplayCompositor`** — enabled on X11 sessions; moves the display compositor onto the GPU process thread, reducing frame-delivery latency; disabled on Wayland to avoid compositor conflicts

### Fixed

- **Settings: Chromium switches editor** — `SwitchListItem` inputs now use local `$state` + `$effect` for Svelte 5 compatibility; values correctly sync back to the settings store
- **Settings: list item disabled prop** — removed `bind:disabled` in `List.svelte` (was a non-reactive Svelte 5 binding producing console warnings)
- **inputEnhancer: production log noise** — replaced bare `console.log` calls with an `isDev` log helper; init/Wayland/WebGL messages are now suppressed in production builds
- **`local:install` script** — was installing to `/opt/figma-linux` (original project path); fixed to `/opt/figma-linux-next`
- **`src/package.json` metadata** — `repository` and `homepage` fields were placeholder `"none"`; now point to the correct GitHub URL

### CI/CD

- **Branch protection on `dev`** — direct pushes blocked; merges require a PR from `staging` with CI passing; release flow updated: version bump and tag happen on `staging`, tag push triggers `release.yml`
- **Deleted dead workflows** — `update_assets.yml`, `update_amd64_assets.yml` (Docker/old-author artifacts), `manualrun_aur.yml`, `manualrun_launchpad.yml` (referenced non-existent reusable workflows)
- **`ci.yml`** — fixed unit test target: `bun test src/` → `bun test tests/unit/` (tests migrated); removed misplaced `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24` env
- **`push_aur_dev_git.yml`** — added `GIT_SSH_COMMAND` to clone and push steps for consistency with `release.yml`

### Removed

- **Old-project artifacts** — deleted desktop files referencing `figma-linux-test` (`figma-linux.desktop`, `figma-linux-dev.desktop`, `figma-linux-snap.desktop`)
- **Dead scripts** — `scripts/appimage.sh` (replaced by electron-builder), `scripts/build-snap.sh`, `scripts/build_ppa.sh`, `scripts/build_artefacts.sh` (Docker-based), `scripts/update_rev_changelog.pl`
- **`scripts/debian/`** — entire directory removed (Launchpad PPA dropped); `bump_version.pl` no longer generates Debian changelogs

### Refactor

- **Test infrastructure** — unit tests migrated from `src/**/*.test.ts` to `tests/unit/`; `bunfig.toml` preload path updated; `tsconfig.json` includes `tests/**`
- **`bump_version.pl`** — removed PPA/Debian changelog section; commit message now follows conventional commits format

### Dependencies

- `electron` 41.0.3 → 41.1.1
- `vite` 8.0.2 → 8.0.4
- `svelte` 5.55.0 → 5.55.1
- `svelte-check` 4.4.5 → 4.4.6
- `adm-zip` 0.5.16 → 0.5.17 (synced in `src/package.json`)
- `@playwright/test` 1.58.2 → 1.59.1
- `dotenv` 17.3.1 → 17.4.1
- `eslint` 10.1.0 → 10.2.0
- `@typescript-eslint/*` 8.57.2 → 8.58.0
- `@types/node` 25.5.0 → 25.5.2

---

## [0.13.3] - 2026-03-27

### Added

- **MCP: `use_figma` write tool** — create frames, text, and rectangles; update or delete nodes; create design token variables; reparent nodes — gated behind a new settings toggle
  - Full auto-layout support: `layoutMode`, `padding*`, `itemSpacing`, `primaryAxisSizingMode` / `counterAxisSizingMode` (HUG/FIXED), `primaryAxisAlignItems` / `counterAxisAlignItems`
  - Strokes on all create/update actions: `strokes`, `strokeWeight`, `strokeAlign`
  - `parentNodeId` on all create actions — places new nodes inside a parent frame directly
  - `reparent_node` action — move any existing node to a new parent
- **MCP: `search_design_system` tool** — search local variables, styles, and components by text query; results include values by mode and are capped at 50 per category
- **MCP: `create_new_file` write tool** — creates a new page in the current file — gated behind write tools toggle
- **MCP Write Tools toggle** — new "Enable MCP Write Tools" checkbox in Settings → General → MCP Server; disabled by default for safety; labeled **Experimental**
- **MCP: Chrome DevTools Protocol (CDP) support** — new "Enable Chrome DevTools Protocol" toggle and port field in Settings → MCP Server; enables `chrome-figma` MCP server for AI agents to interact with the app via browser automation
- **`.mcp.json`** — project-level MCP config with `chrome-figma` CDP server entry for Claude Code setup

### Improved

- **MCP: `get_variable_defs`** — when nothing is selected, now returns ALL local variable collections and styles from the entire file
- **MCP: `create_design_system_rules`** — style extraction now includes full values: paint arrays, text properties (fontSize, fontName, lineHeight, letterSpacing), effects, and grid configurations
- **MCP: session stability** — `DELETE /mcp` handler added per MCP spec 2025-03-26; `lastActivity` tracking; 30-minute idle session reaper

### Fixed

- **MCP: "needs authentication" on connect** — removed dummy OAuth discovery endpoints that caused Claude Code to require auth
- **MCP: auto-layout HUG sizing** — `frame.resize()` now runs before sizing mode assignments so `AUTO` (HUG) is not overridden to FIXED
- **MCP: fills/strokes on reparented nodes** — fills and strokes now applied after `appendChild` (Figma Plugin API resets fills on reparent)
- **MCP: font loading** — `Regular` style always loaded before non-Regular variants to prevent "font not loaded" errors on Bold/Medium text
- **CI: flaky `fs.access` unit tests** — replaced `spyOn(fs.promises, "access")` mocks with real filesystem paths; deterministic in any environment

---

## [0.13.2] - 2026-03-25

### Fixed

- **Settings** — sRGB color profile restart dialog now fires only on *enable*, not on disable; eliminated duplicate dialog when toggling rapidly

### Performance

- **Tabs** — during window resize, only the active tab's bounds are updated (previously all tabs were recalculated); reduces resize overhead proportionally to number of open tabs

### Tests

- **E2E** — added resize bounds correctness tests verifying active tab fills the window correctly after resize

---

## [0.13.1-2] - 2026-03-24 — AUR packaging fix

### Fixed

- **AUR package** — installed files were nested under an extra `dist/` directory, causing `electron` to fail with "Unable to find Electron app"; fixed by installing `dist/` contents flat into `/usr/lib/figma-linux-next/`
- **AUR launcher** — updated path check to match new flat layout

### CI

- Release workflow: split monolithic `build` job into parallel `build-x64` (ubuntu-latest) and `build-arm64` (ubuntu-24.04-arm) jobs — ARM packages now built natively; a single target failure no longer kills the whole pipeline
- AUR job: added missing `actions/checkout@v4` step (script was unavailable in container); added `curl` to pacman deps; fixed git ownership error after `chown` to non-root user

---

## [0.13.1] - 2026-03-24

### Added

- **Instant new-file tab** — warm tab preloading: "New file" tab is pre-loaded in background after login, opens immediately without network delay
- **Figma theme sync** — `setTheme` message now persists dark/light preference to settings; new tabs get correct `setBackgroundColor` (`#1e1e1e` / `#ffffff`) eliminating white flash
- **Font loading via `fc-list`** — replaced fontkit parser with fontconfig enumeration; variable fonts (Open Sans, Google Sans Flex, e-Ukraine, etc.) now correctly appear with all named instances
- **Unhandled message stubs** — `getActiveNSScreens`, `getKeyboardLayout`, `spellingGetLanguages`, `setTabColor`, `setThemePreference`, `initLivegraph` and others are now handled; dev mode logs payload for future feature work
- **Local MCP Server** — complete rewrite of the Model Context Protocol server, matching Figma Desktop behavior for seamless integration with AI coding assistants (Claude Code, Cursor, OpenCode, etc.):
  - Uses Figma Plugin API (`window.figma`) via `executeJavaScript()` instead of REST API (which was blocked by CORS)
  - Streamable HTTP transport (MCP spec `2025-03-26`) with Mcp-Session-Id session management
  - Legacy SSE transport (`/sse` + `/messages`) for backward compatibility
  - Security: host validation, CSP headers, X-Frame-Options, localhost-only binding
  - 9 tools implemented:
    - `get_design_context` — full scene-graph subtree with layout, typography, fills, effects, component metadata
    - `get_metadata` — sparse XML outline of selection for efficient large-design workflows
    - `get_screenshot` — node/canvas capture with Plugin API `exportAsync()` and `capturePage()` fallback
    - `get_variable_defs` — design tokens (variables by mode, applied styles) from selection
    - `get_code_connect_map` / `add_code_connect_map` — in-memory Figma↔code component mappings
    - `create_design_system_rules` — generates design system rules file for agent context
    - `get_figjam` — FigJam diagram XML with stickies, shapes, connectors, and node screenshots
    - `generate_diagram` — Mermaid syntax → FigJam shapes and connectors (flowcharts, state/sequence diagrams)

### Changed

- **TypeScript** `5.9` → `6.0` (removed deprecated `baseUrl`, migrated paths to `./`-relative)
- **ESLint** `9` → `10`
- **@types/node** `22` → `25`
- **yallist** `4` → `5`; `hosted-git-info` overridden to `^7` (drops `lru-cache@6` / `yallist@^4` nested dependency that conflicted with yallist 5)
- **Electron** `39` → `41.0.3`, **svelte** `5.53` → `5.55`, **vite** `8.0.0` → `8.0.2`
- **Vite** `7` → `8.0.0`
- **@sveltejs/vite-plugin-svelte** `6` → `7`
- Settings UI redesigned: toggles use accent color when enabled, info tooltips added to settings items
- Settings modal background color follows Figma dark/light theme preference
- `package.json` description updated with legal disclaimer (not affiliated with Figma, Inc.)

### Fixed

- **Team switch opens infinite-loading tab** — clicking a team/project in the sidebar now navigates the main tab instead of opening a new unresolvable tab
- **Design files opening in home tab** — `openFile()` from the home tab now correctly opens a new tab for design/proto/board URLs; only file-browser URLs (`/files/…`) stay in-place
- **Figma Make / Sites / Buzz / Slides open in browser + popup** — added `/make/`, `/site/`, `/buzz/`, `/slides/` to the `isFigmaRunUrl` whitelist and fixed `Tab.onNewWindow` to always close the popup window before routing
- **New File tab leftover** — opening an existing file from the New File tab now correctly closes it (previously only `createFile` did this, `openFile` did not)
- **App startup race with async Storage** — `app.on('ready', ...)` replaced with `app.whenReady()` to handle cases where Electron's ready event fires before async initialization completes
- **`import.meta.url` in CJS build** — Vite 8 breaking change patched via `define` in `vite.config.ts`
- **`openFileFromNewTab` 404** — files opened from new-file tab now correctly resolve URL via `new URL(args.url)`
- **Font micro-freezes** — variable fonts with non-standard name tables (e.g. Cantarell) no longer cause repeated `Cannot read properties of undefined` errors; fallback to static font metadata
- **Warm tab cascade** — `warmTabScheduled` flag prevents duplicate tab init when warm tab sends `setUser` back to main process
- **`setTabTitle` crash** — `uncaughtException` on IPC from warm tab fixed with null guard and explicit warm-tab check
- **`openFile` handlers** — null guards added across WindowManager to prevent crashes from unknown webContentsIds
- Duplicate tabs: opening the same file from Home, Community, or New File tab now focuses the existing tab instead of creating a copy
- New File (warm) tab navigating to a file URL now routes through deduplication instead of bypassing it
- Settings modal now resizes correctly when the main window is resized
- `SettingsView` IPC and app event listeners now properly removed when the window closes (memory leak fix)
- `TabManager.closeAll()` now destroys WebContents before clearing (memory leak fix)
- Opening a file from Home tab now switches focus to the new tab immediately
- Dead links in Help menu removed (Telegram channel, outdated plugin docs URL, duplicate Community Forum entry)

### Removed

- Leftover one-off patch scripts from repo root (`fix-storage-3.js`, `patch_*.py`, `patch_find_*.js`, `test.js`)

---

## [0.13.0] - 2026-02-23 — GNOME frame redesign & modernization

### 🔧 Modernization & Renaming

Project renamed from `figma-linux` to `figma-linux-next` and comprehensively modernized.

- **Configuration Isolation** — Changed config path to `~/.config/figma-linux-next` to prevent conflicts with legacy installations.
- **Branding Update** — All repository links, documentation, and app metadata updated to `arximus88/figma-linux-next`.

### Added

- **Vite Build System** — Replaced Rollup with Vite + `vite-plugin-electron` for faster builds and HMR
- **Svelte 5 Runes** — `$state`, `$derived`, `$effect`, `$props()` throughout most components
- **Fontkit Integration** — Variable Font and TrueType Collection support via fontkit library
- **Typed Bridge API** — `window.figmaApi` preload bridge with `invoke`/`send`/`on` methods
- **Async Bootstrap** — Settings fetched asynchronously, no more `sendSync` in renderer
- **Frame Style Config System** — `frameConfig.ts` + `frameStyles.ts` for declarative frame rendering
- **GNOME/Adwaita Icons** — Custom SVG icon set for GNOME frame style; GNOME frame UI redesign

### Changed

- **Package Manager**: `npm` → `bun` for all development and build commands
- **Build Tooling**: Rollup configs → single `vite.config.ts`
- **Project Name**: `figma-linux` → `figma-linux-next` across package.json, builder.json
- **Electron**: `39.1.0` → `39.6.0`
- **Svelte**: `5.x` with runes (from Svelte 4 store patterns)
- **TypeScript**: `5.7.3` → `5.9.3`
- **Vite**: Added `7.3.1`
- **svelte-check**: `4.3.3` → `4.4.0`

### Removed

- **Legacy Theme System** — Removed unstable theme engine and related constants/UI to improve application stability and performance.

### Fixed

- **Settings view crash** — Fixed `require is not defined` in renderer by bundling as IIFE
- **Auth flow** — Deep link handling, cookie persistence, preload timing
- **Panel rendering** — Clone error on tab close, file navigation behavior
- **Build conflicts** — Synchronized package names and versions across all config files

### Documentation

- All docs updated to reflect v0.13.0, Vite, and figma-linux-next naming
- `CLAUDE.md` updated with Vite build system references
- `audit.md` refreshed with current project state

---

## [0.12.0] — Major Rebuild

### 🎉 Critical Issues Addressed

This is a comprehensive rebuild addressing critical architectural and performance issues.

### Added

#### Core Features

- **Native Wayland Support** — Automatic detection and configuration of Wayland sessions (Ozone platform auto-detection, WaylandWindowDecorations, eliminates XWayland overhead)
- **Advanced Input Management** — New preload script for enhanced input handling (trackpad gesture optimization, enhanced pointer events, desynchronized canvas contexts)
- **Smart Launcher Script** (`scripts/figma-linux-launcher.sh`) — Auto-detects Wayland vs X11, applies GPU optimization flags, memory management, system Electron detection
- **Desktop Actions** — Quick actions from app launcher ("New Design File", "New FigJam Board", enhanced protocol handler support)
- **System Integration for Arch/CachyOS** — PKGBUILD for pacman, system Electron dependency, desktop entry with MIME types, multi-size icons

#### GPU & Performance

- `ignore-gpu-blocklist`, `enable-gpu-rasterization`, `enable-zero-copy` rendering, native GPU memory buffers
- WebGL2 compute context, accelerated 2D canvas, VA-API hardware video encoding/decoding, canvas OOP rasterization
- PipeWire screen capture, zero-copy DMABUF rendering path, native Wayland window decorations

### Changed

- **Electron** `30.0.8` → `39.1.0` (Chromium 130+)
- **TypeScript** `4.9.4` → `5.7.3`
- **Rollup** `3.29.5` → `4.52.5`
- **electron-builder** `24.13.3` → `26.0.12`
- **chokidar** `3.5.3` → `4.0.3`
- **ESLint** `8.33.0` → `9.39.1`
- **Prettier** `2.8.3` → `3.6.2`
- All `@rollup/*` plugins, `@types/*` definitions, svelte-check, svelte-preprocess updated
- TypeScript module resolution → `bundler`, target → `ES2022`, added `esModuleInterop`, `resolveJsonModule`, `isolatedModules`, `skipLibCheck`
- **App.ts** — New `applyDefaultOptimizations()` for automatic GPU/Wayland configuration
- **Args.ts** — Enhanced CLI arg handling (`--new-file=TYPE`, better help output)

### Fixed

- **Wayland Input Lag** — Native Wayland eliminates XWayland translation layer
- **Fractional Scaling Blur** — Proper Wayland scaling fixes blur at 125%/150%
- **Trackpad Gestures** — Pinch-to-zoom now zooms canvas, not browser UI
- **GPU Blocklist** — Aggressive flags override conservative Chromium defaults
- **Protocol Handler** — `figma://` URLs now properly open in desktop app
- **Multi-Monitor DPI** — Correct window positioning on mixed DPI setups
- **Font Loading** — Improved font detection and loading performance

---

## [0.11.4] — Previous Release

See original repository history for changes prior to the v0.12.0 rebuild.
