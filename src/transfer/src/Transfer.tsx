import type {
  ComponentObjectPropsOptions,
  CSSProperties,
  ExtractDefaultPropTypes,
  ExtractPropTypes,
  ExtractPublicPropTypes as ExtractVuePropTypes,
  HTMLAttributes,
  PropType,
  Ref,
  VNodeChild
} from 'vue'
import type { ThemeProps } from '../../_mixins'
import type { MaybeArray } from '../../_utils'
import type { TransferTheme, TransferThemeOverrides } from '../styles'
import type {
  Filter,
  OnUpdateValue,
  Option,
  OptionValue,
  TransferBaseProps,
  TransferRenderSourceLabel,
  TransferRenderSourceList,
  TransferRenderTargetLabel
} from './interface'
import type { TransferSize } from './public-types'
import { depx } from 'seemly'
import { computed, defineComponent, h, provide, toRef, watchEffect } from 'vue'
import { NScrollbar } from '../../_internal'
import { useConfig, useFormItem, useTheme } from '../../_mixins'
import { call, warnOnce } from '../../_utils'
import { createKey } from '../../_utils/cssr'
import { transferLight } from '../styles'
import { transferInjectionKey } from './interface'
import style from './styles/index.cssr'
import NTransferFilter from './TransferFilter'
import NTransferHeader from './TransferHeader'
import NTransferList from './TransferList'
import { useTransferData } from './use-transfer-data'

export const transferProps = {
  ...(useTheme.props as ThemeProps<TransferTheme, TransferThemeOverrides>),
  value: Array as PropType<OptionValue[] | null>,
  defaultValue: {
    type: Array as PropType<OptionValue[] | null>,
    default: null
  },
  options: {
    type: Array as PropType<Option[]>,
    default: () => []
  },
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined
  },
  virtualScroll: Boolean,
  sourceTitle: [String, Function] as PropType<string | (() => VNodeChild)>,
  selectAllText: String,
  clearText: String,
  targetTitle: [String, Function] as PropType<string | (() => VNodeChild)>,
  filterable: {
    type: Boolean,
    default: undefined
  },
  sourceFilterable: Boolean,
  targetFilterable: Boolean,
  showSelected: {
    type: Boolean,
    default: true
  },
  sourceFilterPlaceholder: String,
  targetFilterPlaceholder: String,
  filter: {
    type: Function as PropType<Filter>,
    default: (pattern: string, option: Option) => {
      if (!pattern)
        return true
      return ~`${option.label}`
        .toLowerCase()
        .indexOf(`${pattern}`.toLowerCase())
    }
  },
  size: String as PropType<TransferSize>,
  renderSourceLabel: Function as PropType<TransferRenderSourceLabel>,
  renderTargetLabel: Function as PropType<TransferRenderTargetLabel>,
  renderSourceList: Function as PropType<TransferRenderSourceList>,
  renderTargetList: Function as PropType<TransferRenderSourceList>,
  'onUpdate:value': [Function, Array] as PropType<MaybeArray<OnUpdateValue>>,
  onUpdateValue: [Function, Array] as PropType<MaybeArray<OnUpdateValue>>,
  onChange: [Function, Array] as PropType<MaybeArray<OnUpdateValue>>
} as const

export type TransferProps<Value extends OptionValue = OptionValue>
  = TransferBaseProps<Value>
    & ExtractVuePropTypes<ThemeProps<TransferTheme, TransferThemeOverrides>>

type TypeofTransferProps = typeof transferProps

export default defineComponent(
  <Value extends OptionValue>(
    props_: TransferProps<Value>
      & Partial<Omit<HTMLAttributes, keyof TransferBaseProps>>
  ) => {
    const props = props_ as unknown as ExtractPropTypes<TypeofTransferProps>
      & ExtractDefaultPropTypes<TypeofTransferProps>

    if (__DEV__) {
      watchEffect(() => {
        if (props.onChange !== undefined) {
          warnOnce(
            'transfer',
            '`on-change` is deprecated, please use `on-update:value` instead.'
          )
        }
        if (props.filterable !== undefined) {
          warnOnce(
            'transfer',
            '`filterable` is deprecated, please use `source-filterable` or `target-filterable` instead.'
          )
        }
      })
    }
    const { mergedClsPrefixRef, mergedComponentPropsRef } = useConfig(props)
    const themeRef = useTheme(
      'Transfer',
      '-transfer',
      style,
      transferLight,
      props,
      mergedClsPrefixRef
    )
    const formItem = useFormItem(props, {
      mergedSize: (NFormItem) => {
        const { size } = props
        if (size)
          return size
        const { mergedSize: formItemSize } = NFormItem || {}
        if (formItemSize?.value)
          return formItemSize.value as TransferSize
        const configSize = mergedComponentPropsRef?.value?.Transfer?.size
        if (configSize)
          return configSize
        return 'medium'
      }
    })
    const { mergedSizeRef, mergedDisabledRef } = formItem
    const itemSizeRef = computed(() => {
      const { value: size } = mergedSizeRef
      const {
        self: { [createKey('itemHeight', size)]: itemSize }
      } = themeRef.value
      return depx(itemSize)
    })
    const {
      uncontrolledValueRef,
      mergedValueRef,
      targetValueSetRef,
      valueSetForCheckAllRef,
      valueSetForUncheckAllRef,
      valueSetForClearRef,
      filteredTgtOptionsRef,
      filteredSrcOptionsRef,
      targetOptionsRef,
      canNotSelectAnythingRef,
      canBeClearedRef,
      allCheckedRef,
      srcPatternRef,
      tgtPatternRef,
      mergedSrcFilterableRef,
      handleSrcFilterUpdateValue,
      handleTgtFilterUpdateValue
    } = useTransferData(props)
    function doUpdateValue(value: OptionValue[]): void {
      const {
        onUpdateValue,
        'onUpdate:value': _onUpdateValue,
        onChange
      } = props
      const { nTriggerFormInput, nTriggerFormChange } = formItem
      if (onUpdateValue)
        call(onUpdateValue, value)
      if (_onUpdateValue)
        call(_onUpdateValue, value)
      if (onChange)
        call(onChange, value)
      uncontrolledValueRef.value = value
      nTriggerFormInput()
      nTriggerFormChange()
    }

    function handleSourceCheckAll(): void {
      doUpdateValue([...valueSetForCheckAllRef.value])
    }

    function handleSourceUncheckAll(): void {
      doUpdateValue([...valueSetForUncheckAllRef.value])
    }

    function handleTargetClearAll(): void {
      doUpdateValue([...valueSetForClearRef.value])
    }

    function handleItemCheck(checked: boolean, optionValue: OptionValue): void {
      if (checked) {
        doUpdateValue((mergedValueRef.value || []).concat(optionValue))
      }
      else {
        doUpdateValue(
          (mergedValueRef.value || []).filter(v => v !== optionValue)
        )
      }
    }

    function handleChecked(optionValueList: OptionValue[]): void {
      doUpdateValue(optionValueList)
    }

    provide(transferInjectionKey, {
      targetValueSetRef,
      mergedClsPrefixRef,
      disabledRef: mergedDisabledRef,
      mergedThemeRef: themeRef,
      targetOptionsRef,
      canNotSelectAnythingRef,
      canBeClearedRef,
      allCheckedRef,
      srcOptionsLengthRef: computed(() => props.options.length),
      handleItemCheck,
      renderSourceLabelRef: toRef(props, 'renderSourceLabel'),
      renderTargetLabelRef: toRef(props, 'renderTargetLabel'),
      showSelectedRef: toRef(props, 'showSelected')
    })

    const cssVars = computed(() => {
      const { value: size } = mergedSizeRef
      const {
        common: { cubicBezierEaseInOut },
        self: {
          borderRadius,
          borderColor,
          listColor,
          titleTextColor,
          titleTextColorDisabled,
          extraTextColor,
          itemTextColor,
          itemColorPending,
          itemTextColorDisabled,
          titleFontWeight,
          closeColorHover,
          closeColorPressed,
          closeIconColor,
          closeIconColorHover,
          closeIconColorPressed,
          closeIconSize,
          closeSize,
          dividerColor,
          extraTextColorDisabled,
          [createKey('extraFontSize', size)]: extraFontSize,
          [createKey('fontSize', size)]: fontSize,
          [createKey('titleFontSize', size)]: titleFontSize,
          [createKey('itemHeight', size)]: itemHeight,
          [createKey('headerHeight', size)]: headerHeight
        }
      } = themeRef.value
      return {
        '--n-bezier': cubicBezierEaseInOut,
        '--n-border-color': borderColor,
        '--n-border-radius': borderRadius,
        '--n-extra-font-size': extraFontSize,
        '--n-font-size': fontSize,
        '--n-header-font-size': titleFontSize,
        '--n-header-extra-text-color': extraTextColor,
        '--n-header-extra-text-color-disabled': extraTextColorDisabled,
        '--n-header-font-weight': titleFontWeight,
        '--n-header-text-color': titleTextColor,
        '--n-header-text-color-disabled': titleTextColorDisabled,
        '--n-item-color-pending': itemColorPending,
        '--n-item-height': itemHeight,
        '--n-item-text-color': itemTextColor,
        '--n-item-text-color-disabled': itemTextColorDisabled,
        '--n-list-color': listColor,
        '--n-header-height': headerHeight,
        '--n-close-size': closeSize,
        '--n-close-icon-size': closeIconSize,
        '--n-close-color-hover': closeColorHover,
        '--n-close-color-pressed': closeColorPressed,
        '--n-close-icon-color': closeIconColor,
        '--n-close-icon-color-hover': closeIconColorHover,
        '--n-close-icon-color-pressed': closeIconColorPressed,
        '--n-divider-color': dividerColor
      }
    }) as Ref<CSSProperties>

    return () => {
      const { renderSourceList, renderTargetList, targetFilterable } = props
      const { value: mergedClsPrefix } = mergedClsPrefixRef
      const { value: mergedDisabled } = mergedDisabledRef
      const { value: mergedSize } = mergedSizeRef
      const { value: itemSize } = itemSizeRef
      const { value: srcPattern } = srcPatternRef
      const { value: tgtPattern } = tgtPatternRef
      const { value: filteredSrcOpts } = filteredSrcOptionsRef
      const { value: filteredTgtOpts } = filteredTgtOptionsRef
      const { value: mergedTheme } = themeRef
      const { value: mergedSrcFilterable } = mergedSrcFilterableRef

      return (
        <div
          class={[
            `${mergedClsPrefix}-transfer`,
            mergedDisabled && `${mergedClsPrefix}-transfer--disabled`
          ]}
          style={cssVars.value as CSSProperties}
        >
          <div
            class={`${mergedClsPrefix}-transfer-list ${mergedClsPrefix}-transfer-list--source`}
          >
            <NTransferHeader
              source
              selectAllText={props.selectAllText}
              clearText={props.clearText}
              title={props.sourceTitle}
              onCheckedAll={handleSourceCheckAll}
              onClearAll={handleSourceUncheckAll}
              size={mergedSize}
            />
            <div class={`${mergedClsPrefix}-transfer-list-body`}>
              {mergedSrcFilterable ? (
                <NTransferFilter
                  onUpdateValue={handleSrcFilterUpdateValue}
                  value={srcPattern}
                  disabled={mergedDisabled}
                  placeholder={props.sourceFilterPlaceholder}
                />
              ) : null}
              <div class={`${mergedClsPrefix}-transfer-list-flex-container`}>
                {renderSourceList ? (
                  <NScrollbar
                    theme={mergedTheme.peers.Scrollbar}
                    themeOverrides={mergedTheme.peerOverrides.Scrollbar}
                  >
                    {{
                      default: () =>
                        renderSourceList({
                          onCheck: handleChecked,
                          checkedOptions: filteredTgtOpts,
                          pattern: srcPattern
                        })
                    }}
                  </NScrollbar>
                ) : (
                  <NTransferList
                    source
                    options={filteredSrcOpts}
                    disabled={mergedDisabled}
                    virtualScroll={props.virtualScroll}
                    itemSize={itemSize}
                  />
                )}
              </div>
            </div>
            <div class={`${mergedClsPrefix}-transfer-list__border`} />
          </div>
          <div
            class={`${mergedClsPrefix}-transfer-list ${mergedClsPrefix}-transfer-list--target`}
          >
            <NTransferHeader
              onClearAll={handleTargetClearAll}
              size={mergedSize}
              title={props.targetTitle}
            />
            <div class={`${mergedClsPrefix}-transfer-list-body`}>
              {targetFilterable ? (
                <NTransferFilter
                  onUpdateValue={handleTgtFilterUpdateValue}
                  value={tgtPattern}
                  disabled={mergedDisabled}
                  placeholder={props.sourceFilterPlaceholder}
                />
              ) : null}
              <div class={`${mergedClsPrefix}-transfer-list-flex-container`}>
                {renderTargetList ? (
                  <NScrollbar
                    theme={mergedTheme.peers.Scrollbar}
                    themeOverrides={mergedTheme.peerOverrides.Scrollbar}
                  >
                    {{
                      default: () =>
                        renderTargetList({
                          onCheck: handleChecked,
                          checkedOptions: filteredTgtOpts,
                          pattern: tgtPattern
                        })
                    }}
                  </NScrollbar>
                ) : (
                  <NTransferList
                    options={filteredTgtOpts}
                    disabled={mergedDisabled}
                    virtualScroll={props.virtualScroll}
                    itemSize={itemSize}
                  />
                )}
              </div>
            </div>
            <div class={`${mergedClsPrefix}-transfer-list__border`} />
          </div>
        </div>
      )
    }
  },
  {
    name: 'Transfer',
    props: transferProps as ComponentObjectPropsOptions<never>
  }
)
