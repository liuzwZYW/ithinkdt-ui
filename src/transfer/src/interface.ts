import type { Ref, VNodeChild } from 'vue'
import type { MergedTheme } from '../../_mixins'
import type { MaybeArray } from '../../_utils'
import type { TransferTheme } from '../styles'
import type { TransferSize } from './public-types'
import { createInjectionKey } from '../../_utils'

export type OptionValue = string | number
export interface Option {
  label: string
  value: OptionValue
  disabled?: boolean
}

export type Filter = (
  pattern: string,
  option: Option,
  from: 'source' | 'target'
) => boolean

export interface RenderLabelProps {
  option: Option
}

export type TransferRenderTargetLabel
  = (props: RenderLabelProps) => VNodeChild
export type TransferRenderSourceLabel
  = (props: RenderLabelProps) => VNodeChild

export interface RenderListProps {
  onCheck: (checkedValueList: OptionValue[]) => void
  checkedOptions: Option[]
  pattern: string
}

export type TransferRenderSourceList = (props: RenderListProps) => VNodeChild

export interface TransferInjection<Value extends OptionValue = OptionValue> {
  targetValueSetRef: Ref<Set<Value>>
  mergedClsPrefixRef: Ref<string>
  disabledRef: Ref<boolean>
  mergedThemeRef: Ref<MergedTheme<TransferTheme>>
  targetOptionsRef: Ref<Option[]>
  canNotSelectAnythingRef: Ref<boolean>
  canBeClearedRef: Ref<boolean>
  allCheckedRef: Ref<boolean>
  srcOptionsLengthRef: Ref<number>
  handleItemCheck: (checked: boolean, value: Value) => void
  renderSourceLabelRef: Ref<TransferRenderSourceLabel | undefined>
  renderTargetLabelRef: Ref<TransferRenderTargetLabel | undefined>
  showSelectedRef: Ref<boolean>
}

export const transferInjectionKey
  = createInjectionKey<TransferInjection>('n-transfer')

export type OnUpdateValue<Value extends OptionValue = OptionValue> = (
  value: Value[]
) => void

export interface TransferBaseProps<Value extends OptionValue = OptionValue> {
  value?: Value[] | null | undefined
  defaultValue?: Value[] | null | undefined
  options?: Option[] | undefined
  disabled?: boolean | undefined
  virtualScroll?: boolean | undefined
  sourceTitle?: string | (() => VNodeChild) | undefined
  selectAllText?: string | undefined
  clearText?: string | undefined
  targetTitle?: string | (() => VNodeChild) | undefined
  filterable?: boolean | undefined
  sourceFilterable?: boolean | undefined
  targetFilterable?: boolean | undefined
  showSelected?: boolean | undefined
  sourceFilterPlaceholder?: string | undefined
  targetFilterPlaceholder?: string | undefined
  filter?: Filter | undefined
  size?: TransferSize | undefined
  renderSourceLabel?: TransferRenderSourceLabel | undefined
  renderTargetLabel?: TransferRenderTargetLabel | undefined
  renderSourceList?: TransferRenderSourceList | undefined
  renderTargetList?: TransferRenderSourceList | undefined
  'onUpdate:value'?: MaybeArray<OnUpdateValue<Value>> | undefined
  onUpdateValue?: MaybeArray<OnUpdateValue<Value>> | undefined
  onChange?: MaybeArray<OnUpdateValue<Value>> | undefined
}
