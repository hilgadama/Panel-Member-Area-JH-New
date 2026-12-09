// react/jsx-runtime versi kecil di atas window.React, untuk bundle.js design system (React 18 dari halaman).
import React from 'react'

type Props = Record<string, unknown> & { children?: unknown }
function jsx(type: React.ElementType, props: Props, key?: React.Key) {
  const { children, ...rest } = props
  if (key !== undefined) (rest as Props).key = key
  return Array.isArray(children)
    ? React.createElement(type, rest, ...(children as React.ReactNode[]))
    : children === undefined ? React.createElement(type, rest) : React.createElement(type, rest, children as React.ReactNode)
}
export { jsx, jsx as jsxs, jsx as jsxDEV }
export const Fragment = React.Fragment
