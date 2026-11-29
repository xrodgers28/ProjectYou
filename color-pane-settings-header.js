/* Color coding Edit pane: SETTINGS, to-do sub-section header, v1.0 (Nov 29, 2026)
   What the pane offers when a to-do header's paint dot is tapped:
   color, your own colors, eyedropper, icon in front, rename, back to original.
   Needs: ColorPane-Template and ColorPane-Shared-Palette loaded first. */
PYColorPane.register('header', {
  prefix: 'pycp-header-',
  tools: { colors: true, custom: true, eyedropper: true, icon: true, rename: true, reset: true, noColor: false },
  resetKeys: ['color', 'icon', 'name'],
  closeOnPick: false,            /* stay open so color, icon and name can all be set in one visit */
  nameMax: 60,
  text: { rename: 'Header name', renamePlaceholder: 'Type a header name', reset: 'Back to original' },
  rows: PYCP_SHARED.rows,
  customColors: PYCP_SHARED.customColors
});
