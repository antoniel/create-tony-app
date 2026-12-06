export const entries = {
  accordion: { level: 'Molecules', cluster: 'Navigation', uses: [] },
  'action-bar': { level: 'Molecules', cluster: 'Actions', uses: [] },
  alert: { level: 'Molecules', cluster: 'Feedback', uses: [] },
  avatar: { level: 'Atoms', cluster: 'Content', uses: [] },
  badge: { level: 'Atoms', cluster: 'Feedback', uses: [] },
  blockquote: { level: 'Atoms', cluster: 'Content', uses: [] },
  breadcrumb: { level: 'Molecules', cluster: 'Navigation', uses: [] },
  button: { level: 'Atoms', cluster: 'Actions', uses: [] },
  card: { level: 'Molecules', cluster: 'Layout', uses: ['heading', 'badge'] },
  carousel: { level: 'Organisms', cluster: 'Layout', uses: [] },
  checkbox: { level: 'Atoms', cluster: 'Selection', uses: [] },
  'checkbox-card': { level: 'Molecules', cluster: 'Selection', uses: [] },
  clipboard: { level: 'Atoms', cluster: 'Actions', uses: [] },
  'close-button': { level: 'Atoms', cluster: 'Actions', uses: [] },
  code: { level: 'Atoms', cluster: 'Content', uses: [] },
  'color-picker': { level: 'Organisms', cluster: 'Inputs', uses: [] },
  combobox: { level: 'Molecules', cluster: 'Selection', uses: [] },
  'data-list': { level: 'Molecules', cluster: 'Layout', uses: [] },
  dialog: { level: 'Organisms', cluster: 'Overlays', uses: [] },
  drawer: { level: 'Organisms', cluster: 'Overlays', uses: [] },
  'empty-state': { level: 'Molecules', cluster: 'Feedback', uses: [] },
  field: { level: 'Molecules', cluster: 'Inputs', uses: [] },
  'file-upload': { level: 'Organisms', cluster: 'Inputs', uses: [] },
  'floating-panel': { level: 'Organisms', cluster: 'Layout', uses: [] },
  heading: { level: 'Atoms', cluster: 'Content', uses: [] },
  'hover-card': { level: 'Molecules', cluster: 'Overlays', uses: [] },
  'icon-button': { level: 'Atoms', cluster: 'Actions', uses: [] },
  input: { level: 'Atoms', cluster: 'Inputs', uses: [] },
  'input-group': { level: 'Molecules', cluster: 'Inputs', uses: [] },
  kbd: { level: 'Atoms', cluster: 'Content', uses: [] },
  'link-button': { level: 'Atoms', cluster: 'Actions', uses: [] },
  menu: { level: 'Molecules', cluster: 'Overlays', uses: [] },
  'native-select': { level: 'Atoms', cluster: 'Inputs', uses: [] },
  'number-input': { level: 'Molecules', cluster: 'Inputs', uses: [] },
  pagination: { level: 'Molecules', cluster: 'Navigation', uses: [] },
  'password-input': { level: 'Molecules', cluster: 'Inputs', uses: [] },
  'pin-input': { level: 'Atoms', cluster: 'Inputs', uses: [] },
  popover: { level: 'Molecules', cluster: 'Overlays', uses: [] },
  progress: { level: 'Atoms', cluster: 'Feedback', uses: [] },
  'progress-circle': { level: 'Atoms', cluster: 'Feedback', uses: [] },
  prose: { level: 'Atoms', cluster: 'Content', uses: ['code', 'heading'] },
  'qr-code': { level: 'Atoms', cluster: 'Content', uses: [] },
  radio: { level: 'Atoms', cluster: 'Selection', uses: [] },
  'radio-card': { level: 'Molecules', cluster: 'Selection', uses: [] },
  rating: { level: 'Atoms', cluster: 'Inputs', uses: [] },
  'segmented-control': { level: 'Atoms', cluster: 'Selection', uses: [] },
  select: { level: 'Molecules', cluster: 'Selection', uses: [] },
  separator: { level: 'Atoms', cluster: 'Layout', uses: [] },
  skeleton: { level: 'Atoms', cluster: 'Feedback', uses: [] },
  slider: { level: 'Atoms', cluster: 'Inputs', uses: [] },
  spinner: { level: 'Atoms', cluster: 'Feedback', uses: [] },
  splitter: { level: 'Molecules', cluster: 'Layout', uses: [] },
  stat: { level: 'Molecules', cluster: 'Feedback', uses: [] },
  status: { level: 'Atoms', cluster: 'Feedback', uses: [] },
  'stepper-input': { level: 'Molecules', cluster: 'Inputs', uses: [] },
  steps: { level: 'Molecules', cluster: 'Navigation', uses: [] },
  switch: { level: 'Atoms', cluster: 'Selection', uses: [] },
  table: { level: 'Organisms', cluster: 'Layout', uses: [] },
  tabs: { level: 'Molecules', cluster: 'Navigation', uses: [] },
  tag: { level: 'Atoms', cluster: 'Content', uses: [] },
  'tags-input': { level: 'Molecules', cluster: 'Inputs', uses: [] },
  textarea: { level: 'Atoms', cluster: 'Inputs', uses: [] },
  timeline: { level: 'Molecules', cluster: 'Layout', uses: [] },
  toaster: { level: 'Molecules', cluster: 'Feedback', uses: [] },
  toggle: { level: 'Atoms', cluster: 'Actions', uses: [] },
  'toggle-tip': { level: 'Molecules', cluster: 'Overlays', uses: [] },
  tooltip: { level: 'Molecules', cluster: 'Overlays', uses: [] },
} as const

export type ComponentId = keyof typeof entries
export const componentIds = Object.keys(entries).filter(isComponent)
export const nodes = {
  tokens: { level: 'Foundations', cluster: 'Tokens', uses: [] },
  ...entries,
  'component-detail': { level: 'Templates', cluster: 'Page structures', uses: ['code'] },
  'component-gallery': {
    level: 'Pages',
    cluster: 'Screens',
    uses: ['badge', 'button', 'input', 'switch'],
  },
} as const
export type NodeId = keyof typeof nodes
export const nodeIds = Object.keys(nodes).filter((id): id is NodeId => Object.hasOwn(nodes, id))
export const levels = [
  'Foundations',
  'Atoms',
  'Molecules',
  'Organisms',
  'Templates',
  'Pages',
] as const
export type Level = (typeof levels)[number]
export function isComponent(id: string): id is ComponentId {
  return Object.hasOwn(entries, id)
}
export function nameOf(id: NodeId) {
  if (id === 'tokens') return 'Design tokens'
  return id[0].toUpperCase() + id.slice(1).replaceAll('-', ' ')
}
