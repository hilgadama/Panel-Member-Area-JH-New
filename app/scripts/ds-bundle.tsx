// Bundle komponen Jagoan UI untuk halaman design system (design-system/project/components/bundle.js).
// Satu skrip biasa yang mengisi window.JagoanUI; React dan ReactDOM diambil dari halaman (window.React, window.ReactDOM).
// Jalankan lewat: npm run ds:previews
import { MemoryRouter } from 'react-router-dom'
import { Badge } from '../src/components/ui/Badge'
import { Banner } from '../src/components/ui/Banner'
import { Button, LinkButton } from '../src/components/ui/Button'
import { Card, CardHeader, DarkCard } from '../src/components/ui/Card'
import { DataList } from '../src/components/ui/DataList'
import { Dialog } from '../src/components/ui/Dialog'
import { Dropdown } from '../src/components/ui/Dropdown'
import { Field, Select, TextArea, TextInput } from '../src/components/ui/Field'
import { IconButton } from '../src/components/ui/IconButton'
import { InfoTip } from '../src/components/ui/InfoTip'
import { Pagination } from '../src/components/ui/Pagination'
import { ProgressBar } from '../src/components/ui/ProgressBar'
import { RadioOption } from '../src/components/ui/RadioOption'
import { Skeleton } from '../src/components/ui/Skeleton'
import { Switch } from '../src/components/ui/Switch'
import { SegmentedTabs, UnderlineTabs } from '../src/components/ui/Tabs'
import { ToastProvider, useToast } from '../src/components/ui/Toast'
import { previews } from './ds-examples'

const Examples = {
  names: previews.map((p) => p.name),
  /** Contoh yang sama dengan kartu preview, dibungkus router supaya LinkButton jalan. */
  render(name: string) {
    const p = previews.find((x) => x.name === name)
    return <MemoryRouter>{p ? p.body : null}</MemoryRouter>
  },
}

// Nama kartu di design system → komponen utamanya, plus semua nama asli dari app.
const JagoanUI = {
  Button, IconButton, Badge, Banner, Card, DataList, Dialog, Dropdown, Pagination, Skeleton,
  Input: TextInput, Progress: ProgressBar, Selection: Switch, Tabs: UnderlineTabs, Toast: ToastProvider, Tooltip: InfoTip,
  LinkButton, CardHeader, DarkCard, Field, TextInput, TextArea, Select, InfoTip, ProgressBar, RadioOption, Switch,
  UnderlineTabs, SegmentedTabs, ToastProvider, useToast, MemoryRouter,
  Examples,
}

const w = window as unknown as { JagoanUI?: Record<string, unknown> }
w.JagoanUI = Object.assign(w.JagoanUI ?? {}, JagoanUI)
