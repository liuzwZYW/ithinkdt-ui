import type { ExtractPublicPropTypes as ExtractVuePropTypes } from 'vue'
import type { useTheme } from '../../_mixins'

type themePropKeys = keyof typeof useTheme.props

type RemoveReadonly<T> = {
  -readonly [key in keyof T]: T[key]
}

export type ExtractPublicPropTypes<T> = Omit<
  RemoveReadonly<ExtractVuePropTypes<T>>,
  | Exclude<themePropKeys, 'themeOverrides'>
  | Extract<keyof T, `internal${string}`>
>

export type ExtractInternalPropTypes<T> = ExtractVuePropTypes<T>
